<div align="center">

# ✦ AURA AI — Personal Intelligence Workspace

**THINK · ANALYZE · ACHIEVE**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3FCF8E?style=for-the-badge&logo=supabase&logoColor=black)](https://supabase.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

*A calm, dark-and-gold personal intelligence command center for AI chat, web research, document analysis, task planning, and long-term memory.*

[🔗 GitHub Repository](https://github.com/sumanth-bandla/AURA-AI) · [🗄️ Supabase Project](https://supabase.com/dashboard/project/kzgncofphwygjoqooqlb) · [🚀 Deploy on Vercel](https://vercel.com/new)

</div>

---

## 🏗️ Architecture & Data Flow

```mermaid
flowchart LR
    U["👤 User (Browser)"] -->|"Sign In / OAuth / Guest"| AUTH["🔐 Supabase Auth\n(Email, Google, GitHub, Facebook)"]
    U -->|"UI & Local State"| FE["⚡ React + Vite Frontend\n(Dashboard, Chat, Tasks, Settings)"]
    FE -->|"REST / Auth Session"| SB["🗄️ Supabase Postgres\n(Profiles, Tasks, Notes + RLS)"]
    FE -->|"POST /api/chat/stream\nPOST /api/memories/*"| API["🐍 FastAPI Backend\n(Uvicorn :8000)"]
    API -->|"LLM Inference"| LLM["🤖 Groq / OpenAI"]
    API -->|"Recall & Retain"| MEM["🧠 Hindsight Memory Bank\n(AURA-AI)"]
```

---

## ✨ Key Features

| Module | Icon | Description |
| :--- | :---: | :--- |
| **Command Dashboard** | 📊 | Real-time KPIs (`CHAT TURNS`, `TASK PROGRESS`, `TASKS DONE`, `YOUR NOTES`), **Activity overview** ring, and **AURA ASSISTANT** quick prompt. |
| **AI Chat** | 💬 | Streaming AI responses (`/api/chat/stream`), voice input, text-to-speech, and optional memory saving. |
| **Authentication** | 🔐 | Supabase Auth with **Email/Password**, **Google**, **GitHub**, **Facebook** OAuth, and **Guest (Local Demo)** mode. |
| **Tasks & Notes** | ✅ | Task checklist, note-taking, and interactive **Notifications** bell dropdown in the topbar. |
| **Memories** | 🧠 | Long-term context recall and retention powered by **Hindsight**. |
| **Research, Files & Code** | 🧭 | Dedicated workspaces for web research, document Q&A, and code assistance. |
| **Settings** | ⚙️ | **Personal information** editor, **Account** status & sign-out, and **Connected services** health check. |

---

## 🧰 Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Lucide Icons, Recharts
- **Authentication & Database:** `@supabase/supabase-js` (Supabase Auth + Postgres with RLS)
- **Backend API:** Python, FastAPI, Uvicorn
- **Hosting:** Vercel (Frontend) & GitHub (`sumanth-bandla/AURA-AI`)

---

## 🚀 Quick Start

### 1. Frontend Setup
```bash
npm install
cp .env.example .env
# Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env
npm run dev
```

### 2. Backend API Setup
```bash
pip install -r backend/requirements.txt
npm run api
```

---

## 🌐 Environment Variables

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Frontend | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Supabase Publishable (`anon`) Key |
