/*
 * Smart Campus Room Availability Checker — deterministic booking rules.
 * Pure functions only: no DOM, no network, no storage.
 * Works in the browser (window.SmartCampusRules) and in Node (require).
 * Times are minutes after midnight on the same fictional day (0..1440).
 */
(function (root) {
  'use strict';

  var MAX_DURATION_MINUTES = 120;
  var DAY_END = 24 * 60;

  // One fictional room with a fixed set of fictional bookings.
  var ROOM = Object.freeze({
    id: 'room-101',
    name: 'Room 101 — Kepler Hall (fictional)',
    bookings: Object.freeze([
      Object.freeze({ title: 'Intro Physics Lecture', start: 600, end: 660 }), // 10:00-11:00
      Object.freeze({ title: 'Study Group', start: 780, end: 840 })            // 13:00-14:00
    ])
  });

  // Fixed fictional "now", so the rules are deterministic and testable.
  var DEFAULT_NOW = 540; // 09:00

  var REASON = Object.freeze({
    AVAILABLE: 'AVAILABLE',
    INVALID_INPUT: 'INVALID_INPUT',
    PAST_START: 'PAST_START',
    INVALID_DURATION: 'INVALID_DURATION',
    ROOM_BLOCKED: 'ROOM_BLOCKED',
    OVERLAP: 'OVERLAP'
  });

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function formatTime(minutes) {
    return pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60);
  }

  // "HH:MM" -> minutes, or null if the text is not a valid time.
  function parseTime(text) {
    if (typeof text !== 'string') return null;
    var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text.trim());
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  // Duration text -> integer minutes, or null if it is not a whole number.
  function parseDuration(text) {
    if (typeof text === 'number') return Number.isInteger(text) ? text : null;
    if (typeof text !== 'string' || !/^-?\d+$/.test(text.trim())) return null;
    return Number(text.trim());
  }

  function result(available, reasonCode, message) {
    return { available: available, reasonCode: reasonCode, message: message };
  }

  // --- Validation (AC1, AC2, AC6) -----------------------------------------
  function validateRequest(req, now) {
    var start = parseTime(req.start);
    if (start === null) {
      return result(false, REASON.INVALID_INPUT, 'Enter a start time in HH:MM format, for example 11:00.');
    }
    var duration = parseDuration(req.duration);
    if (duration === null) {
      return result(false, REASON.INVALID_INPUT, 'Enter the duration as a whole number of minutes, for example 60.');
    }
    if (start <= now) { // AC1
      return result(false, REASON.PAST_START,
        'Start time must be in the future (after ' + formatTime(now) + ').');
    }
    if (duration <= 0) { // AC2
      return result(false, REASON.INVALID_DURATION,
        'Duration must be more than 0 and at most ' + MAX_DURATION_MINUTES + ' minutes.');
    }
    if (duration > MAX_DURATION_MINUTES) {
      return result(false, REASON.INVALID_DURATION,
        (Number.isSafeInteger(duration) ? 'Duration ' + duration + ' minutes' : 'This duration') +
        ' is too long. The maximum is ' + MAX_DURATION_MINUTES +
        ' minutes, so enter ' + MAX_DURATION_MINUTES + ' or less.');
    }
    if (start + duration > DAY_END) {
      return result(false, REASON.INVALID_INPUT, 'The booking must end by 24:00.');
    }
    return { ok: true, start: start, end: start + duration };
  }

  // --- Availability calculation (AC3, AC4) ---------------------------------
  // Half-open intervals [start, end): back-to-back bookings do not overlap.
  function findOverlap(bookings, start, end) {
    for (var i = 0; i < bookings.length; i++) {
      var b = bookings[i];
      if (start < b.end && b.start < end) return b;
    }
    return null;
  }

  // req = { start: "HH:MM", duration: "60", blocked: boolean }
  function checkAvailability(req, options) {
    var room = (options && options.room) || ROOM;
    var now = (options && typeof options.now === 'number') ? options.now : DEFAULT_NOW;

    var v = validateRequest(req || {}, now);
    if (!v.ok) return v;

    if (req.blocked === true) { // AC4
      return result(false, REASON.ROOM_BLOCKED, 'The room is blocked (maintenance).');
    }
    var clash = findOverlap(room.bookings, v.start, v.end); // AC3
    if (clash) {
      return result(false, REASON.OVERLAP,
        'Overlaps "' + clash.title + '" (' + formatTime(clash.start) + '–' + formatTime(clash.end) + ').');
    }
    return result(true, REASON.AVAILABLE,
      formatTime(v.start) + '–' + formatTime(v.end) + ' is free.');
  }

  var api = {
    ROOM: ROOM,
    DEFAULT_NOW: DEFAULT_NOW,
    MAX_DURATION_MINUTES: MAX_DURATION_MINUTES,
    REASON: REASON,
    parseTime: parseTime,
    formatTime: formatTime,
    validateRequest: validateRequest,
    findOverlap: findOverlap,
    checkAvailability: checkAvailability
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SmartCampusRules = api;
})(this);
