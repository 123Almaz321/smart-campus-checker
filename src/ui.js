/*
 * Presentation only: reads the form, calls SmartCampusRules.checkAvailability,
 * shows the decision. All text is written with textContent (no innerHTML).
 */
(function () {
  'use strict';
  var rules = window.SmartCampusRules;

  function el(id) { return document.getElementById(id); }

  function renderBookings() {
    var list = el('bookings');
    list.textContent = '';
    rules.ROOM.bookings.forEach(function (b) {
      var li = document.createElement('li');
      var title = document.createElement('span');
      title.textContent = b.title;
      var time = document.createElement('span');
      time.className = 'time';
      time.textContent = rules.formatTime(b.start) + '–' + rules.formatTime(b.end);
      li.appendChild(title);
      li.appendChild(time);
      list.appendChild(li);
    });
  }

  function showResult(res) {
    var box = el('result');
    box.hidden = false;
    box.className = 'result ' + (res.available ? 'ok' : (res.reasonCode === 'OVERLAP' || res.reasonCode === 'ROOM_BLOCKED' ? 'busy' : 'invalid'));
    el('result-title').textContent = res.available ? 'Available' : (box.className.indexOf('invalid') > -1 ? 'Check your input' : 'Unavailable');
    el('result-message').textContent = res.message;
    el('result-code').textContent = 'reasonCode: ' + res.reasonCode;
    box.setAttribute('data-reason', res.reasonCode);
  }

  function readForm() {
    return {
      start: el('start').value,
      duration: el('duration').value,
      blocked: el('blocked').checked
    };
  }

  function onSubmit(event) {
    event.preventDefault();
    showResult(rules.checkAvailability(readForm()));
  }

  function prefillFromQuery() {
    // Demo convenience: ?start=11:00&duration=60&blocked=1 prefills the form.
    var q = new URLSearchParams(window.location.search);
    if (q.has('start')) el('start').value = q.get('start');
    if (q.has('duration')) el('duration').value = q.get('duration');
    if (q.get('blocked') === '1') el('blocked').checked = true;
    if (q.get('check') === '1') showResult(rules.checkAvailability(readForm()));
  }

  el('room-name').textContent = rules.ROOM.name;
  el('now').textContent = rules.formatTime(rules.DEFAULT_NOW);
  renderBookings();
  el('form').addEventListener('submit', onSubmit);
  prefillFromQuery();
})();
