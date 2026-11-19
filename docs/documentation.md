# Smart City / ComplainKendra project documentation

> **Working title:** Smart City: A Ward-Based Civic Issue Reporting and Follow-Up System  
> **Application name in the codebase:** ComplainKendra  
> **Status:** Original report prose based on the supplied proposal and the inspected implementation. Replace bracketed cover details and verify marked facts before submission.

## Preliminary pages

### Supervisor's recommendation and approval pages

Insert the institution's official supervisor recommendation and project approval pages here if required. These are signed administrative pages; do not recreate signatures or approvals in the report draft.

### Cover page fields

**Smart City: A Ward-Based Civic Issue Reporting and Follow-Up System**  
Project report submitted in partial fulfilment of the requirements for **[qualification/programme]**  
Prepared by: **[student name and ID]**  
Supervised by: **[supervisor name and title]**  
**[department / institution]**  
**[city, country]**  
**[month and year]**

### Abstract

Urban maintenance depends on reliable information about where public problems occur and whether the responsible office has acted on them. This project develops a web-based civic reporting and follow-up application, named ComplainKendra in the codebase, to give residents a structured channel for recording issues in their ward and to let ward authorities respond through a shared report record. A resident can register and verify an email address, create an issue using a category, title, description, typed location and up to four photographs, view reports in their ward or their own submissions, participate in a comment thread, and follow report status. Ward-authority accounts use a ward-scoped Officer Queue to review filtered and paged work, change status, and leave a resolution note. New status transitions are preserved in a visible history.

The application uses a React and Vite browser client, a PHP JSON API, a MySQL relational database, server-side sessions, file storage for uploaded images, and SMTP for selected email events. Notifications are persisted in the database and delivered in the open application through periodic polling; optional desktop alerts use the browser notification API while the application is open. Issue-related emails are addressed only to the report creator's registered account email and are sent after creation, status, or discussion events when that address is verified, email updates are enabled, and SMTP accepts the message. Ward authorities and other followers receive in-app alerts, not report emails. The current implementation does not include map-based location selection, GPS capture, department assignment, native mobile applications, a full audit trail for assignment and administrative actions, or a durable email retry queue. Status transitions are recorded, while older reports are not backfilled. These remaining capabilities are recorded as future work rather than completed features. The project demonstrates a practical foundation for improving the traceability of local issue reports while identifying the operational controls needed before municipal deployment.

**Keywords:** civic technology, issue reporting, ward services, resident participation, notification, PHP, React, MySQL.

### Acknowledgement

I would like to thank **[supervisor name]** for guidance during the planning and development of this project. I also acknowledge **[institution, participants, reviewers, or other contributors]** for their support and feedback. Any survey or usability contribution should be acknowledged only with the participant consent and project records required by the institution.

### Abbreviations

| Term | Meaning |
|---|---|
| API | Application Programming Interface |
| CSS | Cascading Style Sheets |
| DFD | Data Flow Diagram |
| ERD | Entity-Relationship Diagram |
| HTTP | Hypertext Transfer Protocol |
| JSON | JavaScript Object Notation |
| MySQL | Relational database management system used by the application |
| PDO | PHP Data Objects |
| SMTP | Simple Mail Transfer Protocol |
| TLS | Transport Layer Security |
| UI | User Interface |
| URL | Uniform Resource Locator |
| UX | User Experience |

### Suggested lists

Insert the **Table of Contents**, **List of Tables**, and **List of Figures** after the preliminary pages if required by the department. Build the List of Figures from the final exported models in [System modelling source](system_modelling.md). Build the List of Tables from the database dictionary in [System technical source](system_technical.md) and the evaluation summary in [Project evaluation source](project_evaluation.md). Page numbers should be generated after the final Word/PDF layout, not typed into this Markdown draft.

---

# Chapter 1 — Introduction

## 1.1 Background and introduction

Residents encounter defects in shared urban spaces as part of daily life: a damaged road surface, unreliable street lighting, overflowing waste, water supply interruptions, or a drainage problem. These reports are useful to a local authority only when they reach a responsible person with enough detail to locate and understand the problem. Informal phone calls, in-person visits, and messages can be difficult to track consistently. A resident may not know which office handles an issue, and an office may receive incomplete or duplicate reports without a shared status record.

The proposed Smart City project addresses this service communication problem with a digital reporting channel and a continuing record of each issue. The purpose is deliberately practical: residents provide structured local observations; authorized ward staff review them and record progress; and people with a connection to a report receive updates. A digital channel cannot itself repair infrastructure or guarantee that an authority will act. Its value depends on clear ownership, accurate location information, a usable interface, and a dependable operational response from the participating office.

The current application is called ComplainKendra. It implements a responsive browser-based version of the reporting and follow-up idea. It separates the user interface, PHP service rules, and MySQL persistence. Its current location workflow asks for a written place description and associates a report with the resident's ward. Photos can supplement the description. This provides a usable ward-level prototype without claiming that GPS, a map, or external municipal systems are already connected.

## 1.2 Problem statement

When a resident finds a local infrastructure or public-service problem, the path from observation to an acknowledged, trackable request may be fragmented. A report made through an informal channel can be hard for the resident to reference later, hard for an officer to prioritize alongside other reports, and hard for either party to track as its state changes. Lack of shared visibility can weaken trust and can leave responsible staff without a consistent record of community-reported conditions.

The project therefore investigates how a web application can capture a clear, ward-associated report, keep that report available to residents and the relevant ward authority, support public discussion, and communicate important events to people who are following the report. The software can improve the information and communication path; the project does not claim to replace municipal work planning, emergency services, or official case-management systems.

The supplied proposal reports that residents had encountered local problems and that some were not aware of an effective reporting platform. It does not include the survey instrument, sample size, date, or response breakdown in the available file. This report treats that statement as preliminary motivation, not as a statistically established finding. Add the original survey evidence before presenting a numerical or representative claim.

## 1.3 Aim and objectives

### Aim

