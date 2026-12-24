# AURA AI

A personal intelligence workspace built with React, TypeScript, and Vite. The interface uses a calm dark palette with warm gold accents and adapts to desktop and mobile screens.

## Start the app

1. Install Node.js 20 or newer and Python 3.10 or newer.
2. Run `npm install` in this folder.
3. Copy `backend/.env.example` to `backend/.env` and add the credentials described below.
4. Install backend dependencies with `python -m pip install -r backend/requirements.txt`.
5. Start the backend in one terminal with `npm run api`.
6. Start the frontend in another terminal with `npm run dev`, then open Vite’s local URL.

## API credentials

- `GROQ_API_KEY` enables AI chat, web research, document analysis, and code help through Groq's Responses API.
- `AI_MODEL` selects a model available to your Groq account. The example uses `openai/gpt-oss-20b`; Groq's Responses API currently supports browser search on GPT-OSS 20B and 120B.
- `AI_PROVIDER` and `AI_BASE_URL` select the provider and compatible Responses API endpoint. Set these to `openai` and OpenAI's endpoint if switching to an OpenAI key.
- `HINDSIGHT_API_KEY` connects recall and retain to the `AURA-AI` bank.
- `HINDSIGHT_BASE_URL` and `HINDSIGHT_BANK_ID` can be changed for another Hindsight deployment or bank.

Keep keys in `backend/.env`. It is excluded from Git. Never put provider keys in frontend files or `VITE_` variables.

## What works

- **Chat:** Groq Responses API, local browser chat history, optional per-turn save to Hindsight, browser speech input and spoken replies.
- **Memories:** Search and save memories to the configured Hindsight bank.
- **Research:** Groq browser search with returned source links.
- **Files:** Analyze PDF, text, Markdown, JSON, CSV, DOCX, and XLSX files up to 8 MB. File contents are sent to the configured AI provider for that request and are not saved by AURA.
- **Code assistant:** Explain, review, and debug pasted code snippets with Groq.
- **Tasks & notes:** Add, complete, and delete tasks; create and delete notes. These stay in local browser storage on this device.
- **Activity:** Workspace counts and task progress based on local browser data.
- **Search:** Find matching tasks, notes, and chat messages stored in this browser.
- **Settings:** Shows whether backend API keys are configured and links to the Hindsight bank.

Chat history, tasks, and notes stay in browser storage. The app does not yet include account login, cloud sync, or server-side conversation storage. API-backed features need the relevant credentials and the backend running.

## Build

Run `npm run build` to type-check the frontend and create a production bundle in `dist/`.

## Stack

- React + TypeScript + Vite
- FastAPI + HTTPX backend
- Hindsight memory API
- Groq Responses API and browser search
- pypdf, python-docx, and openpyxl document extraction
- Lucide icons and responsive custom CSS
