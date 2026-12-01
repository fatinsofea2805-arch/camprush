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

(async()=>{
const event=A.db.events.find(e=>e.id===1), view=()=>context.CampRushViews.render(A);
A.state.userId='student-alif';A.state.page='details';A.state.eventId=1;
await submit('message',{body:'Private phone: 0123456789'},{student:'student-alif'});
const privateQ=A.db.messages.at(-1);assert(!privateQ.allowPublic);
A.state.userId='club-cosmic';click('prepare-qa',privateQ.id);assert(!A.state.qaDraft);
A.state.userId='student-alif';await submit('message',{body:'Certificate provided?',allowPublic:'on'},{student:'student-alif'});
const source=A.db.messages.at(-1);A.state.userId='club-cosmic';click('prepare-qa',source.id);assert.equal(A.state.qaDraft.sourceMessageId,source.id);
assert(await submit('public-qa',{question:'Certificate provided?',answer:'Yes'}));assert(!A.db.publicQA.length);
assert.equal(await submit('public-qa',{question:'Certificate provided?',answer:'Yes, after attendance.',reviewed:'on'}),undefined);
let item=A.db.publicQA[0];assert(item.published);
A.state.userId='student-danish';let html=view();assert(html.includes('Yes, after attendance.'));assert(!html.includes('0123456789'));assert(!html.includes('Use in public Q&A'));
click('toggle-qa',item.id);assert(item.published);A.state.userId='admin';click('toggle-qa',item.id);assert(item.published);
A.state.userId='club-cosmic';click('toggle-qa',item.id);assert(!item.published);assert(view().includes('Hidden'));
A.state.userId='student-danish';assert(!view().includes('Yes, after attendance.'));
A.state.userId='club-cosmic';click('edit-qa',item.id);await submit('public-qa',{question:'Certificate?',answer:'<script>bad()</script>',reviewed:'on'});
A.state.userId='student-danish';html=view();assert(html.includes('&lt;script&gt;bad()&lt;/script&gt;'));assert(!html.includes('<script>bad()'));
A.state.userId='club-cosmic';A.user.clubId='sports';click('toggle-qa',item.id);assert(A.db.publicQA[0].published);A.user.clubId='cosmic';
A.state.page='event-editor';A.state.editingEventId=1;assert(view().includes('type="file"'));
const values={title:event.title,category:event.category,format:event.format,faculty:event.faculty,date:event.date,startTime:event.startTime,endTime:event.endTime,venue:event.venue,registrationMode:event.registrationMode,capacity:String(event.capacity),deadline:event.deadline,description:event.description,contactName:'',contactPhone:''};
assert((await submit('event',{...values,bannerFile:{size:100,type:'image/svg+xml'}})).includes('JPG'));
assert((await submit('event',{...values,bannerFile:{size:9*1024*1024,type:'image/png'}})).includes('8 MB'));
context.FileReader=class{readAsDataURL(){this.result='data:image/png;base64,AA==';this.onload()}};
context.Image=class{constructor(){this.naturalWidth=2800;this.naturalHeight=1400}set src(v){this.onload()}};
const create=context.document.createElement;
context.document.createElement=tag=>tag==='canvas'?{getContext:()=>({fillRect(){},drawImage(){}}),toDataURL:()=> 'data:image/jpeg;base64,AA=='}:create(tag);
assert.equal(await submit('event',{...values,bannerFile:{size:100,type:'image/png'}}),undefined);
assert.equal(A.db.events.find(e=>e.id===1).banner,'data:image/jpeg;base64,AA==');assert(!('bannerFile' in A.db.events.find(e=>e.id===1)));
A.state.page='details';assert(view().includes('data:image/jpeg;base64,AA=='));
await submit('event',values);assert(A.db.events.find(e=>e.id===1).banner);
await submit('event',{...values,removeBanner:'on'});assert.equal(A.db.events.find(e=>e.id===1).banner,'');
const save=context.CampRushData.save;context.CampRushData.save=()=>false;
assert((await submit('event',{...values,title:'Must not persist'})).includes('storage'));assert.notEqual(A.db.events.find(e=>e.id===1).title,'Must not persist');context.CampRushData.save=save;
console.log('PASS: private messages; opt-in Q&A; publication review; student/admin/other-club access checks; edit/hide/republish; escaped text; upload type and size checks; resized image save/preserve/remove; quota rollback.');
})().catch(e=>{console.error(e);process.exitCode=1});
