# Learning NATS with nats-demo

This project is designed to help you understand core NATS concepts through working code.

## 1. Pub/Sub with Load Balancing (Queue Groups)
**File:** `src/modules/nats/iterator.service.ts`

Traditional Pub/Sub sends messages to *all* subscribers. NATS "Queue Groups" allow you to load-balance messages across multiple workers.

### Try it:
Run the following command:
```bash
npm run nats:publish
```

**What happens:**
- Two subscribers are started on the same subject (`numbers`) and the same queue group (`numbers-queue`).
- 10 messages are published.
- NATS distributes the messages between Subscriber 1 and Subscriber 2.

---

## 2. Request-Reply (Service Pattern)
**File:** `src/modules/nats/req-reply.service.ts`

NATS makes RPC (Remote Procedure Call) easy. A requester sends a message and waits for a response.

> [!NOTE]
> For a deep dive into the code flow and how request/response works under the hood, see the [NATS Request-Reply Explanation](file:///Users/sudip/.gemini/antigravity/brain/2af74bcf-c0e1-4684-a2e8-54807abbb198/nats_request_response_explanation.md) artifact.

### Try it:
Run the following command:
```bash
npm run nats:request
```

**What happens:**
- Three requests are sent.
- `greet.anu` and `greet.sammy` have responders and return successes.
- `greet.bob` has **no responder**, demonstrating how NATS handles missing services (Error 503).

---

## 3. Authorization (Security Concepts)
**File:** `src/modules/nats/auth-demo.service.ts`

A conceptual guide on how NATS uses subjects to secure your system.

### Try it:
Run the following command:
```bash
npm run nats:auth
```

**Key Takeaway:**
Authorization in NATS is based on "What subects can I publish to?" and "What subjects can I subscribe to?".

---

## Running via HTTP
If you prefer testing with a browser or `curl`, start the full NestJS server:
```bash
npm run start:dev
```
Then visit:
- http://localhost:3000/nats/publish
- http://localhost:3000/nats/request
- http://localhost:3000/nats/auth
