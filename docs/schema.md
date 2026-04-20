# BeBetter — MongoDB Schema (v2)

Proposed database schema for the monolith. MongoDB collections, with field types, indexes, and relationships. Designed to satisfy R1–R14.

## `users` (Auth module)
```js
{
  _id: ObjectId,
  username: String,        // unique, 3–30 chars
  email: String,           // unique, lowercased
  passwordHash: String,    // bcrypt
  createdAt: Date,
  updatedAt: Date,
  lastLoginAt: Date
}
```
**Indexes:** `{ username: 1 } unique`, `{ email: 1 } unique`

---

## `communities` (Community module)
```js
{
  _id: ObjectId,
  name: String,                 // unique
  description: String,
  ownerId: ObjectId,            // -> users
  goalTemplate: {
    title: String,
    description: String,
    cadence: String             // "weekly"
  },
  visibility: String,           // "public" | "private"
  createdAt: Date,
  updatedAt: Date
}
```
**Indexes:** `{ name: 1 } unique`, `{ ownerId: 1 }`

---

## `memberships` (Community module)
Join table for users ↔ communities (R5).
```js
{
  _id: ObjectId,
  userId: ObjectId,             // -> users
  communityId: ObjectId,        // -> communities
  joinedAt: Date
}
```
**Indexes:** `{ userId: 1, communityId: 1 } unique`, `{ communityId: 1 }`

---

## `goals` (Validation module)
A user's personal weekly goal within a community (R6).
```js
{
  _id: ObjectId,
  userId: ObjectId,
  communityId: ObjectId,
  title: String,
  description: String,
  weekStart: Date,              // ISO week start (Mon 00:00 UTC)
  createdAt: Date
}
```
**Indexes:** `{ userId: 1, communityId: 1, weekStart: 1 } unique`

---

## `submissions` (Validation module)
Proof submissions; metadata only — file lives in S3 (R7, R8).
```js
{
  _id: ObjectId,
  userId: ObjectId,
  communityId: ObjectId,
  goalId: ObjectId,
  weekStart: Date,
  s3Key: String,                // e.g. "proofs/<userId>/<uuid>.jpg"
  fileType: String,             // mime
  fileSize: Number,             // bytes, <= 20MB
  submittedAt: Date,
  status: String,               // "pending" | "validated"
  approvalsCount: Number
}
```
**Indexes:** `{ userId: 1, communityId: 1, weekStart: 1 } unique`, `{ communityId: 1, status: 1 }`

---

## `votes` (Validation module)
Peer approve/reject votes (R9, R10, R11).
```js
{
  _id: ObjectId,
  submissionId: ObjectId,
  voterId: ObjectId,            // != submission.userId (enforced in app)
  vote: String,                 // "approve" | "reject"
  createdAt: Date
}
```
**Indexes:** `{ submissionId: 1, voterId: 1 } unique`

---

## `streaks` (Validation module)
One doc per (user, community) pair (R12, R13).
```js
{
  _id: ObjectId,
  userId: ObjectId,
  communityId: ObjectId,
  currentStreak: Number,
  lastValidatedWeek: Date,
  updatedAt: Date
}
```
**Indexes:** `{ userId: 1, communityId: 1 } unique`

---

## `comments` (Comments module)
Text comments on a submission (R14).
```js
{
  _id: ObjectId,
  submissionId: ObjectId,       // -> submissions
  authorId: ObjectId,           // -> users
  body: String,
  createdAt: Date
}
```
**Indexes:** `{ submissionId: 1, createdAt: 1 }`, `{ authorId: 1 }`

---

## Notes for reviewers
- Single Mongoose connection; modules read each other's collections directly via internal function calls, not HTTP.
- `weekStart` is normalized to Monday 00:00 UTC so weekly uniqueness constraints work cleanly.
- `submissions.status` flips to `validated` when `approvalsCount` reaches 2 (R10). No deadline worker; unvalidated weeks simply reset the streak (R13) when the next `weekStart` rolls over.
- Self-vote prevention (R11) is enforced in app code before insert; the unique index on votes prevents double-voting.
- Comments require community membership, enforced in app code before insert.
