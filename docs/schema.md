# BeBetter — MongoDB Schema (v1)

Proposed database schema covering all services. MongoDB collections, with field types, indexes, and relationships. Designed to satisfy R1–R17.

## `users` (Auth Service)
```js
{
  _id: ObjectId,
  username: String,        // unique, 3–30 chars
  email: String,           // unique, lowercased
  passwordHash: String,    // bcrypt
  displayName: String,
  bio: String,
  avatarUrl: String,
  createdAt: Date,
  updatedAt: Date,
  lastLoginAt: Date
}
```
**Indexes:** `{ username: 1 } unique`, `{ email: 1 } unique`

---

## `communities` (Community Service)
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

## `memberships` (Community Service)
Join table for users ↔ communities; also stores roles (R6).
```js
{
  _id: ObjectId,
  userId: ObjectId,             // -> users
  communityId: ObjectId,        // -> communities
  role: String,                 // "owner" | "moderator" | "member"
  joinedAt: Date
}
```
**Indexes:** `{ userId: 1, communityId: 1 } unique`, `{ communityId: 1, role: 1 }`

---

## `goals` (Validation Service)
A user's personal weekly goal within a community (R7).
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

## `submissions` (Validation Service)
Proof submissions; metadata only — file lives in S3 (R8, R9).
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
  validationDeadline: Date,     // submittedAt + 48h
  status: String,               // "pending" | "validated" | "rejected" | "expired"
  approvalsCount: Number,
  rejectionsCount: Number
}
```
**Indexes:** `{ userId: 1, communityId: 1, weekStart: 1 } unique`, `{ communityId: 1, status: 1 }`, `{ validationDeadline: 1 }`

---

## `votes` (Validation Service)
Peer approve/reject votes (R10, R11, R12).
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

## `streaks` (Validation Service)
One doc per (user, community) pair (R13, R14).
```js
{
  _id: ObjectId,
  userId: ObjectId,
  communityId: ObjectId,
  currentStreak: Number,
  longestStreak: Number,
  lastValidatedWeek: Date,
  status: String,               // "active" | "paused"
  updatedAt: Date
}
```
**Indexes:** `{ userId: 1, communityId: 1 } unique`

---

## `rewards` (Rewards Service)
Cosmetic unlocks at milestones 4/8/12 (R15).
```js
{
  _id: ObjectId,
  userId: ObjectId,
  communityId: ObjectId,
  type: String,                 // "badge" | "frame" | "title"
  milestone: Number,            // 4, 8, 12
  unlockedAt: Date,
  sourceEventId: ObjectId       // for idempotency
}
```
**Indexes:** `{ userId: 1, communityId: 1, milestone: 1 } unique`

---

## `messages` (Chat Service)
Community chat + DMs (R16).
```js
{
  _id: ObjectId,
  communityId: ObjectId | null, // null for DMs
  senderId: ObjectId,
  recipientId: ObjectId | null, // for DMs
  body: String,
  kind: String,                 // "user" | "system_reminder"
  createdAt: Date
}
```
**Indexes:** `{ communityId: 1, createdAt: -1 }`, `{ recipientId: 1, createdAt: -1 }`

---

## `notifications` (Chat Service)
Inactivity reminders (R17) and other in-app notifications.
```js
{
  _id: ObjectId,
  userId: ObjectId,
  type: String,                 // "submission_reminder" | "vote_request" | ...
  payload: Object,
  read: Boolean,
  createdAt: Date
}
```
**Indexes:** `{ userId: 1, read: 1, createdAt: -1 }`

---

## Notes for reviewers
- Each service owns its collections; cross-service reads go through service APIs, not direct DB access.
- `weekStart` is normalized to Monday 00:00 UTC so weekly uniqueness constraints work cleanly.
- `submissions.status` is updated by a worker when `validationDeadline` passes or vote thresholds are met (R11).
- Self-vote prevention (R12) is enforced in the Validation Service before insert; the unique index on votes prevents double-voting.
- Reward idempotency is enforced via `sourceEventId` + the unique milestone index.
