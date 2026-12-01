/* views.js — page templates only. Event handling and data changes live in app.js. */
window.CampRushViews = (() => {
  const {
    escape: esc,
    icon,
    button,
    date,
    time,
    empty,
    options,
    field
  } = CampRushUI;
  const {
    categories,
    formats,
    faculties,
    clubs
  } = CampRushData;
  const club = id => clubs.find(item => item.id === id);
  const section = (title, action = '') => `<div class="section-heading"><h2>${title}</h2>${action}</div>`;
  const back = (label, page) => button(`‹ ${label}`, 'navigate', page, 'text-button');
  const select = (label, name, items, selected) => `<label class="field">${label}<select name="${name}">${options(items, selected)}</select></label>`;
  function interestInputs(selected = []) {
    return `<div class="interest-grid">${categories.map(item => `<label><input type="checkbox" name="interests" value="${item}" ${selected.includes(item) ? 'checked' : ''}>${item}</label>`).join('')}</div>`;
  }
  function header(A) {
    return `<header class="app-header"><div class="wordmark">${icon('graduation')}Camp<span>Rush</span></div><div class="header-actions">${button(icon('bell') + (A.unread ? '<i class="unread-dot"></i>' : ''), 'navigate', 'alerts', 'icon-button', 'aria-label="Notifications"')}${button('<img src="assets/avatar.svg" alt="Profile">', 'navigate', 'profile', 'avatar-button', 'aria-label="Open profile"')}</div></header>`;
  }
  const programmeImage = event => /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(event.banner || '') ? event.banner : 'assets/ai-workshop.svg';
  function eventRow(A, event, reason = '') {
    const categoryIcons = {
      Tech: 'spark',
      Career: 'ticket',
      Sports: 'people',
      Academic: 'graduation',
      Community: 'people',
      Arts: 'spark'
    };
    return `<article class="event-row" data-category="${esc(event.category)}"><div class="event-tile ${event.category === 'Career' ? 'peach' : ''}">${event.banner ? `<img class="event-thumb" src="${esc(programmeImage(event))}" alt="">` : icon(categoryIcons[event.category])}</div><div class="event-row-content">${button(esc(event.title), 'details', event.id, 'event-title')}<span class="muted event-date">${icon('calendar')}${date(event.date)} · ${time(event.startTime)}</span>${reason ? `<small class="match-reason">${esc(reason)}</small>` : ''}</div><span class="category-tag">${esc(event.category)}</span>${button(icon('chevron'), 'details', event.id, 'icon-button', 'aria-label="View ' + esc(event.title) + '"')}</article>`;
  }
  // Event cards use the same category colours and metadata icons everywhere.
  function fullCard(A, event, explanation = '') {
    const images = { Tech: 'spark', Career: 'ticket', Sports: 'people', Academic: 'graduation', Community: 'people', Arts: 'spark' };
    const category = categories.includes(event.category) ? event.category : 'Tech';
    const walkIn = event.registrationMode === 'walkin';
    const attended = event.attended.includes(A.user.id);
    const joined = event.registrations.includes(A.user.id);
    const closed = !A.isUpcoming(event) || new Date(event.deadline).getTime() <= Date.now();
    const full = event.capacity && event.registrations.length >= event.capacity;
    const status = attended ? 'Attended' : joined ? 'Registered' : A.isSaved(event.id) ? 'Saved' : '';
    const registration = walkIn ? 'Walk-in · no RSVP needed' : closed ? 'Registration closed' : full ? 'All seats filled' : event.capacity ? (event.capacity - event.registrations.length) + ' seats available' : 'Registration open';
    const progress = event.capacity ? Math.min(100, event.registrations.length / event.capacity * 100) : 0;

    return `
      <article class="listing-card colourful-event" data-category="${category}">
        ${event.banner ? `<img class="listing-banner" src="${esc(programmeImage(event))}" alt="${esc(event.title)} banner" loading="lazy">` : ''}
        <div class="colour-card-heading">
          <span class="colour-event-icon">${icon(images[category])}</span>
          <div class="colour-organizer">
            <span class="colour-category">${esc(category)}</span>
            <span class="colour-club">${esc(club(event.clubId).name)} · ${esc(event.format)}</span>
          </div>
          ${button(icon('bookmark'), 'save-event', event.id, 'colour-bookmark ' + (A.isSaved(event.id) ? 'is-saved' : ''), 'aria-label="' + (A.isSaved(event.id) ? 'Unsave' : 'Save') + ' event"')}
        </div>
        ${button(esc(event.title), 'details', event.id, 'listing-title')}
        <div class="colour-event-meta">
          <span>${icon('calendar')}<span>${date(event.date)} · ${time(event.startTime)}–${time(event.endTime)}</span></span>
          <span>${icon('pin')}<span>${esc(event.venue)}</span></span>
        </div>
        ${explanation ? `<p class="colour-match">${icon('spark')}<span>${esc(explanation)}</span></p>` : ''}
        <div class="colour-capacity">
          <span>${icon(walkIn ? 'people' : 'ticket')}${walkIn ? 'Everyone is welcome' : event.registrations.length + (event.capacity ? ' / ' + event.capacity : '') + ' registered'}</span>
          ${status ? `<span class="colour-status ${attended || joined ? 'confirmed' : ''}">${icon(attended || joined ? 'check' : 'bookmark')}${status}</span>` : ''}
        </div>
        ${event.capacity ? `<div class="colour-progress" aria-label="${Math.round(progress)} percent of seats filled"><i style="width:${progress}%"></i></div>` : ''}
        <div class="colour-card-footer">
          <span class="availability ${closed && !walkIn ? 'closed' : ''}"><i></i>${registration}</span>
          ${button('View event ' + icon('arrow'), 'details', event.id, 'colour-view')}
        </div>
      </article>`;
  }

  function home(A) {
    const user = A.user;
    const event = A.db.events.find(item => item.id === 1 && A.isUpcoming(item)) || A.recommended()[0];
    const shortcuts = [['spark', 'For you', 'recommendations'], ['calendar', 'Calendar', 'calendar'], ['bookmark', 'Saved', 'saved'], ['bell', 'Alerts', 'alerts']];
    return header(A) + `<p class="greeting">Hello, ${esc(user.name.split(' ')[0])} <span>👋</span></p><h1 class="home-title">Find your next<br><span>campus experience.</span></h1>${button(`${icon('search')}<span>Search events, clubs or topics</span><i>${icon('filter')}</i>`, 'navigate', 'explore', 'search-bar')}<div class="shortcuts">${shortcuts.map(([image, label, target]) => button(`<span>${icon(image)}</span><small>${label}</small>`, 'navigate', target, 'shortcut')).join('')}</div><div class="category-pills">${['All', 'Tech', 'Sports', 'Career'].map(category => button(category, 'home-category', category, 'pill ' + (category === 'All' ? 'active' : ''))).join('')}</div>${section('Featured event', button('View all', 'navigate', 'explore', 'text-button'))}${event ? `<article class="featured-card"><span class="featured-label">${esc(event.category)} ${esc(event.format)}</span>${button(icon('bookmark'), 'save-event', event.id, 'feature-bookmark ' + (A.isSaved(event.id) ? 'is-saved' : ''), 'aria-label="Save featured event"')}<h2>${esc(event.title)}</h2><div class="feature-info"><span>${icon('people')}${esc(club(event.clubId).name)}</span><span>${icon('calendar')}${date(event.date)} · ${time(event.startTime)}</span><span>${icon('pin')}${esc(event.venue)}</span></div><img src="${esc(programmeImage(event))}" class="feature-art ${event.banner ? 'uploaded-feature' : ''}" alt="${esc(event.title)} programme image"><div class="feature-bottom"><div class="seat-info"><div class="progress-track"><i style="width:${event.capacity ? Math.min(100, event.registrations.length / event.capacity * 100) : 0}%"></i></div><small>${event.registrationMode === 'walkin' ? 'Everyone is welcome' : event.registrations.length + (event.capacity ? ' / ' + event.capacity : '') + ' seats filled'}</small></div>${button('View event ' + icon('arrow'), 'details', event.id, 'button orange compact')}</div></article>` : empty('More campus opportunities are on the way.')}${section('Picked for you')}<p class="section-subtitle">Based on your interests</p>${A.recommended().slice(0, 3).map(item => eventRow(A, item)).join('')}${A.db.announcements.slice(0, 2).map(item => `<div class="notice"><b>${esc(item.title)}</b><p>${esc(item.body)}</p></div>`).join('')}`;
  }
  function auth(A) {
    const mode = A.state.authMode;
    const brand = '<div class="auth-wordmark wordmark">Camp<span>Rush</span></div>';
    const message = A.state.message ? `<div class="notice ${A.state.messageType}" role="status">${esc(A.state.message)}</div>` : '';
    const roleChooser = `<div class="segmented">${button('Student', 'signup-role', 'student', A.state.signupRole === 'student' ? 'active' : '')}${button('Club committee', 'signup-role', 'organizer', A.state.signupRole === 'organizer' ? 'active' : '')}</div>`;
    if (mode === 'signup') return brand + back('Sign in', 'login') + '<h1>Join your campus</h1><p class="muted">Tell us a little about yourself.</p>' + roleChooser + message + `<form data-form="signup">${field('Full name', 'name', '', 'text', 'required autocomplete="name"')}${field('University / club email', 'email', '', 'email', 'required autocomplete="email"')}${A.state.signupRole === 'student' ? field('Matric number', 'matric', '', 'text', 'required pattern="[A-Za-z0-9-]{5,20}"') + select('Faculty', 'faculty', faculties.slice(1), faculties[1]) + '<h2>Your interests</h2>' + interestInputs(['Tech']) + select('Preferred event format', 'preferredFormat', ['Any', ...formats], 'Any') : `<label class="field">Club<select name="clubId">${clubs.map(item => `<option value="${item.id}">${item.name}</option>`).join('')}</select></label>`}${field('Password', 'password', '', 'password', 'required minlength="8" autocomplete="new-password"')}${field('Confirm password', 'confirmPassword', '', 'password', 'required minlength="8" autocomplete="new-password"')}<button class="button primary" type="submit">Create account</button><p class="fine-print">Verification is simulated in this demo. Club accounts also need administrator approval.</p></form>`;
    if (mode === 'verify') {
      const user = A.db.users.find(item => item.id === A.state.verifyUserId);
      return brand + '<h1>Verify your account</h1><p class="muted">' + esc(user?.email) + '</p><div class="notice">Demo only: no email is sent.<br>Verification code: <strong>' + esc(user?.verifyCode) + '</strong></div>' + message + `<form data-form="verify">${field('Six-digit code', 'code', '', 'text', 'required inputmode="numeric" pattern="[0-9]{6}"')}<button class="button primary">Verify account</button></form>` + back('Sign in', 'login');
    }
    if (mode === 'forgot') return brand + '<h1>Reset your password</h1><p class="muted">Enter your registered email to start the demo reset flow.</p>' + message + `<form data-form="forgot">${field('Email', 'email', '', 'email', 'required')}<button class="button primary">Get demo code</button></form>` + back('Sign in', 'login');
    if (mode === 'reset') return brand + '<h1>Choose a new password</h1>' + message + `<form data-form="reset">${field('Reset code', 'code', '', 'text', 'required inputmode="numeric"')}${field('New password', 'password', '', 'password', 'required minlength="8"')}${field('Confirm password', 'confirmPassword', '', 'password', 'required minlength="8"')}<button class="button primary">Save password</button></form>` + back('Sign in', 'login');
    return brand + '<img class="campus-art" src="assets/campus.svg" alt="Students arriving at a university campus"><h1 class="welcome">Welcome back</h1><p class="welcome-subtitle">Every campus event, in one place.</p>' + message + `<form data-form="login">${field('University email or matric number', 'identity', '', 'text', 'required autocomplete="username"')}${field('Password', 'password', '', 'password', 'required autocomplete="current-password"')}<div class="login-options"><label><input type="checkbox" name="remember">Remember me</label>${button('Forgot password?', 'auth-mode', 'forgot', 'text-button')}</div><button class="button primary">Sign in</button></form>${button('Continue with Google · Setup required', 'google-info', '', 'button secondary')}<p class="auth-footer">New here? ${button('Create account', 'auth-mode', 'signup', 'text-button')}</p><details class="demo-accounts"><summary>Demo accounts</summary><p>Student: alif@student.uitm.edu.my / password123<br>Organizer: cosmic@camprush.my / club1234<br>Admin: admin@camprush.my / Admin@123</p>${button('Fill student', 'fill-login', 'student', 'pill')}${button('Fill organizer', 'fill-login', 'organizer', 'pill')}${button('Fill admin', 'fill-login', 'admin', 'pill')}</details><p class="fine-print">Browser-local prototype · No real email is sent</p>`;
  }
  function explore(A) {
    const f = A.state.filters;
    return back('Home', 'home') + '<span class="eyebrow">YOUR CAMPUS, DISCOVERED</span><h1>Explore opportunities</h1><p class="muted">Find events that fit your interests and schedule.</p>' + `<form data-form="filters" class="panel"><label class="field">Search<input name="query" value="${esc(f.query)}" placeholder="Event, club or topic"></label><div class="form-grid">${select('Category', 'category', ['All', ...categories], f.category)}${select('Faculty', 'faculty', faculties, f.faculty)}${field('From date', 'from', f.from, 'date')}${field('Until date', 'until', f.until, 'date')}${select('Interest', 'interest', ['All', ...categories], f.interest)}${select('Format', 'format', ['Any', ...formats], f.format)}</div><div class="button-row"><button class="button primary compact">Apply filters</button>${button('Clear', 'clear-filters', '', 'button secondary compact')}</div></form>` + section('Clubs & organizers') + `<div class="club-list">${clubs.map(item => button(item.symbol + ' ' + esc(item.name) + (A.isFollowing(item.id) ? ' ✓' : ' +'), 'follow', item.id, 'pill ' + (A.isFollowing(item.id) ? 'active' : ''))).join('')}</div>` + section('Matching events') + (f.from && f.until && f.from > f.until ? '<div class="notice error">Until date must be on or after From date.</div>' : A.filteredEvents().map(item => fullCard(A, item)).join('') || empty('No events match these filters.'));
  }
  function recommendations(A) {
    return back('Home', 'home') + '<span class="eyebrow">SMART PICKS</span><h1>Made for your interests</h1><p class="muted">Suggestions based on your interests, preferences and past interactions.</p><div class="category-pills wrap">' + A.user.interests.map(item => `<span class="pill active">${esc(item)}</span>`).join('') + '</div>' + button('Edit interests & preferences', 'edit-profile', '', 'button secondary') + (A.recommended().map(item => fullCard(A, item, A.recommendationReason(item))).join('') || empty('You have joined all upcoming events.'));
  }
  function details(A) {
    const event = A.db.events.find(item => item.id === A.state.eventId);
    if (!event) return back('Explore', 'explore') + empty('This event is no longer available.');
    const owner = A.user.role === 'organizer' && event.clubId === A.user.clubId;
    const admin = A.user.role === 'admin';
    const joined = event.registrations.includes(A.user.id);
    const conflicts = A.clashes(event);
    const closed = !A.isUpcoming(event) || new Date(event.deadline).getTime() <= Date.now();
    const seats = event.registrationMode === 'walkin' ? 'Walk-in · no registration' : event.registrations.length + (event.capacity ? ' / ' + event.capacity + ' seats filled' : ' registered');
    let result = back('Back', A.state.returnPage || 'explore') + `<div class="detail-art ${event.banner ? 'has-banner' : ''}"><img src="${esc(programmeImage(event))}" alt="${esc(event.title)} programme banner"></div><div class="listing-top"><span class="eyebrow">${esc(event.category)} · ${esc(event.format)}</span>${button(icon('bookmark'), 'save-event', event.id, 'icon-button ' + (A.isSaved(event.id) ? 'is-saved' : ''), 'aria-label="Save event"')}</div><h1>${esc(event.title)}</h1><div class="detail-lines"><span>${icon('people')}${esc(club(event.clubId).name)}</span><span>${icon('calendar')}${date(event.date)} · ${time(event.startTime)}–${time(event.endTime)}</span><span>${icon('pin')}${esc(event.venue)}</span><span>${icon('ticket')}${esc(seats)}</span></div><p class="muted">${esc(event.description)}</p><div class="notice subtle"><b>${esc(event.faculty)}</b><br>Registration closes: ${esc(new Date(event.deadline).toLocaleString('en-GB'))}${event.contactName ? '<br>Contact: ' + esc(event.contactName) : ''}${event.contactPhone ? ' · ' + esc(event.contactPhone) : ''}</div>`;
    if (A.user.role === 'student') {
      result += button(A.isFollowing(event.clubId) ? '✓ Following ' + esc(club(event.clubId).name) : '+ Follow ' + esc(club(event.clubId).name), 'follow', event.clubId, 'button secondary');
      if (event.registrationMode === 'walkin') result += button(event.reminderUsers.includes(A.user.id) ? '✓ Reminder on · Remove' : 'Remind me about this event', 'walkin-reminder', event.id, 'button primary');else result += button(joined ? '✓ Registered · Cancel registration' : closed ? 'Registration closed' : event.capacity && event.registrations.length >= event.capacity ? 'Event full' : 'Register for event', 'register', event.id, 'button primary', !joined && (closed || event.capacity && event.registrations.length >= event.capacity) ? 'disabled' : '');
      result += button(A.isSaved(event.id) ? '♥ Saved · Remove' : '♡ Save event for later', 'save-event', event.id, 'button secondary');
      if (conflicts.length) result += `<div class="notice error">Time overlap with ${conflicts.map(item => esc(item.title)).join(', ')}. Review your calendar before registering.</div>`;
      if (joined && event.checkInOpen && !event.attended.includes(A.user.id)) result += `<form data-form="checkin" class="panel">${field('Venue check-in code', 'code', '', 'text', 'required inputmode="numeric"')}<button class="button primary">Check in</button></form>`;
      if (event.attended.includes(A.user.id)) result += '<div class="notice success">✓ Your attendance is confirmed.</div>';
      result += section('Ask the organizer privately') + '<p class="muted">Only you and this event’s organizer can see this conversation.</p>' + conversation(A, event, A.user.id);
    }
    if (owner || admin) {
      result += section('Participants') + (event.registrationMode === 'walkin' ? '<p class="muted">Walk-in reminders: ' + event.reminderUsers.length + '. Attendance is not recorded for walk-in events.</p>' : `${owner ? `<div class="panel checkin-panel"><small>Venue check-in code</small><b>${event.checkInCode}</b>${button(event.checkInOpen ? 'Close check-in' : 'Open check-in', 'toggle-checkin', event.id, 'button secondary')}</div>` : ''}${event.registrations.map(id => `<div class="participant"><span>${esc(A.db.users.find(item => item.id === id)?.name || 'Student')}</span>${button(event.attended.includes(id) ? '✓ Attended' : 'Mark attended', 'attendance', event.id, 'pill ' + (event.attended.includes(id) ? 'active' : ''), 'data-user="' + esc(id) + '"')}</div>`).join('') || empty('No registrations yet.')}`);
      if (owner) {
        const students = [...new Set(A.db.messages.filter(item => item.eventId === event.id).map(item => item.studentId))];
        result += section('Student questions') + (students.map(id => `<div class="panel"><b>${esc(A.db.users.find(item => item.id === id)?.name || 'Student')}</b>${conversation(A, event, id)}</div>`).join('') || '<p class="muted">No questions yet.</p>') + button('Edit event', 'edit-event', event.id, 'button secondary');
      }
      result += button('Delete event', 'delete-event', event.id, 'button danger');
    }
    return result + publicQA(A, event);
  }
  function conversation(A, event, studentId) {
    const messages = A.db.messages.filter(item => item.eventId === event.id && item.studentId === studentId);
    const student = A.user.role === 'student' && A.user.id === studentId;
    const owner = A.user.role === 'organizer' && A.user.clubId === event.clubId;
    if (!student && !owner) return '';
    return `<div class="conversation">${messages.map(item => `<div class="chat-message ${item.senderId === A.user.id ? 'mine' : ''}">${esc(item.body)}</div>${owner && item.senderId === studentId ? `<div class="question-moderation">${item.allowPublic ? button('Use in public Q&A', 'prepare-qa', item.id, 'text-button') : '<small>Private question · not available for publication</small>'}</div>` : ''}`).join('')}<form data-form="message" data-student="${esc(studentId)}"><div class="chat-form"><input name="body" aria-label="Message" placeholder="Write a message…" required maxlength="1000"><button class="button primary compact">Send</button></div>${student ? '<label class="qa-consent"><input type="checkbox" name="allowPublic">Allow an anonymous version of this question in Public Q&A.</label>' : ''}</form></div>`;
  }
  function publicQA(A, event) {
    const owner = A.user.role === 'organizer' && A.user.clubId === event.clubId;
    const entries = (A.db.publicQA || []).filter(item => item.eventId === event.id && (owner || item.published));
    const draft = A.state.qaDraft;
    const editor = owner && draft?.eventId === event.id ? `<form data-form="public-qa" class="panel qa-editor"><span class="eyebrow">REVIEW BEFORE PUBLISHING</span><h3>${draft.id ? 'Edit public Q&A' : 'Prepare public Q&A'}</h3><p class="muted">Remove names, contact details and personal information. Only the question and answer below will be public.</p><label class="field">Public question<textarea name="question" required maxlength="500" rows="3">${esc(draft.question)}</textarea></label><label class="field">Organizer’s answer<textarea name="answer" required maxlength="1500" rows="4">${esc(draft.answer)}</textarea></label><label class="qa-consent"><input type="checkbox" name="reviewed" required>I have reviewed this Q&A and removed personal information.</label><div class="button-row"><button type="submit" class="button primary compact">${draft.id ? 'Save & publish' : 'Publish Q&A'}</button>${button('Cancel', 'cancel-qa', '', 'button secondary compact')}</div></form>` : '';
    return `<section class="public-qa">${section('Public Q&A')}<p class="muted">Answers selected and reviewed by the event organizer. Student names and private conversations are not shown here.</p>${editor}${entries.map(item => `<article class="panel qa-card"><div class="qa-card-top"><span class="qa-badge">${icon('check')}Organizer answered</span>${owner && !item.published ? '<span class="qa-hidden">Hidden</span>' : ''}</div><h3>${esc(item.question)}</h3><p class="qa-answer">${esc(item.answer)}</p>${owner ? `<div class="qa-controls">${button('Edit', 'edit-qa', item.id, 'text-button')}${button(item.published ? 'Hide from students' : 'Republish', 'toggle-qa', item.id, 'text-button')}</div>` : ''}</article>`).join('') || '<div class="qa-empty">No public answers yet. You can still ask the organizer privately.</div>'}</section>`;
  }
  function myEvents(A) {
    const selected = A.state.eventTab;
    const all = A.db.events.filter(event => selected === 'Saved' ? A.isSaved(event.id) : event.registrations.includes(A.user.id) && (selected === 'Upcoming' ? A.isUpcoming(event) : !A.isUpcoming(event)));
    return '<h1>My events</h1><p class="muted">Your registrations, saved opportunities and participation history.</p><div class="category-pills">' + ['Upcoming', 'Saved', 'Past'].map(item => button(item, 'event-tab', item, 'pill ' + (selected === item ? 'active' : ''))).join('') + '</div>' + (all.sort(A.byDate).map(item => fullCard(A, item)).join('') || empty('No ' + selected.toLowerCase() + ' events yet.'));
  }
  function calendar(A) {
    const {
      month,
      year,
      selectedDay
    } = A.state.calendar;
    const first = new Date(year, month, 1);
    const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
    const events = A.db.events.filter(item => item.registrations.includes(A.user.id) || item.reminderUsers.includes(A.user.id));
    let cells = '<span></span>'.repeat(first.getDay());
    for (let day = 1; day <= new Date(year, month + 1, 0).getDate(); day++) {
      const key = monthKey + '-' + String(day).padStart(2, '0');
      const count = events.filter(item => item.date === key).length;
      cells += button(day + (count ? '<i>' + count + '</i>' : ''), 'calendar-day', key, 'calendar-day ' + (key === selectedDay ? 'selected' : '') + (key === CampRushData.dateAfter(0) ? ' today' : ''));
    }
    const list = events.filter(item => selectedDay ? item.date === selectedDay : item.date.startsWith(monthKey)).sort(A.byDate);
    const conflicts = events.filter(item => item.registrations.includes(A.user.id) && A.isUpcoming(item) && A.clashes(item).length);
    return '<h1>Your calendar</h1><p class="muted">Keep your campus plans in one place.</p><div class="calendar-panel"><div class="calendar-heading">' + button('‹', 'calendar-month', '-1', 'icon-button', 'aria-label="Previous month"') + '<b>' + first.toLocaleDateString('en-GB', {
      month: 'long',
      year: 'numeric'
    }) + '</b>' + button('›', 'calendar-month', '1', 'icon-button', 'aria-label="Next month"') + '</div><div class="calendar-grid">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(item => '<b>' + item + '</b>').join('') + cells + '</div></div><div class="button-row">' + button('Whole month', 'calendar-day', '', 'pill') + button('Today', 'calendar-today', '', 'pill') + '</div>' + (conflicts.length ? '<div class="notice error">' + conflicts.length + ' activities have scheduling overlaps. Review their times below.</div>' : '') + section(selectedDay ? date(selectedDay) : 'This month') + (list.map(item => '<div class="schedule-time">' + time(item.startTime) + '–' + time(item.endTime) + (A.clashes(item).length ? ' · ⚠ Time overlap' : '') + '</div>' + eventRow(A, item)).join('') || empty('No events scheduled for this selection.'));
  }
  function profile(A) {
    const user = A.user;
    if (A.state.editingProfile) return back('Back to profile', 'profile') + '<h1>Edit profile</h1><p class="muted">Keep your details and recommendations up to date.</p><form data-form="profile" class="panel">' + field('Full name', 'name', user.name, 'text', 'required') + field('Email', 'email', user.email, 'email', 'readonly') + select('Faculty', 'faculty', faculties.slice(1), user.faculty) + (user.role === 'student' ? field('Matric number', 'matric', user.matric, 'text', 'required pattern="[A-Za-z0-9-]{5,20}"') + '<h2>Your interests</h2>' + interestInputs(user.interests) + select('Preferred event format', 'preferredFormat', ['Any', ...formats], user.preferredFormat) : '') + '<button class="button primary">Save profile</button></form>';
    const initials = user.name.split(' ').slice(0, 2).map(item => item[0]).join('');
    const menu = (image, label, action, value = '') => button(`<span>${icon(image)}</span>${label}${icon('chevron')}`, action, value, 'profile-menu ' + (action === 'logout' ? 'logout' : ''));
    return `<div class="profile-identity"><div class="initials-avatar">${esc(initials)}</div><div><h1>${esc(user.name)}</h1><span>@${esc(user.email.split('@')[0])}</span></div></div><div class="profile-fact">${icon('graduation')}<span>Faculty</span><b>${esc(user.faculty === faculties[1] ? 'FSKM' : user.faculty)}</b></div><div class="profile-fact">${icon('user')}<span>${user.role === 'student' ? 'Matric number' : 'Account type'}</span><b>${esc(user.role === 'student' ? user.matric : user.role === 'organizer' ? 'Club Organizer' : 'Administrator')}</b></div>${user.role === 'student' ? '<h2 class="profile-interests-label">Interests</h2><div class="category-pills wrap">' + (user.interests.map((item, index) => `<span class="pill ${index < 2 ? 'active' : ''}">${esc(item)}</span>`).join('') || '<p class="muted">Add your interests in Edit profile.</p>') + '</div>' : ''}<div class="profile-menu-list">${menu('edit', 'Edit profile', 'edit-profile')}${menu('settings', 'Settings', 'navigate', 'settings')}${menu('help', 'Help & support', 'navigate', 'help')}${menu('logout', 'Log out', 'logout')}</div>`;
  }
  function manage(A) {
    const organizer = club(A.user.clubId);
    const events = A.db.events.filter(item => item.clubId === A.user.clubId);
    return `<div class="organizer-heading"><div>${organizer.symbol}</div><span><b>${esc(organizer.name)}</b><small>Club Organizer</small></span></div><h1>Organizer dashboard</h1><div class="stats">${[[icon('calendar'), events.length, 'Events'], [icon('people'), events.reduce((n, item) => n + item.registrations.length, 0), 'Registered'], [icon('check'), events.reduce((n, item) => n + item.attended.length, 0), 'Attended']].map(([image, count, label]) => `<div>${image}<b>${count}</b><small>${label}</small></div>`).join('')}</div>${button('＋ Create event', 'create-event', '', 'button primary')}` + section('Your events') + events.sort((a, b) => Number(A.isUpcoming(b)) - Number(A.isUpcoming(a)) || A.byDate(a, b)).map(item => `<article class="manage-card"><div class="manage-main"><img src="${esc(programmeImage(item))}" alt="${esc(item.title)} programme image"><div>${button(esc(item.title), 'details', item.id, 'event-title')}<p class="muted">${date(item.date)} · ${time(item.startTime)}<br>${item.registrations.length}${item.capacity ? ' / ' + item.capacity : ''} registered</p></div></div><div class="listing-footer"><span>${A.isUpcoming(item) ? 'Upcoming' : 'Past event'}</span>${button('Manage event', 'details', item.id, 'pill')}</div></article>`).join('');
  }
  function eventEditor(A) {
    const event = A.db.events.find(item => item.id === A.state.editingEventId) || {
      title: '',
      category: 'Tech',
      format: 'Workshop',
      faculty: 'All faculties',
      date: CampRushData.dateAfter(2),
      startTime: '15:00',
      endTime: '16:30',
      deadline: CampRushData.dateAfter(2) + 'T14:00',
      venue: '',
      capacity: 30,
      registrationMode: 'limited',
      description: '',
      contactName: '',
      contactPhone: ''
    };
    return back('Organizer dashboard', 'manage') + '<h1>' + (event.id ? 'Edit event' : 'Create an opportunity') + '</h1><p class="muted">Share something worth showing up for.</p><form data-form="event" class="panel">' + `<div class="banner-upload"><label class="field">Programme photo or banner<input type="file" name="bannerFile" accept="image/jpeg,image/png,image/webp" aria-describedby="banner-help"></label><p id="banner-help" class="muted">JPG, PNG or WebP · up to 8 MB. Images are resized for this demo.</p><img id="banner-preview" class="banner-preview" src="${event.banner ? esc(programmeImage(event)) : ''}" alt="Programme banner preview" ${event.banner ? '' : 'hidden'}><p id="banner-error" class="banner-error" role="alert" hidden></p>${event.banner ? '<label class="qa-consent"><input type="checkbox" name="removeBanner">Remove current image</label>' : ''}</div>` + field('Event title' , 'title', event.title, 'text', 'required') + '<div class="form-grid">' + select('Category', 'category', categories, event.category) + select('Format', 'format', formats, event.format) + '</div>' + select('Faculty', 'faculty', faculties, event.faculty) + field('Date', 'date', event.date, 'date', 'required') + '<div class="form-grid">' + field('Start time', 'startTime', event.startTime, 'time', 'required') + field('End time', 'endTime', event.endTime, 'time', 'required') + '</div>' + field('Venue', 'venue', event.venue, 'text', 'required') + `<label class="field">Registration type<select name="registrationMode"><option value="limited" ${event.registrationMode === 'limited' ? 'selected' : ''}>Registration · limited seats</option><option value="unlimited" ${event.registrationMode === 'unlimited' ? 'selected' : ''}>Registration · unlimited seats</option><option value="walkin" ${event.registrationMode === 'walkin' ? 'selected' : ''}>Walk-in · no registration</option></select></label>` + field('Capacity (used for limited seats)', 'capacity', event.capacity || 30, 'number', 'min="1" step="1"' + (event.registrationMode !== 'limited' ? ' disabled' : '')) + field('Registration deadline', 'deadline', event.deadline, 'datetime-local', 'required') + field('Contact name', 'contactName', event.contactName) + field('Contact phone (optional)', 'contactPhone', event.contactPhone, 'tel') + `<label class="field">Description<textarea name="description" rows="4" required>${esc(event.description)}</textarea></label><button class="button primary">${event.id ? 'Save & notify participants' : 'Publish & notify followers'}</button></form>`;
  }
  function alerts(A) {
    const all = A.db.notifications.filter(item => item.recipients.includes(A.user.id)).sort((a, b) => b.createdAt - a.createdAt);
    const unread = all.filter(item => !item.readBy.includes(A.user.id)).length;
    const filter = A.state.notificationFilter || 'All';
    const list = all.filter(item => filter === 'Unread' ? !item.readBy.includes(A.user.id) : filter === 'Events' ? !!item.eventId : true);
    let lastGroup = '';
    const cards = list.map(item => {
      const meta = CampRushUI.notificationMeta(item.title);
      const event = A.db.events.find(event => event.id === item.eventId);
      const isUnread = !item.readBy.includes(A.user.id);
      const group = new Date(item.createdAt).toDateString() === new Date().toDateString() ? 'Today' : new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
      const heading = group !== lastGroup ? `<h2 class="notification-group">${group}</h2>` : '';
      lastGroup = group;
      return heading + button(`
        <span class="notification-type-icon">${icon(meta.icon)}</span>
        <span class="notification-content">
          <span class="notification-meta"><span>${meta.label}</span><time>${CampRushUI.relativeTime(item.createdAt)}</time></span>
          <strong>${esc(item.title)}</strong>
          <span class="notification-body">${esc(item.body)}</span>
          ${event ? `<span class="notification-event"><span>${icon('calendar')}${date(event.date)} · ${time(event.startTime)}</span><span>${icon('pin')}${esc(event.venue)}</span></span>` : ''}
          <span class="notification-action-label">${event ? 'View event details' : A.user.role === 'admin' && /club access/.test(item.title.toLowerCase()) ? 'Review in dashboard' : 'Read update'}</span>
        </span>
        ${isUnread ? '<span class="notification-unread" aria-label="Unread"></span>' : ''}
      `, 'open-notification', item.id, 'notification-card rich-notification ' + (isUnread ? 'unread' : ''), `data-tone="${meta.tone}"`);
    }).join('');
    return `<header class="notification-header"><span class="eyebrow">STAY IN THE LOOP</span><div><h1>Notifications</h1><span class="notification-count">${unread} new</span></div><p>Good plans start with the right updates.</p></header>
      <div class="notification-summary"><span class="summary-icon">${icon('bell')}</span><div><b>${unread ? 'You have ' + unread + ' unread update' + (unread === 1 ? '' : 's') : 'You’re all caught up'}</b><span>${all.length} update${all.length === 1 ? '' : 's'} in your inbox</span></div>${unread ? button('Mark all read', 'mark-all-read', '', 'text-button') : icon('check')}</div>
      <div class="notification-filter-row">${['All', 'Unread', 'Events'].map(name => button(name, 'notification-filter', name, 'pill ' + (filter === name ? 'active' : ''))).join('')}</div>
      ${cards || `<div class="notification-empty"><span>${icon('bell')}</span><h2>${filter === 'Unread' ? 'Nothing left unread' : 'Your campus updates live here'}</h2><p>${filter === 'Unread' ? 'You’re up to date. Switch to All to revisit your updates.' : 'New events, registrations and reminders will appear here as you use CampRush.'}</p>${button(A.user.role === 'admin' ? 'Open dashboard' : 'Discover events', 'navigate', A.user.role === 'admin' ? 'dashboard' : 'explore', 'button primary')}</div>`}
      <div class="reminder-note">${icon('calendar')}<span>Reminders run while the demo is open. Check for upcoming events and saved-event deadlines within 24 hours.</span></div>${button('Check reminders now', 'check-reminders', '', 'button secondary')}`;
  }
  function settings(A) {
    return back('Back to profile', 'profile') + '<h1>Settings</h1><p class="muted">Make your campus updates work for you.</p><form data-form="settings" class="panel"><label class="switch-row">Upcoming-event reminders<input type="checkbox" name="upcoming" ' + (A.user.reminders.upcoming ? 'checked' : '') + '></label><label class="switch-row">Saved-event deadline reminders<input type="checkbox" name="deadline" ' + (A.user.reminders.deadline ? 'checked' : '') + '></label><button class="button primary">Save settings</button></form><p class="fine-print">Registration confirmations and official announcements remain available in Alerts.</p>';
  }
  function help() {
    return back('Back to profile', 'profile') + '<h1>Help & support</h1>' + [['Update your profile', 'Open Profile → Edit profile, make your changes and select Save profile.'], ['Discover events', 'Use Explore to filter events, or For you to see personalized suggestions.'], ['Register and check in', 'Open an event, register, then enter the organizer’s venue code when check-in is open.'], ['Save for later', 'Bookmark an event and find it under My Events → Saved.'], ['Calendar and conflicts', 'Registered activities appear in Calendar. Overlapping registrations display a warning.'], ['About this demo', 'This app stores demonstration data in your browser. Email verification and reset codes are simulated; Google authentication and background push are not connected.']].map(([title, text]) => `<details class="help-item"><summary>${title}</summary><p class="muted">${text}</p></details>`).join('');
  }
  function dashboard(A) {
    const events = A.db.events;
    const pending = A.db.users.filter(item => item.role === 'organizer' && item.approval === 'pending');
    const registered = events.reduce((n, item) => n + item.registrations.length, 0);
    const attended = events.reduce((n, item) => n + item.attended.length, 0);
    const activeClubs = new Set(A.db.users.filter(item => item.role === 'organizer' && item.approval === 'approved').map(item => item.clubId)).size;
    return `<div class="admin-heading"><span class="admin-avatar">${icon('graduation')}</span><div><span class="eyebrow">UNIVERSITY ADMIN</span><h1>Campus overview</h1></div>${button(icon('bell') + (A.unread ? '<i class="unread-dot"></i>' : ''), 'navigate', 'alerts', 'icon-button', 'aria-label="Admin notifications"')}</div>
      <div class="admin-hero"><span>THE BIG PICTURE</span><h2>A more connected campus.</h2><p>Manage club access, share official notices and follow student participation.</p><div><b>${activeClubs}</b> approved club${activeClubs === 1 ? '' : 's'}<i></i><b>${A.db.users.filter(item => item.role === 'student').length}</b> students</div></div>
      <div class="stats admin-stats">${[[icon('calendar'), events.length, 'Events'], [icon('people'), registered, 'Registered'], [icon('check'), attended, 'Attended']].map(([image, count, label]) => `<div>${image}<b>${count}</b><small>${label}</small></div>`).join('')}</div>
      <div class="admin-shortcuts">${button(icon('bell') + '<span>Post announcement</span>', 'navigate', 'announcements', 'admin-shortcut')}${button(icon('calendar') + '<span>Manage campus events</span>', 'navigate', 'all-events', 'admin-shortcut')}</div>
      ${section('Club access requests', `<span class="request-count">${pending.length} pending</span>`)}
      ${pending.map(user => `<div class="club-request"><div class="request-header"><span>${icon('people')}</span><div><b>${esc(club(user.clubId)?.name || user.name)}</b><small>${esc(user.name)}</small></div><i>Pending</i></div><p>${esc(user.email)}</p><span class="request-verification">${icon(user.verified ? 'check' : 'help')}${user.verified ? 'Verified demo account' : 'Verification pending'}</span><div class="button-row">${button('Approve access', 'approve-club', user.id, 'button primary compact', !user.verified ? 'disabled' : '')}${button('Reject', 'reject-club', user.id, 'button secondary compact')}</div></div>`).join('') || `<div class="admin-clear"><span>${icon('check')}</span><b>No requests waiting</b><p>New verified club accounts will appear here for review.</p></div>`}
      ${section('Participation by event')}${events.slice().sort(A.byDate).map(item => eventRow(A, item, item.registrations.length + ' registered · ' + item.attended.length + ' attended')).join('')}`;
  }
  function announcements(A) {
    return '<h1>Official announcements</h1><p class="muted">Broadcast an update to approved student and club accounts.</p><form data-form="announcement" class="panel">' + field('Title', 'title', '', 'text', 'required') + '<label class="field">Message<textarea name="body" rows="4" required></textarea></label><button class="button primary">Publish announcement</button></form>' + section('Previous announcements') + A.db.announcements.map(item => `<article class="notice"><b>${esc(item.title)}</b><p>${esc(item.body)}</p></article>`).join('');
  }
  function render(A) {
    if (!A.user) return auth(A);
    const pages = {
      home,
      explore,
      recommendations,
      details,
      events: myEvents,
      calendar,
      profile,
      manage,
      'event-editor': eventEditor,
      alerts,
      settings,
      help,
      dashboard,
      announcements,
      'all-events': ctx => '<h1>All campus events</h1>' + [...ctx.db.events].sort(ctx.byDate).map(item => eventRow(ctx, item)).join('')
    };
    return (A.state.message ? `<div class="notice ${A.state.messageType}" role="status">${esc(A.state.message)}</div>` : '') + (pages[A.state.page] || home)(A);
  }
  function navigation(A) {
    if (!A.user) return '';
    const pages = A.user.role === 'student' ? [['home', 'Home', 'home'], ['explore', 'Explore', 'search'], ['calendar', 'Calendar', 'calendar'], ['events', 'My Events', 'ticket'], ['profile', 'Profile', 'user']] : A.user.role === 'organizer' ? [['home', 'Home', 'home'], ['manage', 'Manage', 'calendar'], ['explore', 'Explore', 'search'], ['alerts', 'Alerts', 'bell'], ['profile', 'Profile', 'user']] : [['dashboard', 'Dashboard', 'chart'], ['announcements', 'Announce', 'bell'], ['all-events', 'Events', 'calendar'], ['alerts', 'Alerts', 'bell'], ['profile', 'Profile', 'user']];
    const active = ['settings', 'help'].includes(A.state.page) ? 'profile' : A.state.page;
    return pages.map(([page, label, image]) => button(icon(image) + '<small>' + label + '</small>', 'navigate', page, 'nav-item ' + (active === page ? 'active' : ''), 'aria-label="' + label + '"' + (active === page ? ' aria-current="page"' : ''))).join('');
  }
  return {
    render,
    publicQA,
    navigation
  };
})();
