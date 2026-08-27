Complete Specification: Intelligent Email Assistant (spec.md)1. Project Overview and Tech StackProject OverviewThe Intelligent Email Assistant (EmailAI_Assistant) is a production-ready, full-stack email operations and productivity platform. It connects directly to Google Gmail via OAuth 2.0, providing users with an inbox dashboard to browse threads, manage messages, and leverage Large Language Models (LLMs) to automatically summarize long threads, generate context-aware email replies, detect priority and action items, and dispatch emails with full auditability and security.Tech StackLayerTechnologiesFrontendNext.js (Pages Router / App Router), React 19, Tailwind CSS, Zustand, Axios, Socket.IO Client, lucide-react, @tanstack/react-queryBackendNode.js, Express.js, MongoDB Atlas (via Mongoose), JWT, Google APIs (googleapis), BullMQ / Redis (ioredis with in-memory fallback), Socket.IO, helmet, morgan, compression, express-validator, bcryptjsAI LayerOpenRouter API (Primary), Google Gemini API (Fallback), LangChain Core abstractionsIntegrationsGoogle OAuth 2.0 & Gmail REST API (v1), Webhooks / Polling synchronizationSecurity & InfraAES-256-GCM token encryption, Vercel (Frontend), Render (Backend), MongoDB Atlas2. Core FeaturesAuthentication & Token LifecycleGoogle OAuth 2.0: Secure authentication flow requiring no raw user passwords. Requests only mandatory scopes (gmail.readonly, gmail.modify, gmail.send, userinfo.email, userinfo.profile).Session Management: HTTP-only secure cookie or Authorization Bearer header using JWTs with configurable TTL.Token Rotation & Security: Access tokens and refresh tokens are encrypted at rest using AES-256-GCM with an application-level key (CREDENTIAL_ENCRYPTION_KEY). The system automatically refreshes expired access tokens before dispatching API calls without user disruption.Inbox & Email OperationsThread & Message Management: Full synchronization of inbox threads, snippets, labels, headers, and multipart message bodies (HTML and plain text).State Operations: Mark as read/unread, star/unstar, archive, trash, and untrash with instant optimistic UI updates.Full-Text & Parametric Search: Search messages by keywords, sender, label, date ranges, and attachment presence.MIME Composition & Delivery: Compose and send new emails, reply inline, or reply-all with full MIME multipart encoding via gmail.users.messages.send.Agentic AI Processing & IntelligenceSummarization Agent: Ingests complete multi-party email threads, strips quote noise, and outputs concise summaries alongside extracted dates, deadlines, and actionable tasks.Drafting Agent: Generates contextual replies based on thread history, user intent prompts, and selectable tone parameters (Professional, Friendly, Formal, Concise).Classification & Priority Engine: Analyzes inbound messages to score priority (Urgent, High, Medium, Low) and assign categories (Work, Personal, Promotional, Transactional, Spam/Phishing risk).AI Provider Fallback: Routes prompts to OpenRouter, automatically fails over to Google Gemini upon failure or rate limit, and falls back to a deterministic rule-based template builder if both are unreachable.Real-Time Layer & ObservabilityLive Updates: Socket.IO pushes live email sync updates, background AI parsing statuses, and outgoing transmission confirmations to connected clients.Activity & Audit Logging: Every AI execution, token refresh, and outbound email transmission writes an immutable record to the database.3. Frontend Architecture & PagesThe frontend is structured using Next.js with Zustand for global authentication and thread state./ (Landing Page): Platform introduction, feature showcases (AI summarization, tone customization, OAuth security), live interactive demo preview, call-to-action buttons, responsive dark/light mode./login & /register: Gateway page initiating Google OAuth login or email-based fallback sessions, displaying loading states, consent disclaimers, and error handling./dashboard: Executive overview panel featuring inbox health, unread counts, priority breakdown charts, upcoming deadlines extracted by AI, and recent activity logs./inbox: Main client interface with a 3-pane responsive layout:Sidebar Navigation: Folders (Inbox, Starred, Sent, Drafts, Trash), AI categories, and account connection status.Thread List Pane: Paginated thread list with priority badges, read/unread indicators, date stamps, and search/filter inputs.Reading & AI Action Pane: Complete thread view, AI Summary drawer, action item checklists, and inline AI Reply Composer./compose: Dedicated or modal-based rich-text composer with AI assistance (subject line generator, grammar enhancement, tone switcher)./activity: Complete audit log table of all actions (AI queries, emails sent, status updates) with timestamping and status badges./settings: Google account connection status, scope verification, AI provider preference selectors, default tone configuration, and session termination controls.4. Backend Architecture & Database CollectionsLayered Architecture[Routes Layer]        --> Handles HTTP routing & express-validator rules
       │
