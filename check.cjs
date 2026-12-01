/* Optional regression checks. Run: node check.cjs. No packages required. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { webcrypto } = require('crypto');
const listeners = {};
const intervals = [];
const saved = new Map();
const nodes = new Map();
function node() { return { innerHTML: '', dataset: {}, style: { setProperty() {} }, hidden: false, scrollTop: 0, classList: { add() {}, remove() {} }, querySelector() { return null; }, remove() {} }; }
const context = {
  console, URLSearchParams, TextEncoder, crypto: webcrypto,
  location: { search: '' },
  localStorage: { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value), removeItem: key => saved.delete(key) },
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  document: {
    activeElement: { tagName: 'BODY' },
    getElementById(id) { if (!nodes.has(id)) nodes.set(id, node()); return nodes.get(id); },
    addEventListener(name, callback) { listeners[name] = callback; },
    createElement() { return { setAttribute() {}, scrollIntoView() {}, textContent: '' }; }
  },
  addEventListener() {}, postMessage() {},
  setTimeout() {}, clearTimeout() {}, setInterval: fn => intervals.push(fn), confirm: () => true,
  FormData: class { constructor(form) { this.values = form.values; } get(key) { const value = this.values[key]; return Array.isArray(value) ? value[0] : value ?? null; } getAll(key) { const value = this.values[key]; return value == null ? [] : Array.isArray(value) ? value : [value]; } has(key) { return key in this.values; } *[Symbol.iterator]() { for (const [key, value] of Object.entries(this.values)) yield [key, value]; } }
};
context.window = context; context.parent = context;
vm.createContext(context);
for (const filename of ['data.js', 'ui.js', 'views.js', 'app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, filename), 'utf8'), context, { filename });
const A = context.App;
const click = (action, value = '', extra = {}) => listeners.click({ target: { closest: () => ({ dataset: { action, value: String(value), ...extra }, disabled: false }) } });
async function submit(type, values, extra = {}) {
  const form = { values, dataset: { form: type, ...extra }, reportValidity: () => true, querySelector: () => null, prepend(feedback) { this.error = feedback; } };
  await listeners.submit({ target: { closest: () => form }, preventDefault() {} });
  return form.error?.textContent;
}
(async () => {
  assert(!A.user);
  assert.equal(await submit('login', { identity: '2026123456', password: 'password123' }), undefined);
  assert.equal(A.user.id, 'student-alif');
  assert(nodes.get('screen').innerHTML.includes('campus experience.'));
  click('navigate', 'profile');
  assert(nodes.get('screen').innerHTML.includes('Edit profile'));
  assert(!nodes.get('screen').innerHTML.includes('data-form="profile"'));
  click('edit-profile');
  assert(nodes.get('screen').innerHTML.includes('data-form="profile"'));
  await submit('profile', { name: 'Alif', faculty: 'Computer & Mathematical Sciences', matric: '2026123456', interests: ['Arts'], preferredFormat: 'Any' });
  assert(!A.state.editingProfile);
  const artsEvent = A.db.events.find(e => e.category === 'Arts');
  assert(A.recommendationScore(artsEvent) >= 5);
  assert(A.recommendationReason(artsEvent).includes('Arts interest'));
  click('save-event', 3); assert(A.isSaved(3));
  click('navigate', 'saved'); assert.equal(A.state.eventTab, 'Saved');
  click('navigate', 'calendar'); assert(nodes.get('screen').innerHTML.includes('calendar-grid'));
  const original = A.db.events.find(e => e.id === 1);
  const overlapping = { ...original, id: 100, registrations: [], attended: [] };
  A.db.events.push(overlapping);
  assert(A.clashes(overlapping).some(e => e.id === 1));
  A.state.userId = 'club-cosmic'; A.state.editingEventId = null;
  const eventValues = { title: 'Regression workshop', category: 'Tech', format: 'Workshop', faculty: 'All faculties', date: context.CampRushData.dateAfter(5), startTime: '15:00', endTime: '16:30', venue: 'Lab 2', registrationMode: 'limited', capacity: '1', deadline: context.CampRushData.dateAfter(4) + 'T15:00', contactName: '', contactPhone: '', description: 'A meaningful test event.' };
  assert.equal(await submit('event', eventValues), undefined);
  const event = A.db.events.find(e => e.title === eventValues.title);
  assert(event && event.capacity === 1);
  A.state.userId = 'student-alif'; A.state.page = 'details'; A.state.eventId = event.id; click('register', event.id);
  assert(event.registrations.includes('student-alif'));
  assert(A.db.notifications.some(n => n.title === 'RSVP confirmed'));
  A.state.userId = 'student-danish'; click('register', event.id);
  assert(!event.registrations.includes('student-danish'));
  A.state.userId = 'club-cosmic'; click('toggle-checkin', event.id);
  A.state.userId = 'student-alif'; A.state.eventId = event.id;
  assert(await submit('checkin', { code: 'bad' }));
  assert.equal(await submit('checkin', { code: event.checkInCode }), undefined);
  assert(event.attended.includes('student-alif'));
  const closed = { ...event, id: 101, registrations: [], attended: [], deadline: '2020-01-01T10:00' };
  A.db.events.push(closed); click('register', closed.id); assert(!closed.registrations.length);
  const reminder = { ...event, id: 102, registrations: [], attended: [], deadline: (() => { const d = new Date(Date.now() + 3600000); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') + 'T' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); })() };
  A.db.events.push(reminder); A.db.saved[A.user.id].push(reminder.id);
  intervals.forEach(fn => fn()); const count = A.db.notifications.length;
  intervals.forEach(fn => fn()); assert.equal(A.db.notifications.length, count);
  assert(A.db.notifications.some(n => n.title === 'Registration closing soon'));
  click('logout');
  A.state.signupRole = 'student';
  assert.equal(await submit('signup', { name: 'Test Student', email: 'test@student.uitm.edu.my', matric: '2026999999', faculty: 'Computer & Mathematical Sciences', interests: ['Tech'], preferredFormat: 'Workshop', password: 'samplepass123', confirmPassword: 'samplepass123' }), undefined);
  const newUser = A.db.users.find(u => u.id === A.state.verifyUserId);
  assert(newUser && !newUser.verified);
  assert.equal(await submit('verify', { code: newUser.verifyCode }), undefined);
  assert(A.user.verified);
  A.state.userId = 'admin';
  click('navigate', 'dashboard');
  assert(nodes.get('screen').innerHTML.includes('A more connected campus.'));
  const pendingClub = A.db.users.find(user => user.id === 'club-arts');
  assert(pendingClub.approval === 'pending');
  click('approve-club', pendingClub.id);
  assert(pendingClub.approval === 'approved');
  click('navigate', 'alerts');
  assert(nodes.get('screen').innerHTML.includes('rich-notification'));
  assert(A.unread > 0); // Opening the inbox no longer marks every message as read.
  click('notification-filter', 'Unread');
  assert(A.state.notificationFilter === 'Unread');
  click('mark-all-read');
  assert.equal(A.unread, 0);
  assert(nodes.get('screen').innerHTML.includes('Nothing left unread'));
  console.log('PASS: matric login, profile overview/edit/save, recommendation ranking, saved events, calendar, clashes, publishing, seat limits, RSVP alerts, check-in, expired deadlines, reminder deduplication and demo signup/verification, admin dashboard/approval, colourful notifications, unread filters and mark-all-read.');
})().catch(error => { console.error(error); process.exitCode = 1; });
