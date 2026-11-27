# System technical description

This chapter describes the implemented architecture, code organization, database, API, security boundaries, and notification pipeline. It is intended as source material for the report's technical design and implementation chapters. Paths are relative to the Smart-city project root unless otherwise stated.

## 1. Repository structure and responsibilities

```text
src/
  main.jsx                         Browser entry point
  App.jsx                          Client routes, session initialization, notification polling
  index.css                        Global Tailwind styling
  lib/storage.js                   Central API client, session/settings cache, data helpers
  components/
    ApiOffline.jsx                 API availability message
    CommentThread.jsx              Report discussion and reply presentation
    LiveNotificationToast.jsx      Toast for newly polled notification
    Modal.jsx                      Reusable dialog
    ReportCard.jsx                 Report summary card
    RequireAuth.jsx                Client-side authenticated-route guard
    Sidebar.jsx                    Navigation and unread indicator
    StatusControl.jsx              Ward-authority status controls
  pages/
    Signup.jsx, VerifyEmail.jsx    Registration and email confirmation
    Login.jsx, ForgotPassword.jsx  Authentication and recovery screens
    Dashboard.jsx                  Ward report feed and summary
    MyIssues.jsx                   Personal report listing
    NewReport.jsx                  Report creation form
    Comment.jsx                    Report detail/discussion and officer controls
    Notifications.jsx              Notification list/read/clear interface
    Profile.jsx                    User profile editing
    AccountSettings.jsx            Notification/privacy/security settings

api/
  index.php                        API route table, session start, exception mapping
  router.php                       PHP built-in server entry; serves local uploaded images
  lib/config.php                   Reads api/.env without publishing it to the client
  lib/db.php                       PDO/MySQL connection and query helpers
  lib/http.php                     Sessions, JSON, validation, common authorization helpers
  lib/uploads.php                  Image validation/storage/deletion helpers
  lib/mailer.php                   SMTP handshake, TLS, message formatting and send errors
  routes/auth.php                  Registration, verification, login and password/PIN flows
  routes/profile.php               Ward list, profile update and account removal
  routes/reports.php               Report list/detail/create/upvote/status change
  routes/comments.php              Comment list/create and comment upvote
  routes/notifications.php         Recipient rules, notification persistence, email, reads/deltas
  routes/settings.php              Per-account notification setting reads/writes
  uploads/                         Image file storage location

database/
  schema.sql                       Tables, keys, indexes, constraints and seed schema
  setup.php                        Database reset/setup and development seed data
  migrations/                      Incremental SQL changes; includes email preference migration

scripts/
  start.js                         Starts local PHP API and Vite processes together
  php.js                           Locates PHP runtime for scripts
```

`README.md` and `guide.md` are useful internal overviews. `package.json` exposes local start/dev/API/database setup and frontend build/lint scripts. `vite.config.js` proxies `/api` to the PHP server in development. The database setup script is destructive to the local `complainkendra` schema because `schema.sql` drops and recreates its tables; it must not be treated as a production migration.

## 2. How a request is handled

1. A page calls a named function in `src/lib/storage.js`; pages do not need to construct backend URLs or handle low-level session credentials themselves.
2. The shared request helper calls `/api...` with same-origin credentials and JSON data. It parses the response and turns a non-success response message into a JavaScript error.
3. Vite forwards `/api` to PHP during development. `api/router.php` routes API paths to `api/index.php` and serves image paths from `api/uploads/`.
4. The front controller starts the PHP session, strips `/api`, matches method and path to a handler, invokes it, and converts expected `ApiError` or unexpected exceptions to JSON responses.
5. Route handlers obtain the caller from the server-side session, validate submitted values, apply role/ward checks, and use the PDO helpers in `api/lib/db.php`.
6. The browser updates from the server response. Shared changes use a `ck-change` browser event; new notification deltas use `ck-notifications`.

The React route guard improves navigation but does not replace the API session and authorization checks. All data access decisions that affect confidentiality or state belong on the server.

## 3. Source-writing patterns visible in the project

