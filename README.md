# **CS222 Project**

# **1\. Pitch**

Self-improvement is hard to sustain alone. Most people who set personal goals — exercising regularly, studying consistently, building new skills — abandon them within weeks. Existing habit trackers focus on individual progress but lack social accountability, while informal online communities are unstructured and inconsistent. Neither provides the combination of structured goal-setting and peer validation that research suggests drives long-term habit formation.

BeBetter is a community accountability platform that closes this gap. Users join goal-centered communities, declare measurable weekly goals, and submit proof of progress through uploaded images or files. Community members validate each other's submissions through a structured approval system. Verified submissions update streaks, creating a motivating feedback loop grounded in peer accountability rather than self-reporting.

# **2\. Functional Requirements**

The following requirements define the guaranteed baseline system. Each requirement is independent and testable.

## **User Accounts**

1\. **\[R1\]** A user can create an account with a unique username, email address, and password.

2\. **\[R2\]** A user can log in and receive a JWT used to authenticate subsequent requests.

3\. **\[R3\]** A user can view their own profile (username).

## **Communities**

4\. **\[R4\]** A user can create a community with a name, description, and weekly goal template.

5\. **\[R5\]** A user can join or leave any public community.

## **Goal Setting & Proof Submission**

6\. **\[R6\]** A community member can define a personal weekly goal aligned with the community's goal template.

7\. **\[R7\]** A community member can upload a proof submission (image or file, max 20 MB) once per week.

8\. **\[R8\]** The system stores proof metadata (uploader, timestamp, community, week) in the database and the file in S3.

## **Peer Validation**

9\. **\[R9\]** Any community member can approve or reject a peer's proof submission.

10\. **\[R10\]** A submission is marked 'validated' when it receives at least 2 approvals.

11\. **\[R11\]** A user cannot validate their own submission.

## **Streaks**

12\. **\[R12\]** The system increments a user's streak counter when their weekly submission is validated.

13\. **\[R13\]** A missed or unvalidated week resets the streak counter to zero.

## **Comments**

14\. **\[R14\]** Community members can post text comments on a peer's proof submission.

# **3\. Architecture Overview**

The system is a single Node.js (TypeScript) monolith serving a React SPA. All HTTP requests hit one Express app, which handles JWT validation, routing, and business logic in-process via internal modules. No inter-service network calls.

MongoDB is the single primary datastore for all modules. Proof files are stored in AWS S3 via server-side presigned URLs to avoid routing large file uploads through the application server.

# **4\. Component Architecture**

The monolith is organized into internal modules under `src/modules/`. All modules share the same Express app, Mongoose connection, and JWT middleware.

## **4.1 Auth Module**

| Language          | Node.js (TypeScript)                                                                                                                      |
| :---------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express, Mongoose, bcrypt, jsonwebtoken, Zod                                                                                              |
| **Functionality** | Account registration, login, password hashing, single long-lived JWT issuance, profile read (username).                                   |
| **Testing**       | Jest: unit tests for password hashing, JWT generation/verification. Integration tests for signup and login against a test MongoDB. ≥ 90%. |
| **Justification** | Core identity. Highest coverage priority after Validation.                                                                                |

## **4.2 Community Module**

| Language          | Node.js (TypeScript)                                                                                         |
| :---------------- | :----------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express, Mongoose                                                                                            |
| **Functionality** | Community creation, discovery, membership join/leave, weekly goal template definition.                       |
| **Testing**       | Jest: unit tests for membership state transitions. Integration tests for create/join/leave workflows. ≥ 80%. |
| **Justification** | Membership gates all submission and validation actions.                                                      |

## **4.3 Validation & Proof Module**

| Language          | Node.js (TypeScript)                                                                                                                                                                     |
| :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express, Mongoose, AWS SDK v3, multer                                                                                                                                                    |
| **Functionality** | Accepts proof submissions via S3 presigned URLs; stores metadata in MongoDB. Peer approve/reject workflow. Marks submission validated at 2 approvals. Updates streak counter on success. |
| **Testing**       | Jest: unit tests for streak increment/reset, duplicate vote prevention, self-vote rejection. Integration tests for submit → validate → streak update. ≥ 90%.                             |
| **Justification** | Core accountability engine. Highest test coverage priority.                                                                                                                              |

## **4.4 Comments Module**

| Language          | Node.js (TypeScript)                                                                                                                            |
| :---------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express, Mongoose                                                                                                                               |
| **Functionality** | Text comments scoped to a submission ID. Community membership required. No real-time push; clients refresh on submission view.                  |
| **Testing**       | Jest: unit tests for membership gating and ordering. Integration tests for post/list. ≥ 75%.                                                    |
| **Justification** | Replaces real-time chat for the MVP. Removes WebSocket and Redis complexity while preserving social interaction tied to accountability actions. |

