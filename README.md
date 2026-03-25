# **CS222 Project**

# **1\. Pitch**

Self-improvement is hard to sustain alone. Most people who set personal goals — exercising regularly, studying consistently, building new skills — abandon them within weeks. Existing habit trackers focus on individual progress but lack social accountability, while informal online communities are unstructured and inconsistent. Neither provides the combination of structured goal-setting and peer validation that research suggests drives long-term habit formation.

BeBetter is a community accountability platform that closes this gap. Users join goal-centered communities, declare measurable weekly goals, and submit proof of progress through uploaded images or files. Community members validate each other's submissions through a structured approval system within a defined time window. Verified submissions update streaks and unlock cosmetic rewards, creating a motivating feedback loop grounded in peer accountability rather than self-reporting.

# **2\. Functional Requirements**

The following requirements define the guaranteed baseline system. Each requirement is independent and testable.

## **User Accounts**

1\. **\[R1\]** A user can create an account with a unique username, email address, and password.

2\. **\[R2\]** A user can log in and receive a JWT used to authenticate subsequent requests.

3\. **\[R3\]** A user can view and edit their own profile (display name, bio, avatar).

## **Communities**

4\. **\[R4\]** A user can create a community with a name, description, and weekly goal template.

5\. **\[R5\]** A user can join or leave any public community.

6\. **\[R6\]** A community owner can assign moderator roles to members.

## **Goal Setting & Proof Submission**

7\. **\[R7\]** A community member can define a personal weekly goal aligned with the community's goal template.

8\. **\[R8\]** A community member can upload a proof submission (image or file, max 20 MB) once per week.

9\. **\[R9\]** The system stores proof metadata (uploader, timestamp, community, week) in the database and the file in S3.

## **Peer Validation**

10\. **\[R10\]** Any community member can approve or reject a peer's proof submission within a 48-hour validation window.

11\. **\[R11\]** A submission is marked 'validated' when it receives at least 3 approvals with no majority rejections.

12\. **\[R12\]** A user cannot validate their own submission.

## **Streaks & Rewards**

13\. **\[R13\]** The system increments a user's streak counter when their weekly submission is validated before the deadline.

14\. **\[R14\]** A missed or unvalidated week pauses streak progression without resetting it to zero.

15\. **\[R15\]** The system unlocks a cosmetic reward (badge, profile frame) at streak milestones of 4, 8, and 12 weeks.

## **Chat & Notifications**

16\. **\[R16\]** Community members can send and receive real-time messages in a community chat room.

17\. **\[R17\]** The system sends an in-app reminder message to members who have not submitted proof within 24 hours of the weekly deadline.

# **3\. Architecture Overview**

The system follows a microservices architecture coordinated through a central API Gateway. All client requests pass through the gateway, which validates JWTs and routes requests to the appropriate downstream service. Services communicate via RESTful HTTP APIs; real-time communication uses WebSockets managed by the Chat Service.

MongoDB serves as the primary datastore for all services due to its flexibility with user-generated content and document-oriented data. Proof files are stored in AWS S3 via server-side presigned URLs to avoid routing large file uploads through the application server. Redis provides pub/sub messaging for the Chat Service to support horizontal scaling.

## **Component Interaction Diagram**

**\[ Client (React SPA) \]**

       	|  HTTPS / WebSocket

       	v

**\[ API Gateway (JWT validation, rate limiting, routing) \]**

     |     	|     	|      	|     	|

\[Auth\] \[Community\] \[Validation\] \[Chat\] \[Rewards\]

| | | | |

     	\[ MongoDB \]  	\[ Redis \]  	\[ AWS S3 \]

                	\[ ML Service (optional, Python) \]

Service dependency summary: The Validation Service queries the Community Service to verify membership before accepting submissions, and emits completion events to the Rewards Service. The Chat Service polls the Validation Service to trigger inactivity reminders. The ML Service operates as a read-only analytics layer and does not affect any core service behavior.

# **4\. Component Architecture**

## **6.1 API Gateway**

| Language          | Node.js (TypeScript)                                                                                                                                                 |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express.js, jsonwebtoken, rate-limiter-flexible, http-proxy-middleware                                                                                               |
| **Functionality** | JWT validation, request routing to downstream services, rate limiting, input sanitization, and forwarding authenticated user IDs in request headers.                 |
| **Testing**       | Jest \+ Supertest: unit tests for middleware (JWT validation, rate limiting), integration tests for routing and rejected/accepted requests. Target ≥ 85% coverage.   |
| **Interactions**  | Receives all inbound client requests; forwards validated requests to Auth, Community, Validation, Chat, and Rewards services. Does not call the ML service directly. |
| **Justification** | A centralized gateway eliminates duplicated auth logic across services and provides a single enforcement point for rate limiting and input validation.               |

