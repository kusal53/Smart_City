# System modelling

This chapter provides editable models and the reasoning needed to explain them in the report. The diagrams are written in Mermaid and can be rendered in a Mermaid-enabled editor or exported for a Word/PDF report. Each current-system model follows the inspected implementation; proposed capabilities are identified as future scope and must not be presented as existing behavior.

## Model catalogue

| Model | What it explains |
|---|---|
| Use-case model | Resident, ward-authority, and SMTP interactions with the application |
| Context data-flow diagram | The system boundary and information exchanged with external actors |
| Level-one data-flow diagram | Identity, report, discussion, notification, persistence, upload, and email processes |
| Entity-relationship diagram | Persistent records, ownership, cardinalities, and integrity boundaries |
| Component architecture | Browser, shared client, PHP API, MySQL, file storage, and SMTP in local development |
| Issue-creation activity | Validation, transactional writes, rollback behavior, and post-commit email |
| Creation and status sequences | Cross-component order for resident submission and authority action |
| Report status state model | Permitted status changes and information retained in history |

For an academic report, pair each exported diagram with a short explanation of its boundary, actors, data stores, and important design decisions. The model should be read as a description of this implementation, not as a deployment claim or a promise of a future service.

## 1. Use-case model

Resident and ward-authority roles share the authenticated application functions. Authorities land in a ward-scoped Officer Queue with work counts, filters, paging, inline status controls, and a status history view. The API repeats role and ward checks, and authority accounts cannot change their assigned ward through profile settings.

```mermaid
flowchart LR
    R[Resident]
    A[Ward authority]
    M((ComplainKendra web application))
    SMTP[SMTP email service]

    R --- U1([Register and verify email])
    R --- U2([Sign in and manage profile])
    R --- U3([Create issue report])
    R --- U4([Browse ward reports and own reports])
    R --- U5([Search and filter reports])
    R --- U6([View report and discussion])
    R --- U7([Comment, reply, and upvote])
    R --- U8([Read and manage notifications])
    R --- U9([Set email and browser preferences])

    A --- U2
    A --- U4
    A --- U5
    A --- U6
    A --- U7
    A --- U8
    A --- U9
    A --- U10([Change status in own ward])

    U1 -. verification email .-> SMTP
    U3 -. creator receipt .-> SMTP
    U7 -. report creator activity email .-> SMTP
    U10 -. report creator status email .-> SMTP

    U1 --- M
    U2 --- M
    U3 --- M
    U4 --- M
    U5 --- M
    U6 --- M
    U7 --- M
    U8 --- M
    U9 --- M
    U10 --- M
```

## 2. Context data-flow diagram (Level 0)

This context view treats the application as one process. Report operations and response information are exchanged with residents and authorities. SMTP is external; it receives addressed messages but does not decide report state.

```mermaid
flowchart LR
    RES[Resident]
    AUTH[Ward authority]
    APP((0. ComplainKendra civic reporting system))
    SMTP[SMTP provider]

    RES -->|Registration, verification code, report fields, photos, comments, votes, settings| APP
    APP -->|Session result, report ticket, ward feed, report detail, comments, notifications, validation errors| RES
    AUTH -->|Credentials, status choice, resolution summary, comments| APP
    APP -->|Ward issue list, report detail, follower updates, action result or authorization error| AUTH
    APP -->|Verification code and report-creator event email| SMTP
    SMTP -->|Accepted or rejected transport response| APP
```

### Boundary explanation

