# Project evaluation, verification and future work

## Purpose of this chapter

This chapter evaluates the implemented ComplainKendra system against its stated objectives, records the verification evidence already available, and separates source-code inspection from runtime testing. It is written as material for the implementation, testing, conclusion, and recommendations chapters of the final report.

## 4.1 Evaluation basis

The evaluation is based on the source tree under src/, the PHP API under api/, the MySQL schema and migrations under database/, the package scripts, and the audit record retained in the earlier project notes. Source inspection can establish which paths and rules are implemented. It cannot prove that a browser workflow succeeds in the target environment, that an email reaches an inbox, or that a municipality uses the workflow.

The package manifest provides build and lint commands but does not define a dedicated automated application-test command. Browser acceptance, full SMTP inbox delivery, cross-account security behavior, and production operations require separate evidence. No fresh runtime or email test was carried out while preparing this documentation set.

## 4.2 Verification record available in the project

The previous audit notes record the following checks on 30 September 2026. These are carried forward as recorded evidence; they were not rerun for this documentation revision.

| Verification activity | Recorded result | What the result establishes |
|---|---|---|
| npm run lint | Passed in the earlier audit record | The static checker reported no findings at that recorded revision |
| npm run build | Passed in the earlier audit record | Vite produced a frontend build at that recorded revision |
| PHP syntax checks | Passed in the earlier audit record | Checked PHP files parsed at that time |
| Report-status-history migration | Applied in the earlier audit record | The local database had the additive history table; existing report data was not backfilled |
| Resident and authority end-to-end browser workflows | Not run in the recorded audit | Successful screen-to-API behavior has not been evidenced by that audit |
| SMTP message delivered to a controlled inbox | Not run in the recorded audit | SMTP inbox delivery and recipient correctness have not been demonstrated by that audit |

Build and syntax checks are useful evidence of code consistency, but they are not substitutes for feature verification. SMTP server acceptance is also different from inbox delivery: the relay can accept a message and a later mail system can still reject or filter it.

## 4.3 Evaluation against the project objectives

| Objective area | Implementation evidence | Evaluation and evidence boundary |
|---|---|---|
| Account creation and access | Auth routes support pending registration, email confirmation, sign-in, session identity, password flows, and optional PIN verification | Implemented in source; successful use with a controlled mailbox and browser session still requires runtime evidence |
| Structured issue intake | Report route validates category and text, assigns a ticket, derives author and ward from the session account, and supports up to four photos | Implemented in source; image handling and failure cleanup should be confirmed on the target runtime |
| Report discovery and discussion | Ward/personal report views, filters, comments, replies, and voting are represented in client pages and API routes | Implemented in source; access-boundary outcomes need browser/API evidence |
| Ward-authority response | Officer Queue, ward statistics, role/ward authorization, resolution summary, and status history are present | Implemented in source; a same-ward success and cross-ward denial should be captured as acceptance evidence |
| In-app notifications | Database events are written for report creation, status changes, and discussion; feed, unread count, cursor, read, and delete routes exist | Implemented in source; live browser appearance depends on an authenticated page polling successfully |
| Email notifications to the report creator | Final mail recipient is resolved from the report's owner relationship and that account's verified registered email; email preference and SMTP configuration gate sending | Implemented in source; receipt at the correct mailbox and status/comment message delivery have not been independently demonstrated here |
| Quality and deployment readiness | Prepared statements, transactions, relational constraints, session checks, and migration files appear in source | Useful foundations; security review, backups, monitoring, rate limits, CSRF review, recovery procedures, and operational service levels remain deployment work |

The evaluation supports a conclusion of functional implementation at source level, not a conclusion of successful production operation.

## 4.4 Review of the report-to-notification path

The report-to-notification process can be evaluated as a series of independently inspectable stages:

1. **Identity:** the report endpoint obtains the user ID from the authenticated PHP session. It does not accept the report owner as a trusted browser field.
2. **Ownership and jurisdiction:** the API loads the user's ward and stores both the session user ID and ward ID on the report.
3. **Persistent event:** the report and related in-app notification rows are written inside a database transaction. Database failure rolls back the write and removes the new upload files handled by the route.
4. **Commit boundary:** the report transaction commits before the SMTP attempt. An email failure therefore does not erase the ticket or ward notification.
5. **Email identity:** the issue email helper resolves the creator from the report's saved user relationship at the send boundary. It requires a verified address and enabled email updates, then passes that account email to the SMTP client.
6. **Live in-app delivery:** a signed-in browser polls for notification IDs beyond its current cursor. This produces near-real-time updates while the browser application runs, subject to the polling interval and network availability.
7. **Delivery observability:** SMTP failure is logged, but message attempts, final provider disposition, bounces, and retries are not persisted as report-delivery records.

This design ensures that an authority or unrelated follower is not substituted as the report email recipient. It does not guarantee inbox placement. A controlled end-to-end check should use a dedicated verified account and confirm both the stored report owner and the address shown in the received message. Do not use a real participant account as a test recipient without consent, and do not include SMTP credentials, session cookies, or verification codes in evidence.

## 4.5 Strengths observed in the implementation

- The browser client, PHP API, database, file storage, and SMTP transport have distinct responsibilities.
- The central API client keeps browser requests and session credentials in one place.
- The server repeats key validation and authorization checks rather than relying only on interface state.
- Prepared statements and database foreign keys protect values and relationships across many write paths.
- Report, photo, notification, status-history, and comment writes use transactions where their consistency is linked.
- Authority status changes are constrained by role and ward, and resolution requires an explanatory note.
- Status history stores the actor, transition, time, and optional resolution summary for new and later events.
- The mailer upgrades SMTP connections to TLS before authenticating on the configured path, and HTML email output escapes user-controlled values.
- SMTP failure does not roll back an already valid report or officer action.

These are implementation characteristics observed in code, not a claim that the system has passed a formal security or operational certification.

## 4.6 Limitations and unresolved evaluation questions

