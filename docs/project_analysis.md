# Project analysis and design rationale

## Purpose of this chapter

This chapter develops the problem and design reasoning behind Smart City / ComplainKendra. It is written as material for the system analysis chapter of the project report. It describes the application that exists in the repository and separates that implementation from capabilities proposed for a later version.

The project concept is titled **Smart City: Where Citizens Shape Where They Live** in the supplied proposal. **ComplainKendra** is the name used by the current application. In the report, introduce both names once and use ComplainKendra when discussing the implemented software.

## 3.1 Service context

Residents regularly notice conditions in shared neighbourhood spaces that need attention: damaged roads, interrupted water supply, poor lighting, waste collection problems, unsafe drainage, and related public-service concerns. Reporting such a condition is only the beginning of a service process. The information must be understandable, associated with a place and responsible jurisdiction, reviewed by an appropriate officer, and followed by a clear response.

Informal channels can make that process hard to follow. A resident may be unsure which office to contact or how to refer to an earlier report. Staff may receive descriptions through separate channels without one shared record of the current state. A follow-up message can be difficult to connect to the original concern. The design problem addressed by this project is therefore a coordination and traceability problem: how to keep an issue, its discussion, its current status, and the communication around it connected in one record.

The application provides a ward-oriented reporting channel. It gives residents a structured form and a ticket for reference, and it gives ward authorities a queue in which to review issues and record status changes. This is a software-supported communication process. It does not itself perform repair work or establish that a municipality has adopted the process.

## 3.2 Problem statement and project rationale

Without a consistent reporting and follow-up channel, the path between a resident's observation and an authority's response can be fragmented. The resident may not know whether the issue was received; the authority may lack a standard record containing the issue type, written location, description, and supporting evidence; and neither party may have an easy way to inspect later updates.

ComplainKendra addresses this problem by giving each report a unique ticket, storing structured issue details, associating the report with the resident's ward, and keeping discussion and status information with the report. The project also treats notifications as part of the service flow. An in-app receipt confirms the report record, authorities in the same ward see that a new report has arrived, and the report creator can receive email when account verification, saved preferences, and SMTP configuration allow it.

The supplied proposal refers to preliminary community feedback, but the copy reviewed does not include a questionnaire, sample size, survey date, or response analysis. That material can explain the motivation for the project, but it is not enough to support statistical claims about residents or the representativeness of a survey. Add the original evidence before stating measured findings.

## 3.3 Aim and objectives

### Aim

To design and develop a ward-based web application through which residents can submit civic issues, authorized ward officers can record progress, and the report creator can follow relevant activity.

### Objectives

1. Provide verified account access, profile maintenance, and notification preferences.
2. Capture reports with an issue category, title, description, written location, and optional photographs.
3. Keep reports discoverable to their author and to authenticated users within the report's ward.
4. Support comments, replies, and votes as supplementary community context.
5. Provide a ward-restricted officer workspace for reviewing reports and recording status changes.
6. Preserve status changes and send relevant in-app and email notifications according to account identity and saved preferences.
7. Evaluate the implemented scope honestly and identify the technical and operational work needed before a wider deployment.

## 3.4 Stakeholders and responsibilities

| Stakeholder | Interest in the system | Role in the current design | Boundary |
|---|---|---|---|
| Resident / report creator | Submit an issue, receive a reference, and understand subsequent progress | Creates a report, adds discussion, follows activity, manages profile and notification settings | The system cannot promise that an authority will complete the requested work |
| Other resident in the same ward | Learn about local issues and add relevant context | Can view ward reports, comment, reply, or vote where permitted | No separate private-follow subscription is implemented |
| Ward authority | See reports within assigned jurisdiction and communicate recorded progress | Uses the Officer Queue, reviews report details, comments, and changes report status | The account is limited to its assigned ward; the software does not assign departments or field teams |
| System operator / account administrator | Maintain users, authority access, runtime configuration, and data | Account and service administration is currently outside a dedicated city-wide admin interface | The repository does not implement a separate administrator role or full admin console |
| SMTP provider | Accept and relay configured email | Provides transport for account verification and selected report-creator notifications | Relay acceptance is not proof of inbox delivery; the application has no bounce tracking |
| Application maintainer | Keep the client, API, database, and runtime configuration compatible | Applies code and database changes and controls deployment | Production operations, retention, backups, and service levels are not defined by the repository |

The distinction between a **ward authority** and a **system administrator** is important in the report. The user interface has an authority workspace, but its role is not a superuser role. Authority accounts are scoped to their assigned ward and cannot change that assignment through their own profile.

## 3.5 Scope of the implemented system

