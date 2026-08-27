# Intelligent Email Assistant (EmailAI_Assistant)

[![Next.js](https://img.shields.io/badge/Next.js-15.1-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Express.js](https://img.shields.io/badge/Express-4.21-000000?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Mongoose-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Google APIs](https://img.shields.io/badge/Google%20APIs-Gmail%20v1%20OAuth%202.0-4285F4?logo=google)](https://developers.google.com/gmail/api)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime%20Sync-010101?logo=socket.io)](https://socket.io/)
[![Security](https://img.shields.io/badge/Security-AES--256--GCM%20Encrypted-blueviolet)](https://nodejs.org/api/crypto.html)

An enterprise-ready, full-stack email operations and productivity platform. Connects directly to **Google Gmail via OAuth 2.0**, offering an intuitive 3-pane client interface to browse threads, synthesize multi-party email discussions, extract actionable tasks and deadlines, triage priorities, and generate context-aware replies with customizable tone controls.

---

## 🌟 Key Features

- 🔐 **Google OAuth 2.0 & AES-256-GCM Vault**: Secure token authorization with hardware-grade token encryption at rest (`iv:authTag:encryptedData`) and automatic silent token rotation.
- ⚡ **3-Pane Intelligent Email Client**:
  - **Sidebar Pane**: Mailboxes (Inbox, Starred, Sent, Drafts, Trash, Archive), AI category filters (Work, Personal, Promotions, Spam), and priority tags.
  - **Thread List Pane**: Fast search, unread-only toggle, priority indicators, and optimistic read/star status updates.
  - **Reading & AI Action Pane**: Complete thread rendering, HTML sanitizer, inline task checklists, and AI reply composer.
- 🤖 **Multi-Model Agentic AI Cascade**:
  - **Primary Provider**: OpenRouter (supports GPT-4o, Claude 3.5 Sonnet, Llama 3, Mistral).
  - **Fallback Provider**: Google Gemini (`gemini-2.0-flash`).
  - **Deterministic Rule Engine**: Zero-downtime offline fallback for summarization, drafting, and categorization.
- 📝 **Contextual Smart Reply Composer**: Generate context-aware replies with 4 distinct tones: **Professional**, **Friendly**, **Formal**, and **Concise**.
- 📊 **Executive Analytics & Audit Logs**: Health overview, priority heatmaps, AI operation counters, upcoming deadline tracker, and immutable activity logs.
- 🔄 **Real-Time Layer**: Socket.IO pushes live background sync updates and message status changes to all connected clients.
- ⚡ **Instant Demo Mode**: 1-click test mode pre-seeded with realistic emails, alerts, and AI metadata for instant local evaluation.

---

## 🏗️ Architecture & Technology Stack

```
Email_Assistent/
├── client/                     # Next.js Frontend Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppShell/       # Navbar, Sidebar, UserMenu
│   │   │   ├── Inbox/          # SearchBar, ThreadList, ThreadItem, MessageView
│   │   │   ├── AI/             # SummaryDrawer, ReplyComposer, PriorityBadge
│   │   │   ├── Dashboard/      # MetricCards, ActionItemList
│   │   │   └── Common/         # ProtectedRoute, LoadingSkeleton
│   │   ├── hooks/              # useAuth, useEmails, useSocket
│   │   ├── store/              # authStore, emailStore (Zustand)
│   │   ├── pages/              # index, login, inbox, dashboard, compose, activity, settings
│   │   └── styles/             # globals.css (Tailwind & Glassmorphism)
│   ├── package.json
│   └── tailwind.config.js
│
├── server/                     # Node.js & Express Backend Server
│   ├── src/
│   │   ├── config/             # env, db (Mongoose), socket.io
│   │   ├── models/             # User, Integration, EmailCache, ActivityLog
│   │   ├── services/           # authService, emailService, aiService, tokenService, logService
│   │   ├── agents/             # summarizerAgent, drafterAgent, classifierAgent
│   │   ├── integrations/       # baseIntegration, gmailIntegration (googleapis)
│   │   ├── queues/             # emailQueue (BullMQ / in-memory fallback)
│   │   ├── middleware/         # authMiddleware, validateMiddleware, errorMiddleware
│   │   ├── controllers/        # auth, email, ai, integration, analytics
│   │   ├── routes/             # API routes
│   │   └── server.js           # Server entry point
│   ├── package.json
│   └── .env.example
│
├── .gitignore
├── README.md
└── spec.md
```

---

## 🚀 Quick Start (Run Locally)

### 1. Prerequisites

- **Node.js**: v18.0.0 or higher (`v20+` or `v24+` recommended)
- **NPM**: v9.0.0 or higher
- **MongoDB**: Local MongoDB instance (`mongodb://localhost:27017`) or MongoDB Atlas URI. *(The server is designed to work even if MongoDB is starting up).*
- **Redis (Optional)**: Optional for BullMQ. The server automatically falls back to an in-memory queue if Redis is not running.

---

### 2. Backend Server Setup

1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create the `.env` file (copied from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. Configure your `.env` variables:
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000

   # Secret for signing JWT authentication tokens
   JWT_SECRET=super_secret_jwt_signing_key_change_in_production_min32chars
   JWT_EXPIRES_IN=7d

   # 32-byte hex key for AES-256-GCM token encryption
   CREDENTIAL_ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef

   # MongoDB connection URI
   MONGODB_URI=mongodb://localhost:27017/email_assistant

   # Optional Redis
   REDIS_HOST=127.0.0.1
   REDIS_PORT=6379

   # Google OAuth 2.0 (From Google Cloud Console)
   GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback

   # AI Provider API Keys (Optional - Fallback rule engine works out-of-the-box)
   OPENROUTER_API_KEY=
   OPENROUTER_MODEL=google/gemini-2.0-flash-exp:free

   GEMINI_API_KEY=
   GEMINI_MODEL=gemini-2.0-flash

   DEFAULT_AI_TONE=professional
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```
   *The server will start on `http://localhost:5000` (Health check at `http://localhost:5000/api/health`).*

---

### 3. Frontend Client Setup

1. Open a second terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create the `.env.local` file:
   ```bash
   cp .env.example .env.local
   ```
   *Contents of `client/.env.local`:*
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
   ```

4. Start the Next.js development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## ⚡ Instant Demo Mode (No API Keys Needed)

If you haven't configured Google Cloud OAuth or AI keys yet, you can test all features instantly:
1. Navigate to `http://localhost:3000/login`
2. Click **"Instant Demo Account (1-Click)"**
3. You will be logged in immediately with rich pre-seeded emails (DevOps alerts, MSA contract negotiations, Design System reviews, family updates).
4. You can test **AI Thread Summaries**, **Smart Tone Replies**, **Search**, **Priority Triage**, and **Audit Logs**.

---

## 🔑 Google Cloud Console OAuth 2.0 Setup Guide

To connect your real Gmail account:

1. **Create a Google Cloud Project**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/).
   - Click **Create Project** and name it `EmailAI-Assistant`.

2. **Enable Gmail API**:
   - Navigate to **APIs & Services > Library**.
   - Search for **Gmail API** and click **Enable**.
   - Search for **Google People API** and click **Enable**.

3. **Configure OAuth Consent Screen**:
   - Navigate to **APIs & Services > OAuth consent screen**.
   - Choose **External** user type and click **Create**.
   - Fill in App name (`EmailAI Assistant`) and your User support email.
   - Under **Scopes**, click **Add or Remove Scopes** and add:
     - `.../auth/gmail.readonly`
     - `.../auth/gmail.modify`
     - `.../auth/gmail.send`
     - `.../auth/userinfo.email`
     - `.../auth/userinfo.profile`
   - Under **Test users**, add your Gmail address (e.g. `yourname@gmail.com`).

4. **Create OAuth 2.0 Client Credentials**:
   - Go to **APIs & Services > Credentials**.
   - Click **Create Credentials > OAuth client ID**.
   - Application type: **Web application**.
   - Name: `EmailAI Web Client`.
   - **Authorized JavaScript origins**:
     - `http://localhost:3000`
     - `http://localhost:5000`
   - **Authorized redirect URIs**:
     - `http://localhost:5000/api/auth/google/callback`
   - Click **Create** and copy your **Client ID** and **Client Secret** into `server/.env`.

---

## 🤖 AI Provider Configuration

### 1. OpenRouter (Primary)
- Create an account at [OpenRouter](https://openrouter.ai/).
- Generate an API key at [OpenRouter Keys](https://openrouter.ai/keys).
- Add `OPENROUTER_API_KEY=sk-or-v1-...` to `server/.env`.
- You can configure any model (e.g., `openai/gpt-4o`, `anthropic/claude-3.5-sonnet`, `meta-llama/llama-3.1-70b-instruct`).

### 2. Google Gemini (Fallback)
- Get a free API key at [Google AI Studio](https://aistudio.google.com/).
- Add `GEMINI_API_KEY=AIzaSy...` to `server/.env`.

---

## 📡 Complete API Endpoints Reference

### Authentication & Integrations
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service heartbeat & uptime status |
| `GET` | `/api/auth/google/start` | Initiates Google OAuth 2.0 flow |
| `GET` | `/api/auth/google/callback` | OAuth code exchange & session setup |
| `POST` | `/api/auth/demo` | 1-Click demo session login |
| `GET` | `/api/auth/me` | Current authenticated user profile |
| `PATCH` | `/api/auth/preferences` | Update tone and AI routing preferences |
| `POST` | `/api/auth/logout` | Session termination & cookie clear |
| `GET` | `/api/integrations/status` | Gmail connection health & token status |
| `POST` | `/api/integrations/disconnect` | Revoke tokens and disconnect Gmail |

### Email Operations
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/emails` | Paginated threads (supports `folder`, `search`, `unreadOnly`, `priority`, `category`) |
| `GET` | `/api/emails/threads/:threadId` | Complete conversation tree for a thread |
| `GET` | `/api/emails/:messageId` | Single parsed email content |
| `POST` | `/api/emails/send` | Dispatches new email or threaded reply via Gmail API |
| `PATCH` | `/api/emails/:messageId/status` | Update email flags (`isRead`, `isStarred`, `isTrash`, `isArchived`) |
| `POST` | `/api/emails/sync` | Trigger sync with Gmail |

### AI Operations
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/ai/summarize` | Executive summary, insights & action items |
| `POST` | `/api/ai/reply` | Contextual reply generator with tone controls |
| `POST` | `/api/ai/classify` | Priority scoring & spam risk evaluation |
| `POST` | `/api/ai/rewrite` | AI draft refiner & polish engine |

### Analytics & Auditing
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/analytics/dashboard` | Dashboard metrics, priority heatmaps & deadlines |
| `GET` | `/api/activity` | Paginated immutable audit logs |

---

## 🔒 Security Architecture

- **Token Encryption**: Google OAuth refresh and access tokens are encrypted with `aes-256-gcm` using `CREDENTIAL_ENCRYPTION_KEY` and formatted as `iv:authTag:encryptedData`.
- **Automatic Token Rotation**: Expired access tokens automatically refresh before API calls without interrupting the user.
- **Zero Raw Passwords**: All user authentication is strictly handled via Google OAuth 2.0 or JWT session tokens.
- **Strict Scopes**: Requests only the minimum required Gmail permissions.

---

## 🚢 Production Deployment

### Backend (Render / Railway)
1. Push repository to GitHub.
2. In Render / Railway, create a new Web Service pointing to the `server/` directory.
3. Set Build Command: `npm install`
4. Set Start Command: `npm start`
5. Configure all environment variables from `server/.env.example`.
6. Update `GOOGLE_REDIRECT_URI` in Google Cloud Console with your production backend URL.

### Frontend (Vercel)
1. In Vercel, import the repository and set Root Directory to `client`.
2. Framework Preset: **Next.js**.
3. Set Environment Variables:
   - `NEXT_PUBLIC_API_URL`: `https://your-backend.onrender.com`
   - `NEXT_PUBLIC_SOCKET_URL`: `https://your-backend.onrender.com`
4. Deploy!

---

## 📄 License
MIT License. Built for production-ready intelligent email operations.