## **6.2 Authentication & User Management Service**

| Language          | Node.js (TypeScript)                                                                                                                                                                                                   |
| :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express, Mongoose (MongoDB ODM), bcrypt, jsonwebtoken, Zod (schema validation)                                                                                                                                         |
| **Functionality** | Account registration and login, password hashing, JWT issuance and refresh, user profile CRUD, and friend/follow system management.                                                                                    |
| **Testing**       | Jest: unit tests for password hashing, JWT generation/verification, and profile update logic. Integration tests for full signup and login flows against a test MongoDB instance. Target ≥ 90% coverage for auth logic. |
| **Interactions**  | Issues JWTs consumed by the API Gateway for all subsequent requests. Supplies user identity and profile data to the Community, Validation, Chat, and Rewards services on demand.                                       |
| **Justification** | Isolating auth into its own service allows independent scaling and keeps credential logic out of other services.                                                                                                       |

## **6.3 Community & Group Management Service**

| Language          | Node.js (TypeScript)                                                                                                                                                   |
| :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express, Mongoose                                                                                                                                                      |
| **Functionality** | Community creation and discovery, membership join/leave, role assignment (owner, moderator, member), and weekly goal definition per community.                         |
| **Testing**       | Jest: unit tests for membership state transitions and role enforcement. Integration tests for full group creation and join/leave workflows. Target ≥ 80% coverage.     |
| **Interactions**  | Provides membership context and goal definitions to the Validation Service (to authorize proof submissions) and the Chat Service (to scope chat rooms to communities). |
| **Justification** | Separating community management allows goal schemas to evolve independently of the validation and reward logic.                                                        |

## **6.4 Validation & Proof Tracking Service**

| Language          | Node.js (TypeScript)                                                                                                                                                                                                                                                 |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express, Mongoose, AWS SDK v3 (S3 presigned URLs for file uploads), multer                                                                                                                                                                                           |
| **Functionality** | Accepts proof submissions (images, files) via S3 presigned upload URLs; stores metadata in MongoDB. Implements peer validation workflow with time-window enforcement. Calculates and updates streaks; determines weekly goal completion status.                      |
| **Testing**       | Jest: unit tests for streak calculation, time-window boundary conditions, duplicate vote prevention, and late submission handling. Integration tests for the full submit → validate → streak update pipeline. Target ≥ 90% coverage (central accountability engine). |
| **Interactions**  | Queries Community Service to verify membership before accepting submissions. Emits completion events to the Rewards Service. Exposes inactivity data polled by the Chat Service for reminder triggers.                                                               |
| **Justification** | This is the core accountability engine directly tied to the project hypothesis. Highest test coverage priority.                                                                                                                                                      |

## **6.5 Chat & Social Interaction Service**

| Language          | Node.js (TypeScript)                                                                                                                                                                                       |
| :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Socket.io, Redis (ioredis for pub/sub), Express                                                                                                                                                            |
| **Functionality** | Real-time group chat scoped to communities, direct messaging between members, and automated inactivity reminders triggered by polling the Validation Service.                                              |
| **Testing**       | Jest \+ Socket.io test client: unit tests for message routing and reminder scheduling. Load tests simulating 100+ concurrent WebSocket connections to validate Redis pub/sub scalability.                  |
| **Interactions**  | Uses Redis pub/sub to fan out messages across multiple server instances. Polls the Validation Service to identify users who have not submitted proof near the weekly deadline and sends reminder messages. |
| **Justification** | Redis pub/sub is necessary for horizontal scalability; Socket.io alone cannot fan out messages across multiple Node processes.                                                                             |

## **6.6 Rewards Service**

| Language          | Node.js (TypeScript)                                                                                                                                      |
| :---------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | Express, Mongoose                                                                                                                                         |
| **Functionality** | Tracks user streak milestones and issues cosmetic rewards (badges, profile frames, titles) upon receiving completion signals from the Validation Service. |
| **Testing**       | Jest: unit tests for reward unlock threshold logic and idempotency (duplicate signals should not double-award). Target ≥ 80% coverage.                    |
| **Interactions**  | Receives completion events from the Validation Service. Exposes a read API consumed by the frontend to display earned rewards on user profiles.           |
| **Justification** | Decoupling rewards from validation keeps streak logic clean and allows reward rules to change without touching the core accountability pipeline.          |

## **6.7 ML Insights & Analytics Service (Stretch Feature)**

