# CampRush v6 — feature coverage

## Implemented in this browser-local prototype

- Splash and responsive mobile interface.
- Student, club organizer and university administrator accounts.
- Email/matric login, signup with university-email format checks, interests,
  faculty, matric number and preferred event format.
- Clearly labelled simulated verification and password-reset flows.
- Central feed, category search and search by title, description or organizer.
- Category, faculty, date range, interest and format filters using Apply filters.
- Dedicated recommendations with weighted rules and explanations.
- Event details, capacity, registration deadline, RSVP and cancellation.
- Saved events and Upcoming/Saved/Past tabs.
- Month calendar, day selection, registered-event display and overlap warnings.
- Notifications for new posts, event edits, RSVP, check-in and messages.
- Organizer create/edit/delete, participant list and attendance codes.
- Student questions and organizer replies.
- Profile overview first; explicit Edit profile and Save profile flow.
- Reminder settings and help page.
- While-open 24-hour upcoming-event / saved-deadline reminders; deduplicated.
- Administrator club-account approval, announcements and participation counts.
- Three-screen showcase, paired view and standalone app.

## Still require backend integration

- Actual identity verification, university directory integration and Google OAuth.
- Secure server-side role authorization, protected shared data and password handling.
- Cross-device synchronization, atomic capacity reservations and concurrency protection.
- Email delivery, background push and scheduled reminders when the app is closed.
- Production scalability, retention policy, audit logs, backups and load testing.
- Official e-merit calculation/awarding; current attendance is not a merit award.

## Verification

Browser-checked: home styling, organizer publishing, student popup/alerts,
registration, organizer participant updates, venue check-in, recorded attendance,
profile overview/edit/save and calendar entries.

Automated regression checks: matric login, profile routing, interest-based score
changes, saved records, calendar generation, overlaps, event publishing, capacity
limits, RSVP alerts, check-in validation, expired deadlines, reminder deduplication
and new student demo signup/verification.

No production authentication, cross-device, background delivery or university-scale
performance claims are made.


## V6.2 additions

- Dedicated fourth administrator phone, admin view control and automatic
  administrator demo login.
- Refined dashboard with live counts, pending requests and direct links.
- Dark violet/navy showcase backdrop and responsive four-phone layout.
- Type-coloured popup and inbox cards, event context and relative times.
- All/Unread/Events filters, mark-all-read and explicit read-on-open behavior.
- New local admin alerts for verified club requests and published events.
- Seeded RSVP and access-request examples for a fresh demonstration.

Verified in browser: administrator approval, announcement broadcasting to
student alerts, unread filtering and mark-all-read. Node regression checks
also cover the added administrator and notification behavior.

## V6.3 additions
- [x] Programme banner upload, preview, replacement and removal.
- [x] JPG/PNG/WebP validation, resize and local quota rollback.
- [x] Private questions preserved.
- [x] Optional student permission for anonymous publication.
- [x] Owning organiser reviews, publishes, edits, hides and republishes selected Q&A.
- [x] Public cards omit student names and private thread messages.
- [ ] Production server access control and shared image storage (backend required).
