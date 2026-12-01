/* demo.js — coordinates the phone frames so their demo records stay in sync. */
(() => {
  let database = CampRushData.load();
  const frames = [...document.querySelectorAll('iframe')];
  const send = (frame, type) => frame.contentWindow.postMessage({
    type,
    database
  }, '*');
  function loadFrames(signInFirst = false) {
    frames.forEach((frame, index) => {
      const mode = index === 0 ? 'auth' : signInFirst ? 'login-' + index : index === 1 ? 'student' : index === 2 ? 'organizer' : 'admin';
      frame.src = 'app.html?mode=' + mode;
    });
  }
  function setView(view) {
    document.body.dataset.view = view;
    document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('selected', button.dataset.view === view));
  }
  window.addEventListener('message', event => {
    const sender = frames.find(frame => frame.contentWindow === event.source);
    if (!sender) return;
    if (event.data?.type === 'CAMPRUSH_REQUEST') send(sender, 'CAMPRUSH_INIT');
    if (event.data?.type === 'CAMPRUSH_SAVE') {
      database = event.data.database;
      CampRushData.save(database);
      frames.filter(frame => frame !== sender).forEach(frame => send(frame, 'CAMPRUSH_SYNC'));
    }
  });
  window.addEventListener('storage', event => {
    if (event.key !== CampRushData.STORAGE_KEY || !event.newValue) return;
    try {
      database = JSON.parse(event.newValue);
      frames.forEach(frame => send(frame, 'CAMPRUSH_SYNC'));
    } catch (_) {}
  });
  document.querySelectorAll('button[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  document.getElementById('show-login').onclick = () => {
    setView('all');
    loadFrames(true);
  };
  document.getElementById('load-demo').onclick = () => loadFrames();
  document.getElementById('reset-demo').onclick = () => {
    if (!confirm('Clear your CampRush v6 demo changes and restore the sample records?')) return;
    database = CampRushData.seed();
    CampRushData.save(database);
    loadFrames();
  };
  setView('all');
  loadFrames();
})();