| Language          | Python 3.11                                                                                                                                                                                                           |
| :---------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Libraries**     | FastAPI, Pandas, Scikit-learn, Pydantic                                                                                                                                                                               |
| **Functionality** | Generates behavioral insights from opt-in user submission history (e.g., peak engagement times, goal completion predictions). Operates as a read-only analytics layer with no write access to core service databases. |
| **Testing**       | pytest: unit tests for data pipeline transformations and model predictions. API integration tests via FastAPI TestClient. Target ≥ 75% coverage.                                                                      |
| **Interactions**  | Reads anonymized data exported from MongoDB by the Validation Service. Does not affect core validation, streaks, or reward logic.                                                                                     |
| **Justification** | Python is chosen for its mature ML ecosystem (Scikit-learn, Pandas). Keeping this service optional ensures scope creep does not jeopardize core deliverables.                                                         |

# **5\. Continuous Integration & Testing Strategy**

## **Testing Libraries**

All Node.js / TypeScript services use Jest as the primary testing framework with Supertest for HTTP endpoint integration tests. The React frontend uses React Testing Library with Jest. The optional Python ML service uses pytest with FastAPI's built-in TestClient.

## **Style Guide & Linting**

All TypeScript and JavaScript code follows the Google JavaScript Style Guide, enforced via ESLint (eslint-config-google) and Prettier. Python code follows PEP 8, enforced via Ruff. Lint checks run as a mandatory CI step on every pull request.

## **Test Coverage**

Test coverage is computed using Jest's built-in coverage reporter (--coverage flag), which generates Istanbul-format HTML and LCOV reports. Coverage thresholds are enforced in jest.config.ts: overall project ≥ 80%, Auth Service ≥ 90%, Validation Service ≥ 90%. The CI pipeline fails if any threshold is not met. Python coverage is computed using pytest-cov with a threshold of 75% for the ML service.

## **Pull Request Workflow**

All work is developed on feature branches named feature/\<service\>/\<short-description\>. Pull requests are opened when a feature is ready for review, not before. Each PR must pass all CI checks (tests \+ lint \+ coverage thresholds) before review is requested. At least one team member who did not author the PR must approve it before merging. Direct commits to the main branch are disabled via branch protection rules. The CI pipeline runs automatically on every push to a PR branch and on every merge to main.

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

| Risk                                                                              | Steps if Encountered                                                                                                                      | Schedule Impact                                                                                   | Mitigation Plan                                                                                                                                                                       |
| :-------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Microservice integration complexity causes cascading failures during development  | Mock non-critical services using Jest mocks or WireMock stubs; isolate the failing integration and debug service contracts independently. | Could delay integration milestones in Weeks 6–8 by up to one week per service pair.               | Establish and freeze API contracts in Week 1\. Begin cross-service integration tests in Week 4, two weeks before the chat and rewards integrations, to surface issues early.          |
| Real-time chat system (WebSocket \+ Redis) fails under concurrent load            | Reduce message polling frequency; simplify fan-out logic; temporarily fall back to long-polling if WebSocket instability persists.        | May delay chat feature completion by approximately one week, pushing final testing into Week 10\. | Use established libraries (Socket.io, ioredis) with known production track records. Conduct load testing with 100+ simulated concurrent connections during Week 6 before integration. |
| AWS S3 integration for proof file uploads introduces latency or credential issues | Switch to local disk storage with a mock S3 interface during development; re-integrate real S3 in staging before final deployment.        | Minimal if caught early; could delay proof submission feature by up to three days in Week 5\.     | Use S3 presigned URLs to offload upload traffic from the server. Test S3 connectivity in Week 2 during schema and infrastructure setup, well before the feature is built.             |
| Scope creep from the ML Insights service delays core feature delivery             | Immediately freeze ML development and redirect effort to the core accountability loop.                                                    | None if treated as a stretch feature. Could impact Week 9–10 if ML work was started prematurely.  | ML service is explicitly designated as optional in the architecture. Core features must reach 100% completion before any ML work begins.                                              |

# **8\. Team Organization & Work Distribution**

The team consists of four members divided into a frontend-focused pair and a backend-focused pair, reflecting each member's prior experience and stated preferences.

## **Work Division**

• Backend Member 1: API Gateway, Auth Service, and CI/CD pipeline ownership.

• Backend Member 2: Community Service, Validation Service, and S3 integration.

• Frontend Member 1: React application architecture, routing, and community/goal UI.

• Frontend Member 2: Proof submission UI, validation workflow UI, chat interface, and rewards display.

• Shared responsibility: Integration testing between services and final deployment.
