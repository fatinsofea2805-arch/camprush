/* ui.js — small reusable HTML helpers. Escape user text at the rendering boundary. */
window.CampRushUI = (() => {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
    search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2v6m8-6v6"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    bell: '<path d="M5 17h14l-2-4V8a5 5 0 0 0-10 0v5zM10 21h4"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3z"/>',
    ticket: '<path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM12 5v3m0 3v2m0 3v3"/>',
    spark: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
    filter: '<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
    pin: '<path d="M19 9c0 6-7 12-7 12S5 15 5 9a7 7 0 0 1 14 0z"/><circle cx="12" cy="9" r="2"/>',
    people: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5"/>',
    settings: '<path d="m9 3 6 0 1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z"/><circle cx="12" cy="12" r="3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>',
    logout: '<path d="M9 4H4v16h5m5-13 5 5-5 5m-6-5h11"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
    edit: '<path d="m14 5 5 5M4 20l1-6L17 2l5 5L10 19z"/>',
    chart: '<path d="M4 21V10h4v11m2 0V3h4v18m2 0V7h4v14"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    graduation: '<path d="m2 8 10-5 10 5-10 5zM6 10v7q6 5 12 0v-7M2 8v10"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
  function button(label, action, value = '', className = 'button secondary', extra = '') {
    return `<button type="button" class="${className}" data-action="${action}" data-value="${escape(value)}" ${extra}>${label}</button>`;
  }
  const date = value => new Date(`${value}T00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short'
  });
  function time(value) {
    return new Date(`2000-01-01T${value}`).toLocaleTimeString('en-GB', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).toUpperCase();
  }
  const empty = text => `<div class="empty">${icon('calendar')}<p>${escape(text)}</p></div>`;
  const options = (items, selected) => items.map(item => `<option value="${escape(item)}" ${item === selected ? 'selected' : ''}>${escape(item)}</option>`).join('');
  function field(label, name, value = '', type = 'text', extra = '') {
    return `<label class="field">${label}<input name="${name}" type="${type}" value="${escape(value)}" ${extra}></label>`;
  }
  // One visual language for both popup alerts and notification history.
  function notificationMeta(title) {
    const text = String(title).toLowerCase();
    if (/cancel|removed|reject/.test(text)) return { icon: 'ticket', tone: 'rose', label: 'Registration update' };
    if (/confirm|approved|attendance/.test(text)) return { icon: 'check', tone: 'green', label: 'Confirmation' };
    if (/closing|deadline/.test(text)) return { icon: 'calendar', tone: 'amber', label: 'Deadline reminder' };
    if (/upcoming|check-in/.test(text)) return { icon: 'calendar', tone: 'blue', label: 'Event reminder' };
    if (/question|replied|message/.test(text)) return { icon: 'people', tone: 'blue', label: 'Conversation' };
    if (/club access/.test(text)) return { icon: 'people', tone: 'amber', label: 'Club request' };
    if (/new event|event updated|new registration/.test(text)) return { icon: 'ticket', tone: 'purple', label: 'Event update' };
    return { icon: 'bell', tone: 'purple', label: 'Campus notice' };
  }
  function relativeTime(value) {
    const minutes = Math.max(0, Math.floor((Date.now() - value) / 60000));
    if (!minutes) return 'Just now';
    if (minutes < 60) return minutes + ' min ago';
    if (minutes < 1440) return Math.floor(minutes / 60) + ' hr ago';
    return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }
  return {
    notificationMeta,
    relativeTime,
    escape,
    icon,
    button,
    date,
    time,
    empty,
    options,
    field
  };
})();
