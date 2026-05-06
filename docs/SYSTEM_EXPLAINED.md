# TrustGuard AI: A Plain-English and Technical Guide

## Chapter 1: What TrustGuard AI Is

TrustGuard AI is a fraud-risk decisioning platform for fintechs. Its job is to help a bank, wallet, lender, or payments company answer a simple but high-stakes question:

> Should this transaction be approved, challenged, or blocked?

Most fintech systems already know what is happening inside their own app. They know the user account, transaction amount, device session, and recent activity. But some fraud signals live outside the app. For example:

- Was the customer's SIM recently swapped?
- Does the mobile network identity match the customer identity?
- Is the phone located near the transaction location?
- Is the transaction suspiciously large or unusual for the action being taken?

TrustGuard AI connects these app-side and network-side signals, scores the risk, explains the decision, and returns a clear result:

- `approve`: the transaction looks safe.
- `step_up`: the transaction needs extra verification.
- `block`: the transaction should not proceed.

For the current prototype, the main network provider integration is Nokia Network as Code using the free simulator. The frontend is React + Vite. The backend is FastAPI. The explanation layer uses Ollama through LangChain when available, with a deterministic fallback when Ollama is not running.

## Chapter 2: The Problem It Solves

Fraud often happens in the gap between the financial app and the mobile network.

A fintech may see a normal-looking withdrawal request, but the telecom network may know that the SIM was swapped recently. A wallet may see the correct password or OTP, but the phone may no longer be in the expected location. A lender may receive plausible customer details, but the network KYC match may not agree.

Traditional fraud systems can miss these signals because they rely mostly on internal account data. TrustGuard AI adds telecom intelligence to the decision.

In non-technical terms:

> TrustGuard asks the mobile network, "Does this phone still look like it belongs to this customer, in this place, at this moment?"

In technical terms:

> TrustGuard receives a risk request, calls Nokia Network as Code simulator APIs, converts the API evidence into normalized risk signals, scores those signals, records the decision, and returns a structured response to the frontend or external caller.

## Chapter 3: The Main User Journeys

### 1. Transaction Simulator

The simulator is the main demo screen. It lets a user choose a transaction type, enter Nokia NaC simulator credentials, provide customer and location data, and run a trust check.

The simulator calls:

```text
POST /api/risk/nac-simulate
```

The backend then calls:

- Nokia NaC SIM Swap
- Nokia NaC KYC Match
- Nokia NaC Location Verification

The result is shown as a risk score, decision badge, explanation, risk factors, and API orchestration trace.

### 2. API Playground

The API Playground is designed to show how a fintech would call TrustGuard from its own backend.

Unlike a toy frontend simulator, the playground now calls the backend directly and does not fabricate fallback results. If the backend or Nokia integration fails, the error remains visible. This is important because API customers need to trust the behavior.

It shows a copyable `curl` request and the backend response.

### 3. Overview Dashboard

The overview dashboard gives a product-level view of platform activity:

- decisions today
- approve rate
- block rate
- fraud prevented
- risk decision trend
- live activity
- trust timeline

Some of this data is still prototype/mock data, but it is shaped like the real dashboard a fintech fraud team would use.

### 4. Trust Timeline

The timeline shows a stream of fraud decisions. It uses backend transactions when available and has a local fallback for demo continuity.

In a production platform, this would become the operational fraud feed used by fraud analysts and support teams.

### 5. AI Insights

AI Insights summarizes patterns such as:

- SIM swap risk driving blocked withdrawals
- KYC mismatch causing step-up reviews
- healthy or poor location verification coverage

It is meant for fraud managers, product owners, and operations teams who need more than raw logs.

### 6. Users

The Users page shows customer profiles, phones, tiers, device counts, trust scores, and recent activity.

In production, this would likely connect to tenant-owned customer records or a TrustGuard customer-risk profile store.

## Chapter 4: How a Risk Decision Works

A risk decision follows this path:

```text
Frontend or fintech system
  -> FastAPI API Gateway
  -> Request validation and auth
  -> Nokia Network as Code integration
  -> Normalized risk signals
  -> Risk engine scoring
  -> LLM or fallback explanation
  -> Transaction, audit, notification records
  -> JSON response
```

For the Nokia-backed simulator flow, the frontend sends:

