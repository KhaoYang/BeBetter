# **CS222 Project**

# **1\. Pitch**

Self-improvement is hard to sustain alone. Most people who set personal goals — exercising regularly, studying consistently, building new skills — abandon them within weeks. Existing habit trackers focus on individual progress but lack social accountability, while informal online communities are unstructured and inconsistent. Neither provides the combination of structured goal-setting and peer validation that research suggests drives long-term habit formation.

BeBetter is a community accountability platform that closes this gap. Users join goal-centered communities, declare measurable weekly goals, and submit proof of progress through uploaded images or files. Community members validate each other's submissions through a structured approval system. Verified submissions update streaks, creating a motivating feedback loop grounded in peer accountability rather than self-reporting.

# **2\. Functional Requirements (Path A MVP)**

The following requirements define the MVP scope. Each requirement is independent and testable.

## **User Accounts**

1\. **\[R1\]** A user can create an account with a unique username, email address, and password.

2\. **\[R2\]** A user can log in and receive a JWT used to authenticate subsequent requests.

3\. **\[R3\]** A user can view their own profile (username, email).

## **Communities**

4\. **\[R4\]** A user can create a community with a name, description, and optional goal template.

5\. **\[R5\]** A user can join or leave any public community.

## **Proof Submission (MVP)**

6\. **\[R6\]** A community member can upload a proof submission (image or file, max 20 MB).

7\. **\[R7\]** The system stores proof metadata (uploader, timestamp, community) in the database and the file on local disk (S3 planned).

## **Peer Validation (Reactions)**

8\. **\[R8\]** Any community member can approve or reject a peer's proof submission.

9\. **\[R9\]** A submission is marked 'validated' when it receives at least 2 approvals.

10\. **\[R10\]** A user cannot validate their own submission.

## **Deferred Features**

- Goals, streaks, rewards, real-time chat, and notifications are deferred until the MVP is stable.

# **3\. Architecture Overview (Path A)**

The backend is a single FastAPI service serving a React SPA. All HTTP requests hit one FastAPI app, which handles JWT validation, routing, and business logic in-process. No inter-service network calls.

SQLite is the primary datastore for the MVP. Proof files are stored on local disk during development; S3 integration is planned once the MVP flow is stable.

# **4\. Component Architecture (Path A)**

The backend is organized under backend/app with routers, schemas, and SQLModel models. All modules share the same FastAPI app, SQLite connection, and JWT dependency.

## **4.1 Auth Module**

| Language          | Python (FastAPI)                                                                                                                       |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | FastAPI, SQLModel, passlib, python-jose                                                                                                |
| **Functionality** | Account registration, login, password hashing, JWT issuance, profile read.                                                             |
| **Testing**       | pytest: integration tests for signup, login, and protected profile.                                                                    |
| **Justification** | Core identity. Required for all protected actions.                                                                                     |

## **4.2 Community Module**

| Language          | Python (FastAPI)                                                                                                 |
| :---------------- | :--------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | FastAPI, SQLModel                                                                                                 |
| **Functionality** | Community creation, discovery, membership join/leave, member listing.                                            |
| **Testing**       | pytest: integration tests for create/join/leave workflows.                                                       |
| **Justification** | Membership gates all submission and validation actions.                                                          |

## **4.3 Submissions & Validation (Reactions)**

| Language          | Python (FastAPI)                                                                                                                        |
| :---------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | FastAPI, SQLModel                                                                                                                        |
| **Functionality** | File upload to local disk with size cap, metadata storage in SQLite, approve/reject workflow, validation at 2 approvals, self-vote block |
| **Testing**       | pytest: integration tests for submit and vote flows.                                                                                     |
| **Justification** | Minimal accountability loop for the MVP.                                                                                                |

# **5\. Continuous Integration & Testing Strategy**

## **Testing Libraries**

The backend uses pytest for integration tests. The React frontend uses its Vite + ESLint defaults.

## **Style Guide & Linting**

Lint checks run via ESLint on every pull request. Python formatting and linting are deferred until the MVP flow is stable.

## **Test Coverage**

Test coverage thresholds are deferred for MVP; the focus is on core integration tests for auth, communities, and submissions.

## **Pull Request Workflow**

All work is developed on feature branches named feature/\<module\>/\<short-description\>. Pull requests are opened when a feature is ready for review, not before. Each PR must pass all CI checks (tests \+ lint \+ coverage thresholds) before review is requested. At least one team member who did not author the PR must approve it before merging. Direct commits to the main branch are disabled via branch protection rules. The CI pipeline runs automatically on every push to a PR branch and on every merge to main.

# **6\. Development Schedule (MVP)**

| Week | Tasks                                                                                 | Milestone                      |
| :--- | :------------------------------------------------------------------------------------ | :---------------------------- |
| 1    | Finalize MVP scope, align README and API contracts                                     | Scope signed off              |
| 2    | Implement auth + community + submission + reactions (backend)                          | Core backend flows complete   |
| 3    | Connect frontend to backend flows, add basic UX                                         | MVP usable end-to-end         |
| 4    | Hardening: edge cases, basic tests, polish                                              | MVP ready for demo            |

# **7\. Risks & Mitigation**

| Risk                                                                              | Steps if Encountered                                                                                                         | Schedule Impact                                                                    | Mitigation Plan                                                                                                                                                   |
| :-------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture drift from MVP scope               | Freeze MVP scope and document any deviations in README before coding. | Medium. Misalignment slows integration. | Use a single source of truth in README and update it as the team agrees on scope changes. |
| Local file storage adds deployment friction     | Switch to S3 when the MVP flow is stable.                               | Low to Medium.                         | Keep storage abstracted so S3 can drop in later without API changes.                     |

# **8\. Team Organization & Work Distribution**

The team consists of four members divided into a frontend-focused pair and a backend-focused pair, reflecting each member's prior experience and stated preferences.

## **Work Division**

• Backend Member 1: Auth module, JWT middleware, CI/CD pipeline ownership.

• Backend Member 2: Community module, Validation module, S3 integration, Comments module.

• Frontend Member 1: React application architecture, routing, auth and community/goal UI.

• Frontend Member 2: Proof submission UI, validation workflow UI, comments UI, streak display.

• Shared responsibility: Integration testing across modules and final deployment.