- **One subject per module.** Auth, profile, reports, comments, notifications, and settings have separate route files.
- **Central route registration.** `api/index.php` maps an HTTP method/path pair to one handler. The route table is the public API inventory.
- **Central frontend transport.** `storage.js` groups API calls and handles credentials/errors, while pages focus on screen state and user actions.
- **Server-side revalidation.** The client may catch missing input early, but PHP repeats length, enum, authentication, existence, role, and ward checks.
- **Prepared SQL.** Values pass as PDO parameters through `query`, `fetch_one`, `fetch_all`, or `fetch_value`. The few generated SQL fragments should be inspected to ensure user data cannot become an identifier or raw clause.
- **Relational constraints.** Unique keys, foreign keys, composite vote keys, enum columns, and coordinate checks encode important invariants below the API.
- **Transactions around related writes.** Report + photos + in-app events, status + event rows, and comment + report timestamp + event rows are committed together.
- **External mail after commit.** The core user action remains saved if a later notification email fails. Email exceptions are logged per recipient.
- **UI is driven by responses.** Forms display returned records/counts and user-facing errors rather than assuming the server accepted a change.
- **Development seeds support demonstration.** `database/setup.php` seeds multiple wards, residents, authorities, sample reports, comments, votes, and notifications. Seed records are not production data.

## 4. Database dictionary

The authoritative definition is `database/schema.sql`. The following summary keeps the logical purpose and key constraints visible in the report.

| Table | Principal fields and allowed values | Keys / relationships | Purpose and notes |
|---|---|---|---|
| `wards` | `id`, `name`, `city`, `center_lat`, `center_lng` | Primary key `id`; unique ward `name` | Ward catalogue. Report creation looks up the user's ward and uses its centre coordinates as current placeholder coordinates. |
| `users` | `id`, names, unique `email`, `password_hash`, mobile, `role` (`resident`/`authority`), optional `organisation`, bio, area, city, `ward_id`, avatar path, optional PIN hash, verification/password timestamps, created/updated timestamps | Primary key `id`; unique email; ward foreign key with delete restricted | Account, identity, role, ward and authentication metadata. Role is not a separate permission table. |
| `user_settings` | `user_id`, `push_notifications` default true, `email_updates` default true, `sms_alerts` default false, updated timestamp | `user_id` is primary and user foreign key with cascade | One row of channel preferences per user. Browser preference controls browser alerts; email preference controls mail; SMS dispatch is absent. |
| `email_verifications` | `user_id`, `code_hash`, `expires_at`, `attempts`, `sends`, `sent_at`, `created_at` | One row per user; foreign key cascades | Active sign-up confirmation challenge. Stores a hash, not code digits. Row is deleted after confirmation. |
| `reports` | `id`, unique `ticket_id`, author and ward IDs, category (`road`, `water`, `power`, `waste`, `lighting`, `others`), title (80), description (500), location (200), lat/lng, status (`pending`, `in_progress`, `resolved`), optional resolution summary (200), resolver label, resolved time, timestamps | Primary key; unique ticket; FKs to users and wards; index by ward/date, status, category; coordinate checks | Main issue record. Stores current state; historical transitions are stored separately. |
| `report_status_history` | `id`, `report_id`, nullable `from_status`, `to_status`, optional resolution summary, nullable `actor_user_id`, `created_at` | FKs to report (cascade) and actor (set null); indexed by report/time | Append-only record of initial submission and subsequent state transitions. Existing reports are not backfilled. |
| `report_photos` | `id`, `report_id`, image `url`, `position`, `created_at` | Report foreign key cascades; indexed by report and position | One row for each attached image. Actual file is stored under the server upload directory. |
| `report_upvotes` | `report_id`, `user_id`, `created_at` | Composite primary key `(report_id, user_id)`; both foreign keys cascade | Prevents one person voting repeatedly on the same report. Count is calculated from rows. |
| `comments` | `id`, `report_id`, nullable `parent_comment_id`, `user_id`, body (1,000), created timestamp | FKs to report, parent comment, author; indexes on report/time, parent, author | Top-level message or reply. No edit/delete comment endpoint appears in the route table. |
| `comment_upvotes` | `comment_id`, `user_id`, `created_at` | Composite primary key `(comment_id, user_id)`; both FKs cascade | Prevents duplicate comment votes. Count is derived. |
| `notifications` | `id`, `user_id`, `type` (`status`, `comment`, `report`), nullable actor and report IDs, title (160), body (400), read flag, created timestamp | FKs to recipient (cascade), report (cascade), actor (set null); index recipient/time and report | In-app event record and unread/read state. It does not track email-delivery attempts, channel, or error. |

### Important relational behaviors