# **5\. Continuous Integration & Testing Strategy**

## **Testing Libraries**

The monolith uses Jest as the primary testing framework with Supertest for HTTP endpoint integration tests. The React frontend uses React Testing Library with Jest.

## **Style Guide & Linting**

All TypeScript and JavaScript code follows the Google JavaScript Style Guide, enforced via ESLint (eslint-config-google) and Prettier. Lint checks run as a mandatory CI step on every pull request.

## **Test Coverage**

Test coverage is computed using Jest's built-in coverage reporter (--coverage flag), which generates Istanbul-format HTML and LCOV reports. Coverage thresholds are enforced in jest.config.ts: overall project ≥ 80%, Auth module ≥ 90%, Validation module ≥ 90%. The CI pipeline fails if any threshold is not met.

## **Pull Request Workflow**

All work is developed on feature branches named feature/\<module\>/\<short-description\>. Pull requests are opened when a feature is ready for review, not before. Each PR must pass all CI checks (tests \+ lint \+ coverage thresholds) before review is requested. At least one team member who did not author the PR must approve it before merging. Direct commits to the main branch are disabled via branch protection rules. The CI pipeline runs automatically on every push to a PR branch and on every merge to main.

# **6\. Development Schedule**

| Week | Tasks                                                                                                                              | Milestone                                                 |
| :--- | :--------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| 1    | Initialize all service repositories with CI/CD pipeline; define and document API contracts between all services.                   | CI pipeline green; API contracts merged                   |
| 2    | Design UI/UX wireframes in Figma; finalize MongoDB schemas and data models for all services.                                       | Wireframes approved; schemas documented                   |
| 3    | Implement Auth Service (signup, login, JWT middleware, refresh tokens); deploy user profile CRUD endpoints.                        | Auth Service passing all integration tests                |
| 4    | Implement Community Service (create, join, leave, roles, goal definitions); begin Auth ↔ Community integration testing.            | Community Service deployed; integration tests passing     |
| 5    | Build proof submission pipeline (S3 presigned URLs, metadata storage); implement peer validation workflow and streak calculation.  | End-to-end proof submission and validation working        |
| 6    | Implement real-time chat via Socket.io \+ Redis pub/sub; integrate inactivity reminder polling from Validation Service.            | Chat live with reminders triggering correctly             |
| 7    | Implement Rewards Service (cosmetic unlocks); conduct mid-stage full-system integration testing across all services.               | Rewards issuing correctly; integration test suite passing |
| 8    | Full system testing and bug fixing; harden security (rate limiting, input validation, CORS, auth edge cases).                      | No critical bugs; security review complete                |
| 9    | Performance optimization (DB indexing, query tuning, WebSocket load testing); UI/UX polish and usability refinements.              | Load tests passing; UI feedback incorporated              |
| 10   | Production deployment; finalize documentation (README, API docs, user guide); conduct user acceptance testing and feedback review. | System deployed; documentation complete                   |

# **7\. Risks & Mitigation**

| Risk                                                                              | Steps if Encountered                                                                                                         | Schedule Impact                                                                    | Mitigation Plan                                                                                                                                                   |
| :-------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Module coupling inside the monolith causes regression in unrelated features       | Add contract tests at module boundaries; isolate the failing module and debug function signatures rather than network calls. | Minor. Monolith avoids the service-contract cost entirely.                         | Define module interfaces in Week 1\. Enforce imports only through module `index.ts` entry points so internal refactors don't leak across boundaries.              |
| AWS S3 integration for proof file uploads introduces latency or credential issues | Switch to local disk storage with a mock S3 interface during development; re-integrate real S3 in staging before deployment. | Minimal if caught early; could delay proof submission feature by up to three days. | Use S3 presigned URLs to offload upload traffic from the server. Test S3 connectivity early during schema and infrastructure setup, well before the feature.      |
| Scope creep (real-time chat, rewards, ML) returns mid-project                     | Reject the pull request. Park the feature behind a `FUTURE.md` note.                                                         | None if enforced.                                                                  | MVP is explicitly bounded: comments replace chat, streak counter replaces rewards, no ML. Any addition requires team vote and must not touch the Validation path. |

# **8\. Team Organization & Work Distribution**

The team consists of four members divided into a frontend-focused pair and a backend-focused pair, reflecting each member's prior experience and stated preferences.

## **Work Division**

• Backend Member 1: Auth module, JWT middleware, CI/CD pipeline ownership.

• Backend Member 2: Community module, Validation module, S3 integration, Comments module.

• Frontend Member 1: React application architecture, routing, auth and community/goal UI.

• Frontend Member 2: Proof submission UI, validation workflow UI, comments UI, streak display.

• Shared responsibility: Integration testing across modules and final deployment.