- phone number
- transaction action
- amount
- Nokia application key
- customer name
- ID document
- latitude and longitude
- radius
- SIM swap lookback policy

The backend validates that required Nokia information exists. If it is missing, the backend refuses to score and returns an error. This is important because a fraud platform should not produce fake confidence when evidence is missing.

## Chapter 5: The Risk Signals

The backend reduces raw information into a small set of normalized signals:

```text
simSwap
deviceChanged
kycMatch
locationMismatch
numberVerified
velocityAnomaly
```

Each signal means something simple:

- `simSwap`: whether the SIM was recently swapped.
- `deviceChanged`: whether the device appears new or unusual.
- `kycMatch`: whether the customer identity matches.
- `locationMismatch`: whether the reported location does not match the network/device location.
- `numberVerified`: whether the phone number was verified.
- `velocityAnomaly`: whether the action/amount looks risky by policy.

The current Nokia simulator flow actively uses:

- `simSwap`
- `kycMatch`
- `locationMismatch`
- `velocityAnomaly`

The mocked CAMARA flow can also use device status and number verification.

## Chapter 6: How Scoring Works

The risk engine assigns impact points to each signal:

```text
Recent SIM swap:              +45
New / unrecognised device:    +20
KYC to SIM owner mismatch:    +25
Location mismatch:            +15
Number verification failed:   +18
Velocity anomaly:             +12
```

The score is capped at 100.

Then the score becomes a decision:

```text
0-29:   approve
30-59:  step_up
60-100: block
```

This keeps the system explainable. A non-technical user can understand why a transaction was blocked. A technical user can inspect the exact factors and impacts.

## Chapter 7: What the LLM Does

The LLM does not make the final decision.

This is important.

The deterministic risk engine decides the score and outcome. The LLM only writes a human-readable explanation of that decision.

If Ollama is running, the backend uses LangChain with `ChatOllama`. If Ollama is not available, the backend returns a deterministic fallback explanation.

This means the system still works without an LLM, and the LLM cannot randomly override the score.

## Chapter 8: Nokia Network as Code Integration

The Nokia integration lives in the backend integration layer.

For the current simulator flow, TrustGuard uses the official `network_as_code` Python SDK.

### SIM Swap

TrustGuard asks:

> Has this number had a SIM swap within the configured lookback window?

The API already knows the SIM swap history. The lookback window is only a risk policy. For example, a fintech may care about SIM swaps within 72 hours for withdrawals and 24 hours for login.

### KYC Match

TrustGuard asks:

> Does the customer name and ID context match the network-side customer identity?

The response is normalized into `kycMatch`.

### Location Verification

TrustGuard asks:

> Is this device within the expected latitude, longitude, and radius?

The response is normalized into `locationMismatch`.

## Chapter 9: What Happens After a Decision

After scoring, the backend records the decision in three places:

- transaction store
- notification store
- audit log

In the current prototype these are in-memory stores. In production they should become PostgreSQL tables, event streams, or immutable audit storage.

The backend records:

- transaction ID
- phone
- action
- amount
- score
- decision
- timestamp

If the decision is not `approve`, the notification service creates a notification event.

## Chapter 10: How This Becomes a Fintech API Platform

The prototype already has the core decisioning shape, but a production fintech API platform would need more around it:

- tenant accounts
- API keys per fintech
- hashed API credentials
- per-tenant rate limits
- request and response persistence
- webhook delivery
- signed webhooks
- dashboard analytics
- production Nokia credentials
- monitoring and alerting
- SLA reporting
- audit retention

The likely external product endpoint would look like:

```text
POST /v1/risk/validate
```

The fintech would send customer, phone, transaction, and location context. TrustGuard would apply tenant policy, call Nokia APIs, score the request, and return a decision.

## Chapter 11: Frontend Architecture

The frontend is React + Vite. It uses:

- TanStack Router for file-based routing
- Recharts for charts
- Framer Motion for UI animation
- Lucide React for icons
- Tailwind CSS v4 for styling

The frontend does not own fraud logic for production decisions. It displays, tests, and explains backend decisions.

Important frontend screens:

- landing page
- overview
- simulator
- API playground
- AI insights
- trust timeline
- users

## Chapter 11.5: How the Frontend and Backend Work Together

Think of the frontend as the control room and the backend as the engine room.

