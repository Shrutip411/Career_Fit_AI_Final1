/* ==========================================================================
   CAREER FIT AI — Flask API layer
   --------------------------------------------------------------------------
   This is the ONLY file that knows how to talk to your Flask backend.
   If your /predict route uses different field names or returns a different
   JSON shape, edit CareerFitAPI.config (below) — no other file needs changes.

   Request  : POST /predict   (JSON)
   Response : anything that contains career names + probabilities; the
              normaliser below understands the common shapes (see README).
   Nothing in here invents or hardcodes a prediction.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------ EDIT ME ------------------------------ */
  const config = {
    predictUrl: '/predict',
    method: 'POST',
    timeoutMs: 30000,

    // Number of recommendations to display (Top 3).
    maxResults: 3,

    // 'auto'     : if every probability is <= 1 they are treated as 0-1 fractions (x100)
    // 'fraction' : always multiply by 100      'percent' : already 0-100
    probabilityScale: 'auto',

    // Frontend field key -> JSON key your Flask route expects.
    // Change the RIGHT-hand side to match the feature names used in app.py.
    fieldMap: {
      name:                'name',
      cgpa:                'cgpa',
      python:              'python',
      java:                'java',
      cpp:                 'cpp',
      machine_learning:    'machine_learning',
      data_science:        'data_science',
      web_development:     'web_development',
      database_management: 'database_management',
      communication:       'communication_skills',
      problem_solving:     'problem_solving',
      ui_ux:               'ui_ux_design'
    },

    // Extra headers (e.g. a CSRF token) can be added here.
    headers: { 'Accept': 'application/json' }
  };
  /* --------------------------------------------------------------------- */

  class ApiError extends Error {
    constructor(message, kind, details) {
      super(message);
      this.name = 'ApiError';
      this.kind = kind;       // 'network' | 'timeout' | 'http' | 'format'
      this.details = details;
    }
  }

  /** Frontend form values -> JSON body for Flask. */
  function buildPayload(input) {
    const out = {};
    Object.keys(config.fieldMap).forEach(function (key) {
      if (input[key] === undefined) return;
      const v = input[key];
      out[config.fieldMap[key]] = (key === 'name') ? String(v) : Number(v);
    });
    return out;
  }

  /* ----------------------- response normalisation ----------------------- */
  const NAME_KEYS = ['career', 'career_role', 'role', 'job_role', 'job', 'label', 'name', 'title', 'prediction', 'class'];
  const PROB_KEYS = ['probability', 'prob', 'confidence', 'score', 'percentage', 'percent', 'suitability', 'match', 'value'];
  const LIST_KEYS = ['predictions', 'top_3', 'top3', 'top_careers', 'top_predictions', 'recommendations', 'results', 'careers'];
  const MAP_KEYS  = ['probabilities', 'probability', 'scores', 'confidences', 'class_probabilities'];
  const CLASS_KEYS = ['classes', 'labels', 'careers', 'class_names'];

  function firstDefined(obj, keys) {
    for (let i = 0; i < keys.length; i++) {
      const v = obj[keys[i]];
      if (v !== undefined && v !== null && v !== '') return v;
    }
    return undefined;
  }
  function toNumber(v) {
    if (typeof v === 'number') return v;
    if (typeof v === 'string') return parseFloat(v.replace('%', '').trim());
    return NaN;
  }
  function isPlainObject(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  /** Pull [{name, raw}] pairs out of whatever Flask returned. */
  function extractPairs(data) {
    if (Array.isArray(data)) return pairsFromList(data);
    if (!isPlainObject(data)) return [];

    for (let i = 0; i < LIST_KEYS.length; i++) {
      if (Array.isArray(data[LIST_KEYS[i]])) {
        const p = pairsFromList(data[LIST_KEYS[i]]);
        if (p.length) return p;
      }
    }
    for (let i = 0; i < MAP_KEYS.length; i++) {
      const m = data[MAP_KEYS[i]];
      if (isPlainObject(m)) {
        return Object.keys(m).map(function (k) { return { name: k, raw: toNumber(m[k]) }; });
      }
      if (Array.isArray(m)) {
        const names = firstDefined(data, CLASS_KEYS);
        if (Array.isArray(names) && names.length === m.length) {
          return names.map(function (n, idx) { return { name: String(n), raw: toNumber(m[idx]) }; });
        }
      }
    }
    if (isPlainObject(data.data)) return extractPairs(data.data);
    if (isPlainObject(data.result)) return extractPairs(data.result);
    return [];
  }

  function pairsFromList(list) {
    const pairs = [];
    list.forEach(function (item) {
      if (Array.isArray(item) && item.length >= 2) {
        pairs.push({ name: String(item[0]), raw: toNumber(item[1]) });
      } else if (isPlainObject(item)) {
        const n = firstDefined(item, NAME_KEYS);
        const p = firstDefined(item, PROB_KEYS);
        if (n !== undefined && p !== undefined) pairs.push({ name: String(n), raw: toNumber(p) });
      }
    });
    return pairs;
  }

  /** Raw Flask JSON -> { recommendations:[{rank,name,probability(0-100)}], raw } */
  function normalizeResponse(data) {
    if (isPlainObject(data) && data.error) {
      throw new ApiError(String(data.error), 'http', data);
    }
    const pairs = extractPairs(data).filter(function (p) { return p.name && isFinite(p.raw); });
    if (!pairs.length) {
      throw new ApiError(
        'The server replied, but the response did not contain career names with probabilities. ' +
        'Check CareerFitAPI.config in static/js/api.js against your /predict response.',
        'format', data
      );
    }
    const max = Math.max.apply(null, pairs.map(function (p) { return p.raw; }));
    let factor = 1;
    if (config.probabilityScale === 'fraction') factor = 100;
    else if (config.probabilityScale === 'auto' && max <= 1) factor = 100;

    const sorted = pairs
      .map(function (p) { return { name: p.name, probability: Math.min(100, Math.max(0, p.raw * factor)) }; })
      .sort(function (a, b) { return b.probability - a.probability; })
      .slice(0, config.maxResults)
      .map(function (p, i) {
        return { rank: i + 1, name: p.name, probability: Math.round(p.probability * 10) / 10 };
      });
    return { recommendations: sorted, raw: data };
  }

  /** POST the student input to Flask and return the normalised result. */
  async function predict(input) {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, config.timeoutMs);
    let res;
    try {
      res = await fetch(config.predictUrl, {
        method: config.method,
        headers: Object.assign({ 'Content-Type': 'application/json' }, config.headers),
        body: JSON.stringify(buildPayload(input)),
        signal: controller.signal,
        credentials: 'same-origin'
      });
    } catch (err) {
      clearTimeout(timer);
      if (err && err.name === 'AbortError') {
        throw new ApiError('The prediction request timed out. Please try again.', 'timeout');
      }
      throw new ApiError('Could not reach the prediction server (' + config.predictUrl + '). Is the Flask app running?', 'network', err);
    }
    clearTimeout(timer);

    let body = null;
    const text = await res.text();
    try { body = text ? JSON.parse(text) : null; } catch (e) { /* not JSON */ }

    if (!res.ok) {
      const msg = (body && (body.error || body.message)) || ('Server error (' + res.status + ').');
      throw new ApiError(String(msg), 'http', { status: res.status, body: body });
    }
    if (body === null) {
      throw new ApiError('The server did not return JSON. Make sure /predict returns jsonify(...).', 'format', text.slice(0, 200));
    }
    return normalizeResponse(body);
  }

  global.CareerFitAPI = { config: config, predict: predict, buildPayload: buildPayload, normalizeResponse: normalizeResponse, ApiError: ApiError };
})(window);
