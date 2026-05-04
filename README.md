**Be Better Project README**

### Summary of Presentation Introduction

**Be Better** addresses the problem of users abandoning their goals early due to lack of motivation and accountability in unstructured online communities.

BeBetter is designed to help users build healthy habits by allowing them to join goal-centered and likeminded communities. The key features include:

- Users declare weekly goals within a community.
- A structured peer evaluation system requires two peer approvals to validate submissions, solving the bias of self-reported progress and enhancing accountability.
- Users can comment on each other’s accomplishments, creating a feedback loop to keep them engaged.

### Technical Architecture

The architecture is a single-process system composed of a frontend, a backend API, a database, and local storage.

**Overview**
The single FastAPI application handles all routing, JWT validation, and business logic in-process, eliminating inter-service network calls.

| Component       | Technologies Used                                         | Notes                                                                      |
| :-------------- | :-------------------------------------------------------- | :------------------------------------------------------------------------- |
| **Frontend**    | React 19, TypeScript, Vite, Tailwind CSS, React Router v7 | Renders all user-facing screens and holds the JWT in `localStorage`.       |
| **Backend API** | FastAPI, SQLModel, Passlib, python-jose (JWT)             | Handles core logic, routing, authentication, and business logic.           |
| **Database**    | SQLite (6 tables), SQLModel ORM                           | Used for managing persistent data (users, submissions, communities, etc.). |
| **Storage**     | Local disk (`/uploads`, 20 MB cap)                        | Stores uploaded proof files                                                |

**Key Modules**

- **Auth:** Handles registration, login, and password hashing. It issues short-lived JWTs and provides a `get_current_user` FastAPI dependency to secure protected routes.
- **Communities:** Allows users to create, discover, join, and leave communities. Membership gating ensures only members can perform actions like uploading proof or voting.
- **Submissions, Votes, Comments:** Accepts proof uploads (max 20 MB). Submissions become validated when `approvals_count` reaches two, achieved through peer voting. A separate router allows members to discuss submissions.

### Reproducible Installation Instructions

This project requires a Python environment for the backend and a Node.js environment for the frontend.

**Prerequisites:**

- Python (via uv)
- Node.js/npm/Vite

**Technologies Used:**
The setup involves installing dependencies for the following:

- **Frontend:** React 19, TypeScript, Vite, React Router v7, Tailwind CSS.
- **Backend:** FastAPI, SQLModel, Passlib, python-jose (JWT).

(Dependencies are automatically managed by uv and Node)

**Start Backend:**

```
cd backend
uv sync
uv run fastapi run
```

**Start Frontend:**

```
cd web
npm i
npm run dev
```

### Group Members and Their Roles

| Group Member     | Primary Roles and Work Done                                                                                                                                                                       |
| :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Milind Kumar** | Built the authentication system (login, signup, JWT), implemented secure backend routes with FastAPI, managed user data using SQLite and SQLModel, and integrated frontend with token-based auth. |
| **Eric Zhang**   | Frontend development, including proof of submission/comment workflow, React architecture and routing, and UI/UX design.                                                                           |
| **Kevin Yang**   | Implemented the Submissions, Votes, and Comments features, including handling proof uploads, the 2-approval validation logic, and the separate comments router.                                   |
| **Daniel Wang**  | Developed the Communities module, which manages community creation, discovery, membership, and action gating.                                                                                     |