The frontend is what the user sees. It has buttons, forms, dashboards, charts, risk badges, and API playground screens. The backend does the serious work: it validates requests, calls Nokia Network as Code, calculates risk, stores events, and sends back a decision.

When you click **Run trust check** in the simulator, this is what happens:

```text
User clicks button in React
  -> frontend gathers form values
  -> frontend sends JSON to FastAPI
  -> backend validates the request
  -> backend calls Nokia NaC APIs
  -> backend calculates score and decision
  -> backend returns JSON
  -> frontend updates the screen
```

The frontend sends a request shaped like this:

```json
{
  "phone": "+3672123456",
  "action": "withdraw",
  "amount": 50000,
  "nac": {
    "rapidApiKey": "user-provided-key",
    "customerName": "Federica Sanchez Arjona",
    "idDocument": "66666666q",
    "latitude": 47,
    "longitude": 19,
    "radiusMeters": 10000,
    "simSwapMaxAgeHours": 72
  }
}
```

The backend responds with something like this:

```json
{
  "score": 64,
  "decision": "block",
  "explanation": "Blocked because SIM swap and location mismatch signals were detected.",
  "factors": [
    {
      "label": "Recent SIM swap (<72h)",
      "impact": 45,
      "status": "bad"
    }
  ],
  "apisCalled": [
    {
      "name": "Nokia NaC SIM Swap",
      "latencyMs": 312,
      "status": "bad"
    }
  ],
  "timestamp": "2026-05-04T12:00:00Z"
}
```

Then the frontend turns that response into the user interface:

- `score` becomes the circular risk gauge.
- `decision` becomes the green/yellow/red decision badge.
- `explanation` becomes the AI explanation text.
- `factors` become the list of reasons below the decision.
- `apisCalled` becomes the API orchestration timeline.

So the frontend is not guessing. It is rendering the backend's decision.

### Simple Explanation for a 20-Year-Old

Imagine you run a fintech app, and someone tries to withdraw R50,000.

Your app says:

> "This person typed the right login details, but I am not fully sure this is really them."

TrustGuard says:

> "Cool, let me ask the mobile network a few questions before you release the money."

It asks:

1. Was this SIM recently swapped?
2. Does this phone match the customer identity?
3. Is the phone near the place where the transaction claims to be happening?
4. Is this amount or action suspicious?

If everything looks normal, TrustGuard says:

> "Approve it."

If something feels suspicious but not terrible, it says:

> "Ask for extra verification."

If the signals look dangerous, it says:

> "Block it."

The frontend is like the dashboard in a car. It shows speed, warnings, lights, and buttons. The backend is like the engine and computer inside the car. It does the calculations and sends the dashboard the result.

### Which Frontend Files Call the Backend?

The main bridge is:

```text
frontend/src/lib/api.ts
```

That file contains functions like:

- `simulateNacRisk`
- `scoreRisk`
- `getTransactions`
- `getUsers`
- `getInsights`

The routes call those functions instead of writing raw `fetch` code everywhere.

For example:

- `app.simulator.tsx` calls `simulateNacRisk`.
- `app.api.tsx` calls `simulateNacRisk`.
- `app.timeline.tsx` calls `getTransactions` and uses the transaction stream URL.
- `app.users.tsx` calls `getUsers`.
- `app.insights.tsx` calls `getInsights`.

This keeps the frontend clean. Pages focus on user experience, while `api.ts` handles HTTP details.

### Why This Integration Design Is Good

This split is important because it keeps responsibilities clear:

- React handles screens and interactions.
- FastAPI handles trust decisions.
- Nokia NaC handles telecom evidence.
- The risk engine handles scoring.
- The LLM handles explanation text.

If a fintech later wants to use TrustGuard without the dashboard, it can call the backend API directly. The frontend is useful, but the platform does not depend on the frontend to make decisions.

## Chapter 12: Backend Architecture

The backend is FastAPI. It is organized into clear layers:

```text
api_gateway
  receives HTTP requests

core
  config, auth, rate limiting

models
  shared request/response schemas

integrations
  Nokia/CAMARA API calls

orchestrator
  chooses/calls APIs and sends signals to risk engine

risk_engine
  deterministic scoring and decisioning

ai
  LLM explanation layer

services
  transaction, audit, notification, users

data
  prototype persistence
```

This structure is good because every layer has a clear job.

## Chapter 13: File-by-File Explanation

