# Turning the prototype into a shared university system

The delivered HTML files run locally. The following is an implementation checklist,
not a claim that backend services have been built or connected.

## Identity

- Configure a hosted identity service for university email sign-in and password resets.
- Send actual verification messages; bind each student's matric number to a verified identity.
- Configure Google OAuth client credentials and approved callback URLs.
- Store provider secrets only on the server.
- Replace local sample passwords and browser account tables with verified sessions.
- Enforce organizer approval and all role permissions on the server.

## Shared records

Use persistent server-side records for:

- Users: identity-provider ID, role, name, university email, matric, faculty,
  verification state, club approval state, interests and preferred format.
- Clubs: verified name, category and authorized committee members.
- Events: organizer, title, description, category, faculty, format, start/end,
  venue, capacity, deadline, status and contact details.
- Registrations: unique user/event pair, status and timestamps.
- Saved events and follows: unique user/event and user/club pairs.
- Attendance: registration reference, check-in time, verifier and audit data.
- Notifications: recipient, event reference, type, text, read time and deduplication key.
- Announcements and questions/replies, restricted to the correct participants.

Transactions must reserve seats atomically, enforce deadlines and prevent duplicate
registrations when multiple students register at the same time. Browser-side checks
alone cannot guarantee capacity or permissions.

## Notifications

- Run a scheduled backend job for upcoming-event and saved-event deadline reminders.
- Store deduplication keys and invalidate/recalculate schedules when events change.
- Add web push subscriptions with user consent if background notifications are required.
- Use email delivery for verification/password reset and any selected email alerts.
- Keep in-app notification history independent of delivery success.

## Privacy and reliability

- Restrict profile reads/writes to the owner and explicitly authorized staff.
- Restrict event edits to the owning club's approved committee members.
- Restrict participation reports to authorized administrators.
- Use encrypted transport and protected storage, with retention/deletion rules.
- Add audit logs, backups, account rate limits and abuse protections.
- Test concurrent seat booking, access control, restore procedures, mobile layout,
  reminder scheduling, accessibility and expected university traffic.

## Merit points

Attendance does not automatically establish official e-merit eligibility.
Before adding points, obtain university-approved award rules, authorized issuers,
verification requirements, correction procedures and any required integration.

## Programme photos and moderated public Q&A (v6.3)
- Store banners in object storage and validate decoded raster types and size on the server; store only the image reference on events.
- Restrict image changes and Q&A moderation to the owning organiser's verified session.
- Keep private message records in participant-restricted collections. Serve public questions/answers from a separate public-only projection; never send private threads or source identities with public responses.
- Store explicit permission for anonymous question publication, record moderation changes and support consent withdrawal/removal policies.
- Enforce length limits and output escaping server-side; support moderation, abuse reporting and rate limits for a campus rollout.
