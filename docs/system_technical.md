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