### Root files

#### `README.md`

Explains how to run the whole project locally and describes the TrustGuard AI app at a high level.

#### `deliverables/trustguard-ai-hackathon-pitch.pptx`

The generated hackathon pitch deck. It is not part of the runtime application.

### Backend files

#### `backend/README.md`

Backend-specific setup and flow explanation.

#### `backend/requirements.txt`

Lists Python dependencies:

- FastAPI
- Uvicorn
- Pydantic
- JWT support
- LangChain Ollama
- Nokia `network_as_code` SDK

#### `backend/app/main.py`

The FastAPI entrypoint. It creates the app, configures CORS, includes the API router, and exposes:

- `/`
- `/health`
- `/docs`

This is the file Uvicorn runs.

#### `backend/app/api_gateway/router.py`

The main HTTP routing layer.

It defines:

- `/api/risk/score`
- `/api/risk/simulate`
- `/api/risk/nac-simulate`
- `/api/users`
- `/api/transactions`
- `/api/audit`
- `/api/insights`
- `/api/transactions/stream`

It also validates Nokia simulator inputs, records decisions, and streams live demo transaction events.

#### `backend/app/models/schemas.py`

Defines shared Pydantic models:

- `RiskSignals`
- `RiskRequest`
- `NacSimulatorConfig`
- `NacRiskRequest`
- `RiskFactor`
- `ApiCall`
- `RiskResult`
- `Transaction`

This file is the contract between layers.

#### `backend/app/models/__init__.py`

Re-exports the schema classes so other backend modules can import from `app.models`.

#### `backend/app/core/config.py`

Central runtime settings:

- JWT secret and algorithm
- CORS origins
- Ollama URL/model
- rate limit setting

Environment variables can override some defaults.

#### `backend/app/core/security.py`

JWT helper functions and auth dependency.

For the prototype, it accepts:

- no auth
- `Bearer demo`
- real JWTs

For production, this should become tenant/API-key authentication.

#### `backend/app/core/rate_limit.py`

Simple in-memory rate limiter. It limits requests per client IP per minute.

For production, this should move to Redis so limits work across multiple server instances.

#### `backend/app/integrations/camara/__init__.py`

The telecom API integration layer.

It contains two kinds of functions:

1. Mock CAMARA-style calls for demo orchestration.
2. Real Nokia Network as Code SDK calls for:
   - KYC Match
   - Location Verification
   - SIM Swap

It also normalizes raw SDK responses into simple booleans the risk engine can understand.

#### `backend/app/integrations/__init__.py`

Package marker for integrations.

#### `backend/app/orchestrator/service.py`

Connects API requests to risk evaluation.

It can:

- call mocked CAMARA APIs in parallel
- accept override signals from the Nokia simulator flow
- pass signals and API call metadata into the risk engine

#### `backend/app/orchestrator/__init__.py`

Package marker for the orchestrator module.

#### `backend/app/risk_engine/engine.py`

The deterministic scoring engine.

It converts risk signals into:

- risk factors
- score
- decision
- explanation
- API call trace

It calls `ai/llm.py` only for the explanation text.

#### `backend/app/risk_engine/__init__.py`

Package marker for the risk engine.

#### `backend/app/ai/llm.py`

Generates human-readable risk explanations.

It tries LangChain + Ollama first. If unavailable, it uses a deterministic fallback.

It does not decide whether to approve, step up, or block.

#### `backend/app/ai/agent.py`

Chooses which mocked CAMARA APIs the generic orchestration path should call.

For high-risk actions like withdrawals and loans, it adds location verification.

#### `backend/app/ai/__init__.py`

Package marker for AI modules.

#### `backend/app/services/transaction_service.py`

Records and lists risk decisions as transaction events.

Currently uses the in-memory `postgres.py` store.

#### `backend/app/services/audit_service.py`

Records audit events such as risk decisions.

In production this should become immutable audit storage.

#### `backend/app/services/notification_service.py`

Creates notification records when the decision is `step_up` or `block`.

It does not currently send real SMS/email; it stores the notification event.

#### `backend/app/services/user_service.py`

Returns demo user profiles and any extra users stored in the prototype data layer.

#### `backend/app/services/__init__.py`

Package marker for services.

#### `backend/app/data/postgres.py`

Despite the name, this is currently an in-memory prototype table store.

It provides:

