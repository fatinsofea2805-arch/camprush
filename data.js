/* data.js — sample records and browser persistence. No backend is connected. */
window.CampRushData = (() => {
  const STORAGE_KEY = 'camprush_v6_database';
  const categories = ['Tech', 'Arts', 'Sports', 'Community', 'Career', 'Academic'];
  const formats = ['Workshop', 'Seminar', 'Sports Day', 'Hackathon', 'Internship', 'Community', 'Other'];
  const faculties = ['All faculties', 'Computer & Mathematical Sciences', 'Business & Management', 'Accountancy', 'Administrative Science', 'Art & Design'];
  const clubs = [{
    id: 'cosmic',
    name: 'COSMIC',
    category: 'Tech',
    symbol: '🪐'
  }, {
    id: 'mpp',
    name: 'MPP',
    category: 'Academic',
    symbol: '🏛️'
  }, {
    id: 'sports',
    name: 'Sports Club',
    category: 'Sports',
    symbol: '🏅'
  }, {
    id: 'arts',
    name: 'Arts Society',
    category: 'Arts',
    symbol: '🎭'
  }, {
    id: 'community',
    name: 'Red Crescent',
    category: 'Community',
    symbol: '🤝'
  }];
  function dateAfter(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function seed() {
    const defaults = {
      verified: true,
      approval: 'approved',
      faculty: faculties[1],
      interests: ['Tech', 'Career'],
      preferredFormat: 'Any',
      reminders: {
        upcoming: true,
        deadline: true
      }
    };
    const user = (id, name, email, role, hash, extra = {}) => ({
      ...defaults,
      id,
      name,
      email,
      role,
      salt: `${id}|`,
      passwordHash: hash,
      matric: '',
      clubId: '',
      ...extra
    });
    const event = (id, title, clubId, category, days, startTime, endTime, extra = {}) => ({
      id,
      title,
      clubId,
      category,
      date: dateAfter(days),
      startTime,
      endTime,
      format: 'Workshop',
      faculty: 'All faculties',
      venue: 'Student Centre',
      registrationMode: 'limited',
      capacity: 30,
      deadline: `${dateAfter(days)}T${startTime}`,
      description: 'Join fellow students, build your skills and explore something new.',
      contactName: '',
      contactPhone: '',
      registrations: [],
      attended: [],
      reminderUsers: [],
      checkInOpen: false,
      checkInCode: String(4500 + id),
      createdAt: Date.now(),
      ...extra
    });
    return {
      schemaVersion: 6,
      users: [user('student-alif', 'Alif', 'alif@student.uitm.edu.my', 'student', '74f56e8254f3060663d74e10a66097a88763d9f4b3461981b38a34bf7baa820f', {
        matric: '2026123456'
      }), user('student-danish', 'Danish', 'danish@student.uitm.edu.my', 'student', 'f420d17123144376d9abdd9dbd08313be50245351607a95abe5dc9ea5c337864', {
        matric: '2026654321'
      }), user('club-cosmic', 'COSMIC Committee', 'cosmic@camprush.my', 'organizer', 'a6fb00bc9c9a6a107025cb16ac045f7e35148d6e4001b536de84bd3d7e988561', {
        clubId: 'cosmic'
      }), user('club-arts', 'Arts Society Committee', 'arts@camprush.my', 'organizer', '79525f6c600642e0d6174a237dab01a950a742499d0a9c75a56e8efad9514339', { clubId: 'arts', approval: 'pending' }), user('admin', 'Campus Administrator', 'admin@camprush.my', 'admin', 'fa359a53a5b9667c18af61289a6e0768db95656ac8f916d7f5b31fe93da93925')],
      events: [event(1, 'Introduction to AI Workshop', 'cosmic', 'Tech', 7, '14:00', '15:30', {
        venue: 'Computer Lab 1',
        registrations: ['student-alif'],
        description: 'Explore practical AI concepts through guided activities. Suitable for beginners; bring your laptop.'
      }), event(2, 'Career Readiness Talk', 'mpp', 'Career', 9, '10:00', '11:30', {
        format: 'Seminar',
        capacity: 80,
        description: 'Get ready for internships with resume tips and practical interview guidance.'
      }), event(3, 'Campus Innovation Challenge', 'cosmic', 'Tech', 10, '09:00', '17:00', {
        format: 'Hackathon',
        capacity: 40,
        venue: 'Innovation Lab',
        faculty: faculties[1]
      }), event(4, 'Inter-Faculty Futsal Finals', 'sports', 'Sports', 3, '20:00', '22:00', {
        format: 'Sports Day',
        registrationMode: 'walkin',
        capacity: 0,
        venue: 'Futsal Court'
      }), event(5, 'Open Mic Night', 'arts', 'Arts', 4, '20:00', '22:00', {
        format: 'Other',
        registrationMode: 'walkin',
        capacity: 0,
        venue: 'Dataran Siswa'
      }), event(6, 'Python Foundations', 'cosmic', 'Tech', -7, '14:00', '16:00', {
        registrations: ['student-alif'],
        attended: ['student-alif'],
        venue: 'Computer Lab 1'
      }), event(7, 'Student Town Hall', 'mpp', 'Academic', 1, '14:00', '15:30', {
        format: 'Seminar',
        capacity: 150,
        registrations: ['student-alif'],
        venue: 'Dewan Seminar'
      })],
      follows: {
        'student-alif': ['cosmic', 'sports']
      },
      saved: {},
      announcements: [],
      notifications: [
        { id: 'sample-rsvp', recipients: ['student-alif'], title: 'RSVP confirmed', body: 'You are registered for Introduction to AI Workshop. Your seat is reserved.', eventId: 1, readBy: [], createdAt: Date.now() - 240000 },
        { id: 'sample-organizer', recipients: ['club-cosmic'], title: 'New registration', body: 'Alif joined Introduction to AI Workshop. Review the participant list before check-in.', eventId: 1, readBy: [], createdAt: Date.now() - 240000 },
        { id: 'sample-admin', recipients: ['admin'], title: 'Club access request', body: 'Arts Society has requested organizer access. Review the verified demo account.', eventId: null, readBy: [], createdAt: Date.now() - 600000 }
      ],
      messages: [],
      publicQA: [],
      reminderLog: []
    };
  }
  function load() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (stored?.schemaVersion === 6 && Array.isArray(stored.users)) return stored;
    } catch (_) {/* Start with sample records if storage is unavailable. */}
    return seed();
  }
  function save(database) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
      return true;
    } catch (_) {
      return false;
    }
  }
  return {
    STORAGE_KEY,
    categories,
    formats,
    faculties,
    clubs,
    dateAfter,
    seed,
    load,
    save
  };
})();
