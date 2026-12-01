/* app.js — application state, user actions, validation and browser-local logic. */
window.App = (() => {
  const Data = CampRushData;
  const UI = CampRushUI;
  const mode = new URLSearchParams(location.search).get('mode') || 'standalone';
  const SESSION_KEY = `camprush_v6_session_${mode}`;
  const REMEMBER_KEY = `camprush_v6_remember_${mode}`;
  const state = {
    notificationFilter: 'All',
    qaDraft: null,
    page: 'home',
    authMode: 'login',
    signupRole: 'student',
    userId: null,
    eventId: null,
    editingEventId: null,
    editingProfile: false,
    returnPage: 'home',
    eventTab: 'Upcoming',
    message: '',
    messageType: 'success',
    verifyUserId: null,
    filters: {
      query: '',
      category: 'All',
      faculty: 'All faculties',
      from: '',
      until: '',
      interest: 'All',
      format: 'Any'
    },
    calendar: {
      year: new Date().getFullYear(),
      month: new Date().getMonth(),
      selectedDay: ''
    }
  };
  let database = null;
  let seenNotifications = new Set();
  let toastTimer;
  let pendingReset = null;
  let ready = false;
  const screen = document.getElementById('screen');
  const navigation = document.getElementById('navigation');
  const toastElement = document.getElementById('toast');
  const A = {
    state,
    get db() {
      return database;
    },
    get user() {
      return database?.users.find(item => item.id === state.userId);
    }
  };
  const eventById = id => database.events.find(item => item.id === Number(id));
  const minutes = value => value.split(':').reduce((hours, minute) => Number(hours) * 60 + Number(minute));
  const numericId = () => Date.now() + Math.floor(Math.random() * 1000);
  const requireRole = role => {
    if (A.user?.role !== role) throw Error('This action is not available for your account.');
  };
  const adminOrOwner = event => A.user?.role === 'admin' || A.user?.role === 'organizer' && event.clubId === A.user.clubId;
  A.byDate = (a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime);
  A.isUpcoming = event => new Date(event.date + 'T' + event.endTime).getTime() > Date.now();
  A.isSaved = id => (database.saved[state.userId] || []).includes(id);
  A.isFollowing = id => (database.follows[state.userId] || []).includes(id);
  Object.defineProperty(A, 'unread', {
    get: () => database?.notifications.filter(item => item.recipients.includes(state.userId) && !item.readBy.includes(state.userId)).length || 0
  });
  A.clashes = event => database.events.filter(item => item.id !== event.id && item.date === event.date && item.registrations.includes(state.userId) && minutes(item.startTime) < minutes(event.endTime) && minutes(event.startTime) < minutes(item.endTime));
  A.recommendationScore = event => {
    const user = A.user;
    const history = database.events.filter(item => item.registrations.includes(user.id) || A.isSaved(item.id));
    return (user.interests.includes(event.category) ? 5 : 0) + (A.isFollowing(event.clubId) ? 3 : 0) + (user.preferredFormat === event.format ? 2 : 0) + (history.some(item => item.category === event.category) ? 2 : 0) + (user.faculty === event.faculty ? 1 : 0) + Math.min(1, event.registrations.length / 20);
  };
  A.recommendationReason = event => {
    const reasons = [];
    if (A.user.interests.includes(event.category)) reasons.push('Matches your ' + event.category + ' interest');
    if (A.user.preferredFormat === event.format) reasons.push('Your preferred ' + event.format + ' format');
    if (A.isFollowing(event.clubId)) reasons.push('A club you follow');
    if (database.events.some(item => item.category === event.category && (item.registrations.includes(state.userId) || A.isSaved(item.id)))) reasons.push('Similar to joined or saved events');
    return reasons.slice(0, 2).join(' · ') || 'Explore something new on campus';
  };
  A.recommended = () => database.events.filter(item => A.isUpcoming(item) && !item.registrations.includes(state.userId)).sort((a, b) => A.recommendationScore(b) - A.recommendationScore(a) || A.byDate(a, b));
  A.filteredEvents = () => {
    const f = state.filters;
    const query = f.query.trim().toLowerCase();
    return database.events.filter(item => A.isUpcoming(item) && (f.category === 'All' || item.category === f.category) && (f.interest === 'All' || item.category === f.interest) && (f.faculty === 'All faculties' || item.faculty === 'All faculties' || item.faculty === f.faculty) && (!f.from || item.date >= f.from) && (!f.until || item.date <= f.until) && (f.format === 'Any' || item.format === f.format) && (item.title + ' ' + item.description + ' ' + Data.clubs.find(club => club.id === item.clubId).name).toLowerCase().includes(query)).sort(A.byDate);
  };
  function render(keepScroll = false) {
    if (!database) return;
    const previousScroll = screen.scrollTop;
    screen.innerHTML = CampRushViews.render(A);
    navigation.innerHTML = CampRushViews.navigation(A);
    navigation.hidden = !A.user;
    screen.scrollTop = keepScroll ? previousScroll : 0;
  }
  function showToast(title, body, eventId = null) {
    clearTimeout(toastTimer);
    const meta = UI.notificationMeta(title);
    toastElement.innerHTML = `<span class="toast-category">${UI.icon(meta.icon)}</span><div class="toast-content"><span class="toast-eyebrow">${meta.label} · Now</span><b>${UI.escape(title)}</b><small>${UI.escape(body)}</small><span class="toast-hint">${eventId ? 'Open event details' : 'View notifications'}</span></div><button class="toast-close" type="button" data-action="dismiss-toast" aria-label="Dismiss notification">×</button><i class="toast-timer"></i>`;
    toastElement.dataset.tone = meta.tone;
    toastElement.style.setProperty('--toast-duration', eventId ? '4.5s' : '9s');
    toastElement.classList.remove('visible');
    void toastElement.offsetWidth;
    toastElement.classList.add('visible');
    toastElement.onclick = event => {
      if (event.target.closest('.toast-close')) return;
      toastElement.classList.remove('visible');
      if (eventId && eventById(eventId)) openDetails(eventId);
      else if (A.user) navigate('alerts');
    };
    toastTimer = setTimeout(() => toastElement.classList.remove('visible'), eventId ? 4500 : 9000);
  }
  function checkNotificationPopups() {
    database.notifications.forEach(item => {
      if (!seenNotifications.has(item.id)) {
        seenNotifications.add(item.id);
        if (item.recipients.includes(state.userId) && !item.readBy.includes(state.userId)) showToast(item.title, item.body, item.eventId);
      }
    });
  }
  function commit({
    redraw = true,
    keepScroll = true
  } = {}) {
    const stored = Data.save(database);
    if (window.parent !== window) window.parent.postMessage({
      type: 'CAMPRUSH_SAVE',
      database
    }, '*');
    checkNotificationPopups();
    if (redraw) render(keepScroll);
    if (!stored && window.parent === window) showToast('Storage unavailable', 'Changes will last only until this page is closed.');
  }
  function notify(recipients, title, body, eventId = null) {
    if (!recipients.length) return;
    database.notifications.push({
      id: 'n-' + numericId(),
      recipients: [...new Set(recipients)],
      title,
      body,
      eventId,
      readBy: [],
      createdAt: Date.now()
    });
  }
  function organizerRecipients(clubId) {
    return database.users.filter(item => item.role === 'organizer' && item.clubId === clubId && item.approval === 'approved').map(item => item.id);
  }
  function followerRecipients(clubId) {
    return database.users.filter(item => item.approval === 'approved' && item.verified && (database.follows[item.id] || []).includes(clubId)).map(item => item.id);
  }
  function navigate(page) {
    state.message = '';
    state.editingProfile = false;
    if (page === 'login') {
      state.authMode = 'login';
      state.userId = null;
    }
    if (page === 'saved') {
      state.eventTab = 'Saved';
      page = 'events';
    }
    if (A.user && page === 'home' && A.user.role === 'admin') page = 'dashboard';
    state.page = page;
    render();
  }
  function openDetails(id) {
    if (!eventById(id)) return;
    if (state.page !== 'details') state.returnPage = state.page;
    state.page = 'details';
    state.eventId = Number(id);
    state.qaDraft = null;
    state.message = '';
    render();
  }
  function signIn(user, remember = false) {
    state.userId = user.id;
    state.authMode = 'login';
    state.message = '';
    state.editingProfile = false;
    try {
      sessionStorage.setItem(SESSION_KEY, user.id);
      if (remember) localStorage.setItem(REMEMBER_KEY, user.id);else localStorage.removeItem(REMEMBER_KEY);
    } catch (_) {/* Session still works in memory. */}
    state.page = user.role === 'admin' ? 'dashboard' : user.role === 'organizer' ? 'manage' : 'home';
    render();
    reminderCheck();
  }
  async function passwordHash(password, salt) {
    if (!window.crypto?.subtle) throw Error('Secure password hashing is unavailable in this browser. Open the demo in Chrome or Edge.');
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + password));
    return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  }
  function validatePassword(form) {
    const password = form.get('password');
    if (password.length < 8 || password !== form.get('confirmPassword')) throw Error('Passwords must match and contain at least 8 characters.');
    return password;
  }
  function makeVerification(user) {
    user.verifyCode = String(Math.floor(100000 + Math.random() * 900000));
    user.verifyExpires = Date.now() + 600000;
    state.verifyUserId = user.id;
    state.authMode = 'verify';
  }
  function reminderCheck() {
    if (!ready || A.user?.role !== 'student') return;
    let changed = false;
    const now = Date.now();
    const emitOnce = (event, kind, title, body) => {
      const key = [state.userId, event.id, kind, event.date, event.startTime, event.deadline].join('|');
      if (database.reminderLog.includes(key)) return;
      database.reminderLog.push(key);
      notify([state.userId], title, body, event.id);
      changed = true;
    };
    database.events.forEach(event => {
      const untilStart = new Date(event.date + 'T' + event.startTime).getTime() - now;
      const untilDeadline = new Date(event.deadline).getTime() - now;
      if (A.user.reminders.upcoming && (event.registrations.includes(state.userId) || event.reminderUsers.includes(state.userId)) && untilStart > 0 && untilStart <= 86400000) emitOnce(event, 'upcoming', 'Upcoming event', event.title + ' starts ' + UI.date(event.date) + ' at ' + UI.time(event.startTime) + '.');
      if (A.user.reminders.deadline && A.isSaved(event.id) && !event.registrations.includes(state.userId) && event.registrationMode !== 'walkin' && untilDeadline > 0 && untilDeadline <= 86400000) emitOnce(event, 'deadline', 'Registration closing soon', event.title + ' closes ' + new Date(event.deadline).toLocaleString('en-GB') + '.');
    });
    if (changed) commit({
      redraw: state.page === 'alerts'
    });
  }
  const actions = {
    'prepare-qa': d => {
      requireRole('organizer');
      const event = eventById(state.eventId);
      const question = database.messages.find(item => String(item.id) === d.value && item.eventId === event?.id && item.senderId === item.studentId);
      if (!event || event.clubId !== A.user.clubId || !question?.allowPublic) throw Error('Only questions shared with permission can be published by this event’s organizer.');
      state.qaDraft = { eventId: event.id, sourceMessageId: question.id, question: question.body, answer: '' };
      render(true); screen.querySelector('.qa-editor')?.scrollIntoView({ block: 'nearest' });
    },
    'cancel-qa': () => { state.qaDraft = null; render(true); },
    'edit-qa': d => {
      requireRole('organizer');
      const item = database.publicQA.find(item => String(item.id) === d.value);
      if (!item || item.eventId !== state.eventId || eventById(item.eventId)?.clubId !== A.user.clubId) throw Error('Only the owning organizer can edit this Q&A.');
      state.qaDraft = { ...item }; render(true); screen.querySelector('.qa-editor')?.scrollIntoView({ block: 'nearest' });
    },
    'toggle-qa': d => {
      requireRole('organizer');
      const item = database.publicQA.find(item => String(item.id) === d.value);
      if (!item || item.eventId !== state.eventId || eventById(item.eventId)?.clubId !== A.user.clubId) throw Error('Only the owning organizer can moderate this Q&A.');
      const snapshot = JSON.stringify(database);
      item.published = !item.published; item.updatedAt = Date.now();
      if (!Data.save(database)) { database = JSON.parse(snapshot); throw Error('Could not save this moderation change.'); }
      commit();
    },
    'dismiss-toast': () => { clearTimeout(toastTimer); toastElement.classList.remove('visible'); },
    'notification-filter': d => { state.notificationFilter = d.value; render(); },
    'mark-all-read': () => {
      database.notifications.forEach(item => {
        if (item.recipients.includes(state.userId) && !item.readBy.includes(state.userId)) item.readBy.push(state.userId);
      });
      commit();
    },
    navigate: d => navigate(d.value),
    details: d => openDetails(d.value),
    'auth-mode': d => {
      state.authMode = d.value;
      state.message = '';
      render();
    },
    'signup-role': d => {
      state.signupRole = d.value;
      state.message = '';
      render();
    },
    'fill-login': d => {
      const accounts = {
        student: ['alif@student.uitm.edu.my', 'password123'],
        organizer: ['cosmic@camprush.my', 'club1234'],
        admin: ['admin@camprush.my', 'Admin@123']
      };
      const form = screen.querySelector('form[data-form="login"]');
      form.elements.identity.value = accounts[d.value][0];
      form.elements.password.value = accounts[d.value][1];
    },
    'google-info': () => showToast('Google sign-in is not connected', 'This offline demo needs a configured OAuth provider and backend for real Google authentication.'),
    logout: () => {
      state.userId = null;
      state.authMode = 'login';
      state.message = '';
      state.editingProfile = false;
      try {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(REMEMBER_KEY);
      } catch (_) {}
      render();
    },
    'home-category': d => {
      state.filters.category = d.value;
      navigate('explore');
    },
    'clear-filters': () => {
      state.filters = {
        query: '',
        category: 'All',
        faculty: 'All faculties',
        from: '',
        until: '',
        interest: 'All',
        format: 'Any'
      };
      render();
    },
    follow: d => {
      const ids = database.follows[state.userId] || (database.follows[state.userId] = []);
      const index = ids.indexOf(d.value);
      index < 0 ? ids.push(d.value) : ids.splice(index, 1);
      commit();
    },
    'save-event': d => {
      const id = Number(d.value);
      const ids = database.saved[state.userId] || (database.saved[state.userId] = []);
      const index = ids.indexOf(id);
      index < 0 ? ids.push(id) : ids.splice(index, 1);
      commit();
      reminderCheck();
    },
    'walkin-reminder': d => {
      requireRole('student');
      const event = eventById(d.value);
      const index = event.reminderUsers.indexOf(state.userId);
      index < 0 ? event.reminderUsers.push(state.userId) : event.reminderUsers.splice(index, 1);
      commit();
      reminderCheck();
    },
    register: d => {
      requireRole('student');
      const event = eventById(d.value);
      const index = event.registrations.indexOf(state.userId);
      if (index >= 0) {
        if (!confirm('Cancel your registration for ' + event.title + '?')) return;
        event.registrations.splice(index, 1);
        event.attended = event.attended.filter(id => id !== state.userId);
        notify(organizerRecipients(event.clubId), 'Registration cancelled', A.user.name + ' cancelled ' + event.title + '.', event.id);
        notify([state.userId], 'Registration cancelled', 'You cancelled your registration for ' + event.title + '.', event.id);
      } else {
        if (!A.isUpcoming(event) || new Date(event.deadline).getTime() <= Date.now()) throw Error('Registration has closed for this event.');
        if (event.registrationMode === 'walkin') throw Error('This event does not require registration.');
        if (event.capacity && event.registrations.length >= event.capacity) throw Error('This event is full.');
        const overlap = A.clashes(event);
        if (overlap.length && !confirm('Time overlap with ' + overlap.map(item => item.title).join(', ') + '. Register anyway?')) return;
        event.registrations.push(state.userId);
        notify([state.userId], 'RSVP confirmed', 'You are registered for ' + event.title + '.', event.id);
        notify(organizerRecipients(event.clubId), 'New registration', A.user.name + ' joined ' + event.title + '.', event.id);
      }
      commit();
      reminderCheck();
    },
    'event-tab': d => {
      state.eventTab = d.value;
      render();
    },
    'calendar-month': d => {
      const value = new Date(state.calendar.year, state.calendar.month + Number(d.value), 1);
      state.calendar = {
        year: value.getFullYear(),
        month: value.getMonth(),
        selectedDay: ''
      };
      render();
    },
    'calendar-day': d => {
      state.calendar.selectedDay = d.value;
      render(true);
    },
    'calendar-today': () => {
      state.calendar = {
        year: new Date().getFullYear(),
        month: new Date().getMonth(),
        selectedDay: Data.dateAfter(0)
      };
      render();
    },
    'edit-profile': () => {
      state.page = 'profile';
      state.editingProfile = true;
      state.message = '';
      render();
    },
    'create-event': () => {
      requireRole('organizer');
      state.editingEventId = null;
      navigate('event-editor');
    },
    'edit-event': d => {
      requireRole('organizer');
      const event = eventById(d.value);
      if (event.clubId !== A.user.clubId) throw Error('Only your club can edit this event.');
      state.editingEventId = event.id;
      navigate('event-editor');
    },
    'delete-event': d => {
      const event = eventById(d.value);
      if (!adminOrOwner(event)) throw Error('Only the organizer or administrator can delete this event.');
      if (!confirm('Delete ' + event.title + ' from this demo?')) return;
      notify([...event.registrations, ...event.reminderUsers], 'Event removed', event.title + ' has been removed.');
      database.events = database.events.filter(item => item.id !== event.id);
      database.publicQA = database.publicQA.filter(item => item.eventId !== event.id);
      database.messages = database.messages.filter(item => item.eventId !== event.id);
      state.page = A.user.role === 'admin' ? 'all-events' : 'manage';
      commit({
        keepScroll: false
      });
    },
    'toggle-checkin': d => {
      requireRole('organizer');
      const event = eventById(d.value);
      if (event.clubId !== A.user.clubId) throw Error('This event belongs to another club.');
      event.checkInOpen = !event.checkInOpen;
      if (event.checkInOpen) notify(event.registrations, 'Check-in open', 'Enter the venue code for ' + event.title + '.', event.id);
      commit();
    },
    attendance: d => {
      const event = eventById(d.value);
      if (!adminOrOwner(event) || !event.registrations.includes(d.user)) throw Error('This attendance record cannot be changed.');
      const index = event.attended.indexOf(d.user);
      index < 0 ? event.attended.push(d.user) : event.attended.splice(index, 1);
      commit();
    },
    'open-notification': d => {
      const item = database.notifications.find(item => item.id === d.value && item.recipients.includes(state.userId));
      if (!item) return;
      if (!item.readBy.includes(state.userId)) item.readBy.push(state.userId);
      commit({
        redraw: false
      });
      if (item.eventId && eventById(item.eventId)) openDetails(item.eventId);else if (A.user.role === 'admin' && /club access/i.test(item.title)) navigate('dashboard');else navigate('alerts');
    },
    'check-reminders': () => {
      reminderCheck();
      navigate('alerts');
    },
    'approve-club': d => {
      requireRole('admin');
      const user = database.users.find(item => item.id === d.value);
      if (!user?.verified) throw Error('The club must complete demo verification first.');
      user.approval = 'approved';
      notify([user.id], 'Club account approved', 'Your club can now publish events.');
      commit();
    },
    'reject-club': d => {
      requireRole('admin');
      const user = database.users.find(item => item.id === d.value);
      if (user?.role === 'organizer') {
        user.approval = 'rejected';
        commit();
      }
    }
  };
  const forms = {
    login: async form => {
      const identity = form.get('identity').trim().toLowerCase();
      const user = database.users.find(item => item.email.toLowerCase() === identity || item.matric?.toLowerCase() === identity);
      if (!user || (await passwordHash(form.get('password'), user.salt)) !== user.passwordHash) throw Error('Incorrect account or password.');
      if (!user.verified) {
        if (Date.now() > user.verifyExpires) makeVerification(user);else {
          state.verifyUserId = user.id;
          state.authMode = 'verify';
        }
        commit({
          keepScroll: false
        });
        return;
      }
      if (user.approval !== 'approved') throw Error(user.approval === 'rejected' ? 'This club access request was rejected.' : 'Your club account is waiting for administrator approval.');
      signIn(user, form.has('remember'));
    },
    signup: async form => {
      const email = form.get('email').trim().toLowerCase();
      const matric = (form.get('matric') || '').trim();
      if (state.signupRole === 'student' && !/^[^@]+@(?:[a-z0-9-]+\.)*edu\.my$/i.test(email)) throw Error('Use a Malaysian university email ending in .edu.my.');
      if (database.users.some(item => item.email === email || matric && item.matric === matric)) throw Error('That email or matric number is already registered.');
      const password = validatePassword(form);
      const id = 'user-' + numericId();
      const salt = id + '|' + Math.random();
      const user = {
        id,
        name: form.get('name').trim(),
        email,
        matric,
        role: state.signupRole,
        faculty: form.get('faculty') || Data.faculties[1],
        interests: form.getAll('interests'),
        preferredFormat: form.get('preferredFormat') || 'Any',
        clubId: form.get('clubId') || '',
        salt,
        passwordHash: await passwordHash(password, salt),
        verified: false,
        approval: state.signupRole === 'organizer' ? 'pending' : 'approved',
        reminders: {
          upcoming: true,
          deadline: true
        }
      };
      if (!user.name) throw Error('Enter your full name.');
      database.users.push(user);
      makeVerification(user);
      state.message = '';
      commit({
        keepScroll: false
      });
    },
    verify: form => {
      const user = database.users.find(item => item.id === state.verifyUserId);
      if (!user || user.verifyCode !== form.get('code').trim() || Date.now() > user.verifyExpires) throw Error('Code incorrect or expired. Return to sign-in to request a new code.');
      user.verified = true;
      if (user.role === 'organizer') notify(database.users.filter(item => item.role === 'admin').map(item => item.id), 'Club access request', user.name + ' requested organizer access.');
      delete user.verifyCode;
      delete user.verifyExpires;
      commit({
        redraw: false
      });
      if (user.role === 'organizer') {
        state.authMode = 'login';
        state.message = 'Verified. Your club account still needs administrator approval.';
        render();
      } else signIn(user);
    },
    forgot: form => {
      const user = database.users.find(item => item.email === form.get('email').trim().toLowerCase());
      pendingReset = user ? {
        userId: user.id,
        code: String(Math.floor(100000 + Math.random() * 900000)),
        expires: Date.now() + 600000
      } : null;
      state.authMode = 'reset';
      state.message = pendingReset ? 'Demo only — no email sent. Reset code: ' + pendingReset.code + ' (10 minutes).' : 'If that account exists, a reset code is available in this demo.';
      state.messageType = 'info';
      render();
    },
    reset: async form => {
      if (!pendingReset || pendingReset.code !== form.get('code').trim() || Date.now() > pendingReset.expires) throw Error('Reset code is incorrect or expired.');
      const user = database.users.find(item => item.id === pendingReset.userId);
      const password = validatePassword(form);
      user.salt = user.id + '|' + Math.random();
      user.passwordHash = await passwordHash(password, user.salt);
      pendingReset = null;
      state.authMode = 'login';
      state.message = 'Password updated. You can sign in now.';
      state.messageType = 'success';
      commit({
        keepScroll: false
      });
    },
    filters: form => {
      state.filters = Object.fromEntries(form);
      render();
    },
    profile: form => {
      const user = A.user;
      const name = form.get('name').trim();
      const matric = form.get('matric')?.trim();
      if (!name) throw Error('Enter your full name.');
      if (user.role === 'student' && database.users.some(item => item.id !== user.id && item.matric === matric)) throw Error('That matric number is already registered.');
      user.name = name;
      user.faculty = form.get('faculty');
      if (user.role === 'student') {
        user.matric = matric;
        user.interests = form.getAll('interests');
        user.preferredFormat = form.get('preferredFormat');
      }
      state.editingProfile = false;
      state.message = 'Profile updated successfully.';
      state.messageType = 'success';
      commit({
        keepScroll: false
      });
    },
    settings: form => {
      A.user.reminders = {
        upcoming: form.has('upcoming'),
        deadline: form.has('deadline')
      };
      state.message = 'Settings saved.';
      state.messageType = 'success';
      commit();
    },
    event: async form => {
      requireRole('organizer');
      const fields = Object.fromEntries(form);
      const file = form.get('bannerFile');
      delete fields.bannerFile; delete fields.removeBanner;
      const previous = eventById(state.editingEventId);
      if (previous && previous.clubId !== A.user.clubId) throw Error('This event belongs to another club.');
      if (!fields.title.trim() || !fields.description.trim() || !fields.venue.trim()) throw Error('Enter a title, description and venue.');
      if (minutes(fields.endTime) <= minutes(fields.startTime)) throw Error('End time must be later than start time on the same day.');
      const start = new Date(fields.date + 'T' + fields.startTime).getTime();
      const deadline = new Date(fields.deadline).getTime();
      if (!Number.isFinite(start) || start <= Date.now()) throw Error('Choose a future event start time.');
      if (!Number.isFinite(deadline) || deadline > start || !previous && deadline <= Date.now()) throw Error('Use a future registration deadline on or before the event starts.');
      const capacity = fields.registrationMode === 'limited' ? Number(fields.capacity) : 0;
      if (fields.registrationMode === 'limited' && (!Number.isInteger(capacity) || capacity < 1)) throw Error('Capacity must be a positive whole number.');
      if (previous && capacity && capacity < previous.registrations.length) throw Error('Capacity cannot be below existing registrations.');
      if (previous && fields.registrationMode === 'walkin' && previous.registrations.length) throw Error('An event with registrations cannot be changed to walk-in.');
      const banner = file?.size ? await readEventImage(file) : form.has('removeBanner') ? '' : previous?.banner || '';
      const snapshot = JSON.stringify(database);
      const event = {
        ...(previous || {
          id: numericId(),
          clubId: A.user.clubId,
          registrations: [],
          attended: [],
          reminderUsers: [],
          checkInOpen: false,
          checkInCode: String(Math.floor(1000 + Math.random() * 9000)),
          createdAt: Date.now()
        }),
        ...fields,
        title: fields.title.trim(),
        description: fields.description.trim(),
        venue: fields.venue.trim(),
        banner,
        capacity
      };
      if (previous) {
        database.events[database.events.indexOf(previous)] = event;
        notify([...event.registrations, ...event.reminderUsers], 'Event updated', 'Review the updated details for ' + event.title + '.', event.id);
      } else {
        database.events.push(event);
        notify(database.users.filter(user => user.role === 'admin').map(user => user.id), 'New event published', event.title + ' has been published by ' + A.user.name + '.', event.id);
        notify(followerRecipients(event.clubId), 'New event', event.title + ' · ' + UI.date(event.date), event.id);
      }
      if (!Data.save(database)) { database = JSON.parse(snapshot); throw Error('Browser storage is full or unavailable. Remove an image or use a smaller one, then try again. Your event has not been changed.'); }
      state.page = 'manage';
      state.message = previous ? 'Event updated.' : 'Event published. Your followers have been notified.';
      state.messageType = 'success';
      commit({
        keepScroll: false
      });
    },
    checkin: form => {
      requireRole('student');
      const event = eventById(state.eventId);
      if (!event.checkInOpen || !event.registrations.includes(state.userId) || form.get('code').trim() !== event.checkInCode) throw Error('Check-in is closed, you are not registered, or the code is incorrect.');
      if (!event.attended.includes(state.userId)) {
        event.attended.push(state.userId);
        notify(organizerRecipients(event.clubId), 'Attendance confirmed', A.user.name + ' checked in to ' + event.title + '.', event.id);
      }
      commit();
    },
    message: (form, element) => {
      const event = eventById(state.eventId);
      const body = form.get('body').trim();
      const studentId = element.dataset.student;
      if (!body) return;
      if (body.length > 1000) throw Error('Keep your message within 1000 characters.');
      if (!event) throw Error('This event no longer exists.');
      if (A.user.role !== 'student' && !(A.user.role === 'organizer' && A.user.clubId === event.clubId)) throw Error('This conversation is not available for your account.');
      if (A.user.role === 'student' && studentId !== state.userId) throw Error('You can only send your own questions.');
      database.messages.push({
        id: numericId(),
        eventId: event.id,
        studentId,
        senderId: state.userId,
        body,
        allowPublic: A.user.role === 'student' && form.has('allowPublic'),
        createdAt: Date.now()
      });
      notify(A.user.role === 'student' ? organizerRecipients(event.clubId) : [studentId], A.user.role === 'student' ? 'New student question' : 'Organizer replied', event.title + ': ' + body.slice(0, 100), event.id);
      commit();
    },
    'public-qa': form => {
      requireRole('organizer');
      const draft = state.qaDraft, event = eventById(state.eventId);
      if (!draft || !event || draft.eventId !== event.id || event.clubId !== A.user.clubId) throw Error('This Q&A is not available for your account.');
      const source = database.messages.find(item => item.id === draft.sourceMessageId && item.eventId === event.id && item.senderId === item.studentId);
      if (!source?.allowPublic) throw Error('This question has not been shared with permission for public Q&A.');
      const question = form.get('question').trim(), answer = form.get('answer').trim();
      if (!question || !answer || question.length > 500 || answer.length > 1500 || !form.has('reviewed')) throw Error('Enter a question and answer within the limits and confirm your review.');
      const snapshot = JSON.stringify(database);
      const previous = draft.id ? database.publicQA.find(item => item.id === draft.id && item.eventId === event.id) : null;
      if (draft.id && !previous) throw Error('This Q&A no longer exists.');
      const item = { id: previous?.id || numericId(), eventId: event.id, sourceMessageId: source.id, question, answer, published: true, updatedAt: Date.now() };
      if (previous) database.publicQA[database.publicQA.indexOf(previous)] = item;
      else database.publicQA.push(item);
      if (!Data.save(database)) { database = JSON.parse(snapshot); throw Error('Could not save the Q&A. Browser storage is full or unavailable.'); }
      state.qaDraft = null; commit();
      showToast('Q&A published', 'Your reviewed question and answer are now visible on this event.');
    },
    announcement: form => {
      requireRole('admin');
      const title = form.get('title').trim(),
        body = form.get('body').trim();
      if (!title || !body) throw Error('Enter a title and message.');
      database.announcements.unshift({
        id: numericId(),
        title,
        body,
        createdAt: Date.now()
      });
      notify(database.users.filter(item => item.role !== 'admin' && item.verified && item.approval === 'approved').map(item => item.id), title, body);
      state.message = 'Announcement published.';
      state.messageType = 'success';
      commit({
        keepScroll: false
      });
    }
  };
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    try {
      actions[button.dataset.action]?.(button.dataset);
    } catch (error) {
      showToast('Please check', error.message);
    }
  });
  async function readEventImage(file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw Error('Choose a JPG, PNG or WebP image.');
    if (file.size > 8 * 1024 * 1024) throw Error('Choose an image smaller than 8 MB.');
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(Error('Could not read this image. Please choose it again.')); reader.readAsDataURL(file);
    });
    const image = await new Promise((resolve, reject) => {
      const image = new Image(); image.onload = () => resolve(image);
      image.onerror = () => reject(Error('This file could not be opened as an image.')); image.src = data;
    });
    if (!image.naturalWidth || !image.naturalHeight) throw Error('This image has no valid dimensions.');
    const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    let result = canvas.toDataURL('image/jpeg', .8);
    if (result.length > 650000) result = canvas.toDataURL('image/jpeg', .55);
    if (result.length > 650000) throw Error('This image is still too large after resizing. Choose a smaller image.');
    return result;
  }
  document.addEventListener('change', async event => {
    if (event.target.name !== 'bannerFile') return;
    const input = event.target, preview = input.form?.querySelector('#banner-preview'), error = input.form?.querySelector('#banner-error');
    if (!preview || !error) return;
    const file = input.files?.[0]; input.setCustomValidity(''); error.hidden = true;
    if (!file) { const previous = eventById(state.editingEventId); preview.hidden = !previous?.banner; preview.src = previous?.banner || ''; return; }
    try {
      const image = await readEventImage(file);
      if (input.files?.[0] !== file || !input.isConnected) return;
      preview.src = image; preview.hidden = false;
      const remove = input.form.querySelector('[name="removeBanner"]'); if (remove) remove.checked = false;
    } catch (problem) {
      if (input.files?.[0] !== file) return;
      preview.hidden = true; error.textContent = problem.message; error.hidden = false; input.setCustomValidity(problem.message);
    }
  });
  document.addEventListener('change', event => {
    if (event.target.name === 'registrationMode') {
      const capacity = event.target.form?.elements.capacity;
      if (capacity) capacity.disabled = event.target.value !== 'limited';
    }
  });
  document.addEventListener('submit', async event => {
    const form = event.target.closest('form[data-form]');
    if (!form) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    const submit = form.querySelector('button[type="submit"], button:not([type])');
    if (submit) submit.disabled = true;
    try {
      await forms[form.dataset.form](new FormData(form), form);
    } catch (error) {
      let feedback = form.querySelector('.form-error');
      if (!feedback) {
        feedback = document.createElement('div');
        feedback.className = 'notice error form-error';
        feedback.setAttribute('role', 'alert');
        form.prepend(feedback);
      }
      feedback.textContent = error.message;
      feedback.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      });
    } finally {
      if (submit?.isConnected) submit.disabled = false;
    }
  });
  function start(records) {
    if (ready) return;
    database = records;
    database.publicQA ||= [];
    ready = true;
    seenNotifications = new Set(database.notifications.map(item => item.id));
    const initial = {
      student: 'student-alif',
      organizer: 'club-cosmic',
      admin: 'admin'
    }[mode];
    if (initial) state.userId = initial;else if (mode === 'standalone') {
      try {
        state.userId = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(REMEMBER_KEY);
      } catch (_) {}
    }
    if (A.user?.approval !== 'approved' || !A.user?.verified) state.userId = null;
    if (A.user) state.page = A.user.role === 'organizer' ? 'manage' : A.user.role === 'admin' ? 'dashboard' : 'home';
    render();
    reminderCheck();
    setTimeout(() => document.getElementById('splash')?.remove(), 1000);
  }
  window.addEventListener('message', event => {
    if (event.source !== window.parent || window.parent === window) return;
    const payload = event.data;
    if (payload?.type === 'CAMPRUSH_INIT') start(payload.database);
    if (payload?.type === 'CAMPRUSH_SYNC' && ready) {
      database = payload.database;
      database.publicQA ||= [];
      if (state.userId && !A.user) {
        state.userId = null;
        render();
        return;
      }
      checkNotificationPopups();
      const editing = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName) || screen.querySelector('form') && ['event-editor', 'profile'].includes(state.page);
      if (!editing) render(true);
      else if (state.page === 'details' && !state.qaDraft) {
        const qa = screen.querySelector('.public-qa'), event = eventById(state.eventId);
        if (qa && event) qa.outerHTML = CampRushViews.publicQA(A, event);
      }
    }
    if (payload?.type === 'CAMPRUSH_SIGNOUT' && ready) actions.logout();
  });
  window.addEventListener('storage', event => {
    if (window.parent !== window || event.key !== Data.STORAGE_KEY || !event.newValue || !ready) return;
    database = JSON.parse(event.newValue);
    database.publicQA ||= [];
    checkNotificationPopups();
    if (!['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) render(true);
  });
  if (window.parent === window) start(Data.load());else window.parent.postMessage({
    type: 'CAMPRUSH_REQUEST'
  }, '*');
  setInterval(reminderCheck, 30000);
  return A;
})();