- `insert`
- `select`

For production, replace this with real PostgreSQL.

#### `backend/app/data/__init__.py`

Package marker for data modules.

#### `backend/app/__init__.py`

Package marker for the backend app.

### Frontend files

#### `frontend/package.json`

Defines frontend dependencies and scripts:

- `npm run dev`
- `npm run build`
- `npm run lint`

#### `frontend/package-lock.json`

Locks exact dependency versions.

#### `frontend/vite.config.ts`

Vite build configuration. It sets up React, Tailwind, route generation, and path aliases.

#### `frontend/tsconfig.json`

TypeScript configuration.

#### `frontend/eslint.config.js`

Linting rules for TypeScript and React.

#### `frontend/index.html`

The HTML shell Vite uses to mount the React app.

#### `frontend/styles.css`

Global styling and design tokens.

It defines:

- theme colors
- typography
- gradients
- shadows
- utility classes
- form field styling

#### `frontend/src/main.tsx`

The frontend entrypoint. It mounts the React app into the browser.

#### `frontend/src/router.tsx`

Creates the TanStack Router instance and handles route-level fallback behavior.

#### `frontend/src/routeTree.gen.ts`

Generated TanStack Router route tree. It should generally not be manually edited.

#### `frontend/src/routes/__root.tsx`

Root route wrapper for the React app.

#### `frontend/src/routes/index.tsx`

The public landing page. It introduces TrustGuard AI and links into the demo app.

#### `frontend/src/routes/app.index.tsx`

The dashboard overview page.

Shows KPIs, risk trend chart, live activity, and a trust timeline preview.

#### `frontend/src/routes/app.simulator.tsx`

The main Nokia NaC transaction simulator.

It collects simulator inputs, calls `/api/risk/nac-simulate`, and displays the risk decision, explanation, factors, and API orchestration.

#### `frontend/src/routes/app.api.tsx`

The fintech API Playground.

It lets a user build a backend validation request, copy cURL, call the API, and inspect the JSON response or error.

#### `frontend/src/routes/app.insights.tsx`

The AI Insights dashboard.

It fetches backend insights and falls back to local insight content if needed.

#### `frontend/src/routes/app.timeline.tsx`

The live transaction timeline.

It uses:

- `/api/transactions`
- `/api/transactions/stream`

If the stream fails, it generates local demo events.

#### `frontend/src/routes/app.users.tsx`

The user management screen.

It fetches backend users and shows trust score, device count, tier, and last seen.

#### `frontend/src/lib/api.ts`

Frontend API client.

It defines request/response types and functions for calling the FastAPI backend:

- `scoreRisk`
- `simulateRisk`
- `simulateNacRisk`
- `getTransactions`
- `getUsers`
- `getInsights`

It also normalizes backend statuses and decisions for frontend display.

#### `frontend/src/lib/risk-engine.ts`

Local simulated risk engine used for frontend-only fallback/demo behavior.

Backend scoring is the real source of truth for integrated flows.

#### `frontend/src/lib/mock-data.ts`

Local mock data for charts, overview activity, and demo timeline events.

#### `frontend/src/components/AppShell.tsx`

Shared application layout:

- sidebar navigation
- header
- operational status pill
- content area

#### `frontend/src/components/RiskVisuals.tsx`

Shared risk display components:

- `DecisionBadge`
- `RiskGauge`

These are used to show approve/step-up/block status and numeric risk score.

## Chapter 14: What Is Prototype vs Production

### Prototype-ready

- React + Vite frontend
- FastAPI backend
- Nokia NaC simulator integration
- risk scoring
- LLM explanations with fallback
- dashboard screens
- API playground
- demo pitch deck

### Needs production hardening

- real database
- tenant/API-key system
- encrypted PII
- production Nokia credentials
- Redis rate limiting
- persistent audit logs
- webhook delivery
- deployment pipeline
- monitoring
- error tracking
- tests
- policy configuration per fintech

## Chapter 15: The System in One Paragraph

TrustGuard AI is a telecom-assisted fraud decisioning platform. A fintech sends a transaction validation request. TrustGuard checks Nokia Network as Code signals such as SIM Swap, KYC Match, and Location Verification. It converts those signals into clear risk factors, calculates a score, returns approve/step-up/block, explains the decision in plain language, and records the event for audit, timeline, and operational dashboards.
