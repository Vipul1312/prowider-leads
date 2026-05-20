Prowider Mini Lead Distribution System :-

A simplified lead-generation platform built with Next.js + MongoDB.

Setup

1. git clone <repo>
2. cd prowider-leads && npm install
3. Create .env.local:

4. npm run dev
5. Visit `http://localhost:3000/api/seed` once to insert seed data.

Routes :-
/request-service — customer enquiry form
/dashboard — live provider dashboard
/test-tools — testing panel (webhook + bulk leads)

Allocation Algorithm :-
For every lead, exactly 3 providers are assigned:

1. Mandatory providers are claimed first (S1→P1, S2→P5, S3→P1+P4).
2. Remaining slots are filled from a pool using round-robin :-
Each service has a RoundRobinState doc with a pointer.
We atomically $inc the pointer by the slots needed.
The new lead picks providers starting at the old pointer value.
3. Quota enforcement : each claim uses an atomic
findOneAndUpdate with $expr: { $lt: ["$leadsReceived", "$monthlyQuota"] }.
If the provider is full, MongoDB returns null and we skip to the next.

Concurrency Handling :-
All quota increments are atomic at the DB level — no race conditions.
The round-robin pointer is also incremented atomically, guaranteeing
two simultaneous leads pick different starting positions.
Duplicate phone+service is enforced via a unique index on Lead.
Duplicate assignments are prevented via a unique compound index
on (leadId, providerCode).

Webhook Idempotency :-
The /api/webhook/reset-quota route accepts an eventId. We try to
create() a WebhookLog document with that eventId. The eventId
field has a unique index, so a duplicate call throws error code 11000,
which we catch and return as { duplicate: true } without doing anything.

Real-Time Updates :-
Server-Sent Events (/api/events). When a lead is created, the API emits
an update event on an in-memory EventEmitter. All connected dashboards
receive the event and re-fetch the dashboard data. A 10-second polling
fallback also runs in case the SSE connection drops.