[Controllers Layer]   --> Request parsing & response envelope formatting
       │
[Services Layer]      --> Business logic (EmailService, AIService, AuthService, TokenService)
       │
[Integrations Layer]  --> Gmail client wrapper (baseIntegration interface)
       │
[Queues / Sockets]    --> BullMQ background tasks & Socket.IO emitter
       │
[Database Models]     --> Mongoose Schemas with MongoDB Atlas
Database Collections1. UsersTypeScript{
  _id: ObjectId,
  email: String, // unique, indexed
  name: String,
  avatarUrl: String,
  role: "admin" | "operator",
  createdAt: Date,
  updatedAt: Date
}
2. IntegrationsTypeScript{
  _id: ObjectId,
  userId: ObjectId, // ref: 'Users', indexed
  provider: "gmail",
  status: "connected" | "disconnected" | "expired",
  encryptedAccessToken: String,
  encryptedRefreshToken: String,
  tokenExpiry: Date,
  scopes: [String],
  lastSyncedAt: Date
}
3. EmailCacheTypeScript{
  _id: ObjectId,
  userId: ObjectId, // ref: 'Users', indexed
  threadId: String, // indexed
  messageId: String, // unique, indexed
  from: { name: String, address: String },
  to: [{ name: String, address: String }],
  subject: String,
  snippet: String,
  bodyHtml: String,
  bodyText: String,
  labels: [String],
  isRead: Boolean,
  isStarred: Boolean,
  internalDate: Date,
  aiMetadata: {
    priority: "urgent" | "high" | "medium" | "low",
    category: "work" | "personal" | "promotions" | "spam",
    actionItems: [{ task: String, completed: Boolean }],
    deadlines: [Date],
    summary: String
  }
}
4. ActivityLogsTypeScript{
  _id: ObjectId,
  userId: ObjectId, // ref: 'Users', indexed
  actionType: "AUTH_OAUTH" | "FETCH_EMAILS" | "AI_SUMMARIZE" | "AI_REPLY" | "SEND_EMAIL" | "LABEL_UPDATE",
  status: "success" | "warning" | "error",
  metadata: Object,
  errorMessage: String,
  durationMs: Number,
  createdAt: Date
}
5. API Endpoints SpecificationAuthentication & IntegrationsGET /api/health — Heartbeat, uptime, and database connection checks.GET /api/auth/google/start — Generates and redirects to Google OAuth consent screen.GET /api/auth/google/callback — Handles authorization code exchange, encrypts tokens, registers/updates user, and sets JWT cookie.GET /api/auth/me — Returns current authenticated user profile and connected account statuses.POST /api/auth/logout — Terminates session and invalidates local authentication cookies.GET /api/integrations/status — Returns connection health, scope coverage, and token validity for Gmail.POST /api/integrations/disconnect — Revokes OAuth tokens and marks integration as disconnected.Email OperationsGET /api/emails — Returns paginated list of email threads (supports query filters: folder, search, unreadOnly, priority, page, limit).GET /api/emails/threads/:threadId — Fetches full conversation tree for a specific thread.GET /api/emails/:messageId — Fetches complete raw and parsed email content.POST /api/emails/send — Dispatches a new email or threaded reply via Gmail API.PATCH /api/emails/:messageId/status — Updates email flags (read, unread, star, unstar, trash, archive).POST /api/emails/sync — Triggers an immediate background sync with Gmail.AI EndpointsPOST /api/ai/summarize — Generates a concise summary, bulleted insights, and action items from an email thread payload.POST /api/ai/reply — Generates a contextual email reply based on thread context, prompt directions, and selected tone (professional | friendly | formal | concise).POST /api/ai/classify — Evaluates subject and body content to assign priority scores, categories, and spam risk ratings.POST /api/ai/rewrite — Edits and improves a user-provided draft for grammar, clarity, and tone adjustment.Analytics & ActivityGET /api/analytics/dashboard — Aggregates email volume, average response times, AI usage counters, and priority distributions.GET /api/activity — Returns paginated activity and audit history for the authenticated user.6. Directory StructurePlaintextemail-assistant/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppShell/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── UserMenu.jsx
│   │   │   ├── Inbox/
│   │   │   │   ├── ThreadList.jsx
│   │   │   │   ├── ThreadItem.jsx
│   │   │   │   ├── MessageView.jsx
│   │   │   │   └── SearchBar.jsx
│   │   │   ├── AI/
│   │   │   │   ├── SummaryDrawer.jsx
│   │   │   │   ├── ReplyComposer.jsx
│   │   │   │   └── PriorityBadge.jsx
│   │   │   ├── Dashboard/
│   │   │   │   ├── MetricCards.jsx
│   │   │   │   └── ActionItemList.jsx
│   │   │   └── Common/
│   │   │       ├── LoadingSkeleton.jsx
│   │   │       └── ProtectedRoute.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useEmails.js
│   │   │   └── useSocket.js
│   │   ├── store/
│   │   │   ├── authStore.js
│   │   │   └── emailStore.js
│   │   ├── pages/
│   │   │   ├── _app.jsx
│   │   │   ├── index.jsx
│   │   │   ├── login.jsx
│   │   │   ├── dashboard.jsx
│   │   │   ├── inbox.jsx
│   │   │   ├── compose.jsx
│   │   │   ├── activity.jsx
│   │   │   └── settings.jsx
│   │   └── styles/
│   │       └── globals.css
│   ├── package.json
│   └── tailwind.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js
│   │   │   ├── db.js
│   │   │   └── socket.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── emailRoutes.js
│   │   │   ├── aiRoutes.js
│   │   │   ├── integrationRoutes.js
│   │   │   └── analyticsRoutes.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── emailController.js
│   │   │   ├── aiController.js
│   │   │   └── integrationController.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── emailService.js
│   │   │   ├── aiService.js
│   │   │   ├── tokenService.js
│   │   │   └── logService.js
│   │   ├── agents/
│   │   │   ├── summarizerAgent.js
│   │   │   ├── drafterAgent.js
│   │   │   └── classifierAgent.js
│   │   ├── integrations/
│   │   │   ├── baseIntegration.js
│   │   │   └── gmailIntegration.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Integration.js
│   │   │   ├── EmailCache.js
│   │   │   └── ActivityLog.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── validateMiddleware.js
│   │   │   └── errorMiddleware.js
│   │   ├── queues/
│   │   │   └── emailQueue.js
│   │   └── server.js
│   ├── package.json
│   └── .env.example
│
├── .gitignore
├── README.md
└── spec.md
7. Step-by-Step Implementation PhasesPhase 1: Foundation & Security SetupInitialize repository layout (client/ and server/).Establish database connection (MongoDB with mock fallback).Configure encryption helpers (AES-256-GCM) for access/refresh tokens.Build full Google OAuth 2.0 flow, token exchange, and JWT authentication middleware.Phase 2: Gmail Integration & Ingestion EngineImplement gmailIntegration.js wrapping googleapis.Build sync routines to fetch messages, extract headers, decode body MIME payloads, and cache records in MongoDB.Create email status manipulation endpoints (read, star, trash, archive).Phase 3: Frontend Inbox ExperienceSet up Next.js interface with Tailwind CSS and Zustand stores.Construct 3-pane email client interface with dynamic loading skeletons.Connect optimistic UI triggers for email actions (starring, reading, archiving).Phase 4: AI Service & Multi-Model EngineIntegrate OpenRouter and Google Gemini SDKs with automatic fallback cascades.Build structured prompt chains for summarization, deadline detection, and priority classification.Implement the AI Reply Composer with real-time tone adjustment and editing capabilities.Phase 5: Outbound Sending & Rich CompositionImplement MIME construction utility for standard emails and in-thread direct replies.Connect frontend composer to POST /api/emails/send.Validate thread updates and outgoing message tracking.Phase 6: Queues, Real-Time Streaming & DeploymentImplement BullMQ/Redis (with local memory fallback) for background syncing.Set up Socket.IO event streaming for real-time inbox state updates and AI processing states.Deploy backend to Render, deploy frontend to Vercel, and configure all production redirect URIs and environment variables.8. Security & Engineering RulesZero Secret Exposure: Credentials, OAuth secrets, database URIs, and encryption keys must never be committed to source control.Encrypted Tokens: All OAuth refresh and access tokens must be stored in encrypted format (iv:authTag:encryptedData).Graceful Token Recovery: Any expired access token must automatically trigger a refresh before execution. If refresh fails, surface an explicit AUTH_EXPIRED status.Decoupled Architecture: Controllers must remain thin, delegating business logic to services. Integrations must strictly adhere to the baseIntegration.js interface contract.