<h1 align="center">TransFlowStudio</h1>

<p align="center">
  <strong>Precision AI Language Translation &amp; Writing Studio</strong>
</p>

<p align="center">
  <img src="./docs/banner.png" alt="TransFlowStudio — Precision translation engineered for real work" width="100%" />
</p>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7" /></a>
  <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="https://motion.dev/"><img src="https://img.shields.io/badge/Motion-Animations-0055FF?logo=framer&logoColor=white" alt="Motion" /></a>
  <a href="https://lucide.dev/"><img src="https://img.shields.io/badge/Lucide-Icons-F56565" alt="Lucide Icons" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-ESM-339933?logo=nodedotjs&logoColor=white" alt="Node.js" /></a>
  <a href="https://expressjs.com/"><img src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" alt="Express 4" /></a>
  <a href="https://openrouter.ai/"><img src="https://img.shields.io/badge/OpenRouter-Free_Models-6366F1" alt="OpenRouter" /></a>
  <a href="https://ai.google.dev/"><img src="https://img.shields.io/badge/Google_Gemini-SDK-4285F4?logo=googlegemini&logoColor=white" alt="Google Gemini" /></a>
  <a href="https://vercel.com/"><img src="https://img.shields.io/badge/Vercel-Serverless-000000?logo=vercel&logoColor=white" alt="Vercel" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT License" /></a>
</p>

<p align="center">
  <em>A fast, privacy-first language translation studio across 42 languages—featuring dual-provider server failover (OpenRouter + Google Gemini), one-click grammar repair, voice dictation, speech playback, phonetic transliteration, and browser-local archiving.</em>
</p>

---

## Table of Contents

- [1. Introduction](#-1-introduction)
- [2. Workflow](#-2-workflow)
- [3. Work Panel & Interface](#-3-work-panel--interface)
- [4. Tech Stack](#-4-tech-stack)
- [5. Advantages](#-5-advantages)
- [6. Quick Start & Deployment](#-6-quick-start--deployment)
- [7. Project Structure](#-7-project-structure)
- [8. FAQ](#-8-faq)
- [9. License](#-9-license)

---

## 1. Introduction

**TransFlowStudio** is a modern dual-pane translation and sentence-refinement studio designed to be effortless for everyday visitors and reliable in production.

Most free AI translation tools either force visitors to supply their own API keys before typing a single word, or break completely whenever a single upstream free model hits a rate limit. TransFlowStudio solves both problems:

- **Works Out of the Box**: Server-side keys (`OPENROUTER_API_KEY` and `GEMINI_API_KEY`) power translations automatically so visitors never need to configure anything to get started.
- **Built-In Resilience**: Requests automatically fail over between **OpenRouter** free models and **Google Gemini** if an upstream provider slows down or reaches capacity.
- **Graceful Fallback Option**: Only if all configured server APIs are temporarily busy or out of quota does the app offer a clean prompt allowing users to either wait and retry or optionally plug in their own OpenRouter key.
- **Privacy by Default**: Translation history, saved phrasebooks, preferences, and optional personal keys stay strictly inside the user's browser (`localStorage`).

---

## 2. Workflow

```mermaid
flowchart LR
    A["User Input<br/>Type · Paste · Voice · File"] --> B["Source Panel<br/>(Optional: Fix Sentence)"]
    B --> C["Express Security Proxy<br/>(Vercel Function / Node Server)"]
    C --> D{"In-Memory Cache<br/>(30 min TTL)"}
    D -->|"Hit"| G["Output Panel<br/>Translation · Pronunciation · TTS"]
    D -->|"Miss"| E["Provider Router<br/>Prompt Isolation + Key Check"]
    E --> P1["OpenRouter<br/>(openrouter/free & :free models)"]
    E --> P2["Google Gemini<br/>(Gemini Helium / Flash Lite)"]
    P1 -->|"Busy / Error"| P2
    P2 -->|"Busy / Error"| P1
    P1 -->|"Success"| G
    P2 -->|"Success"| G
    P1 -.->|"Both server keys busy"| M["Wait or Use Own Key Modal"]
    P2 -.->|"Both server keys busy"| M
    G --> H["Local Archive<br/>History · Saved · Token Stats"]
```

### Step-by-Step Request Lifecycle

1. **Capture Input**: Enter text directly, paste from clipboard, dictate using your microphone, or import a `.txt`, `.md`, `.csv`, or `.srt` file (up to 15,000 characters).
2. **Optional Sentence Repair**: Click **Fix sentence** (`POST /api/fix-sentence`) to fix spelling, grammar, and punctuation in the original language. An instant **Undo** option restores your previous draft anytime.
3. **Validation & Caching**: Requests pass through rate limiting (`40 req/min/IP`), language and allowlist checks, and a 30-minute in-memory LRU cache (`400` entries) to avoid duplicate calls.
4. **Prompt Isolation & Dual Failover**: Text is wrapped inside `<source_text>` tags so models translate strictly without acting as a chatbot. Execution runs across OpenRouter and Google Gemini with automatic failover.
5. **Output & Local Archiving**: Results return with detected language metadata, phonetic pronunciation (for non-Latin scripts), and token usage, then save locally to your browser history.

---

## 3. Work Panel & Interface

TransFlowStudio is organized into an editorial **Landing Page** and a distraction-free **Studio Workspace**.

### Landing Page
- **Floating Header**: Quick navigation links, **Guide** modal, **Light / Dark** theme switch, and **Open Workspace** button.
- **Interactive Demo**: Try live translations right on the home screen using one-click sample prompts.
- **Interactive Architecture Blueprint**: Explore each stage from user input to server routing and output delivery.

### Workspace Sidebar & Top Bar
- **Navigation Views**: Switch effortlessly between **Translator**, **History** (up to 200 recent entries), and **Saved** phrases.
- **Model Selector**: Pick between **Auto Free Router (`openrouter/free`)**, **Gemini Helium (`gemini-helium`)**, or any verified zero-cost OpenRouter model with live context window and token usage metrics.
- **OpenRouter Key Manager**: Optionally add, view/hide, update, or remove a personal `sk-or-v1-...` key stored only in your browser.
- **Theme Switch**: Toggle between **Light** (Porcelain Daylight) and **Dark** (Twilight Dusk) themes across the entire interface.

### Translator Workbench (Dual-Pane Editor)
- **Language Controls**: Searchable **42-language** pickers with keyboard navigation, **Auto-detect**, 3 recent quick-switch tabs, and one-click **Swap (`⇄`)** that re-translates immediately.
- **Source Panel (Left)**: Supports RTL text direction, `Ctrl + Enter` (`⌘ + Enter`) shortcut, **Clear (`×`)**, **Import**, **Paste**, **Dictate**, **Fix sentence** (with **Undo**), and a live word/character counter.
- **Target Panel (Right)**: Displays translated text, **Pronunciation** (Latin transliteration), **Copy**, **Listen / Stop** (Text-to-Speech), **Save / Saved**, **Export (`.txt`)**, **Auto-translate** toggle, and token meter.

### History, Saved & Fallback Modal
- **Search & Filter**: Filter archived entries by keyword or target language, export to spreadsheet-safe **CSV**, reload any record back into the editor (**Open**), or clear unsaved entries.
- **Wait or BYOK Modal**: Appears only if server APIs are unavailable or rate-limited, letting users choose **Wait & Retry Later** or **Use My Key & Retry**.

---

## 4. Tech Stack

| Category | Technologies Used |
| :--- | :--- |
| **Frontend UI** | React 19, TypeScript 7, Vite 8, Tailwind CSS v4, Motion, Lucide React |
| **Backend & API** | Node.js (ESM), Express 4, `dotenv`, `tsx` |
| **AI & Translation** | OpenRouter API (`openrouter/free` & `:free` text catalog), Google Gemini (`@google/genai` Interactions API) |
| **Browser APIs** | Web Speech API (`SpeechRecognition` & `speechSynthesis`), Clipboard API, FileReader API, `localStorage` |
| **Deployment & Testing** | Vercel Serverless Functions (`api/[...path].ts`), Node built-in test runner (`node:test`), TypeScript `tsc --noEmit` |

---

## 5. Advantages

- **Zero Setup Required for End Users**: Visitors can start translating right away using server-hosted API keys without creating accounts or pasting keys.
- **High Reliability via Dual Failover**: Combining OpenRouter and Google Gemini avoids single-provider outages or rate-limit dead ends.
- **Privacy-First Local Storage**: No user text, translation history, or saved phrases are stored in a remote database—everything remains on the user's device.
- **Clean Literal Translations**: Prompt-isolation wrappers prevent models from replying to questions inside the input instead of translating them.
- **Full Accessibility & Localization**: Keyboard-navigable pickers, automatic RTL rendering (Arabic, Urdu, Hebrew, Persian), phonetic pronunciation, speech dictation, and audio playback.
- **One-Click Pre-Translation Cleanup**: Fixing broken grammar before translating produces noticeably cleaner results across target languages.
- **Serverless & Cost-Efficient**: Runs cleanly as a static Vite SPA backed by a single lightweight Vercel catch-all function with built-in caching and IP rate limiting.

---

## 6. Quick Start & Deployment

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/dipzz0/TransFlowStudio.git
cd TransFlowStudio

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
```

Add your keys in `.env`:

```env
OPENROUTER_API_KEY="your_openrouter_api_key"
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```

Start the development server:

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

### Deploying to Vercel

1. Push the repository to GitHub and import it into **Vercel**.
2. Add `OPENROUTER_API_KEY` and `GEMINI_API_KEY` under **Project Settings -> Environment Variables** (enable **Production**, **Preview**, and **Development**).
3. Deploy — `vercel.json` automatically builds `dist/` via Vite and routes all `/api/*` requests to `api/[...path].ts`.

---

## 7. Project Structure

```text
TransFlowStudio/
├── api/
│   ├── [...path].ts                        # Vercel catch-all serverless handler
│   └── tsconfig.json                       # TypeScript config for Vercel API compilation
├── src/
│   ├── App.tsx                             # Root state orchestrator & modal routing
│   ├── main.tsx                            # React 19 entry point
│   ├── index.css                           # Tailwind v4 theme & Twilight Dusk dark styles
│   ├── vite-env.d.ts                       # Vite ambient type definitions
│   ├── components/
│   │   ├── GuideModal.tsx                  # In-app guide & key setup modal
│   │   ├── HistoryView.tsx                 # Searchable history, saved items & CSV export
│   │   ├── LandingPage.tsx                 # Landing experience & embedded live demo
│   │   ├── LanguagePicker.tsx              # Searchable 42-language selector
│   │   ├── LegalModal.tsx                  # Privacy Policy & Terms modal
│   │   ├── ModelSelector.tsx               # Free model & Gemini selector with token stats
│   │   ├── OpenRouterFallbackModal.tsx     # Wait-or-own-key modal on server limit exhaustion
│   │   ├── Sidebar.tsx                     # Navigation drawer & personal OpenRouter key modal
│   │   ├── TranslatorWorkspace.tsx         # Dual-pane editor, dictation, TTS & sentence repair
│   │   └── WorkflowArchitectureDiagram.tsx # Interactive architecture diagram
│   ├── data/languages.ts                   # 42 languages, RTL flags, tones & default models
│   ├── lib/
│   │   ├── api.ts                          # Client API wrappers & abort/timeout handling
│   │   ├── apiError.ts                     # Safe HTTP error parser
│   │   ├── providerRouting.ts              # Pure provider priority & fallback helpers
│   │   ├── storage.ts                      # localStorage persistence helpers
│   │   └── *.test.ts                       # Unit tests for routing & error handling
│   ├── server/apiApp.ts                    # Shared Express API routes (/api/status, /translate, /fix-sentence)
│   └── types/translation.ts                # Shared TypeScript interfaces
├── .env.example                            # Environment variable template
├── LICENSE                                 # MIT License
├── package.json                            # Dependencies & scripts
├── server.ts                               # Local Node/Express development & production host
├── vercel.json                             # Vercel build & routing configuration
└── vite.config.ts                          # Vite configuration
```

---

## 8. FAQ

**Q1. Do visitors need an API key to use the website?**  
No. As long as `OPENROUTER_API_KEY` or `GEMINI_API_KEY` is configured on the server (e.g., in Vercel Environment Variables), visitors can translate and fix sentences immediately with zero setup.

**Q2. What happens if the server API keys hit a rate limit or quota?**  
First, the backend automatically fails over from one provider to the other (OpenRouter ↔ Gemini). If both server providers are unavailable at that moment, a modal invites the user to either **wait and retry later** or **enter their own OpenRouter API key**.

**Q3. Where is a user's personal OpenRouter key stored if they add one?**  
It is saved strictly inside their own browser's `localStorage` and forwarded only in the `X-OpenRouter-Api-Key` header per request. It is never stored on the server.

**Q4. Will translations work on Vercel Preview (pre-production) URLs too?**  
Yes—make sure **Production**, **Preview**, and **Development** checkboxes are enabled for your Environment Variables in Vercel.

**Q5. How many languages and tones are supported?**  
TransFlowStudio supports **42 languages** (with **Auto-detect** and automatic **RTL** layout for Arabic, Urdu, Hebrew, and Persian) and **6 tones**: `Natural`, `Formal`, `Casual`, `Business`, `Technical`, and `Literary`.

**Q6. Why are the Dictate or Listen buttons hidden in some browsers?**  
Voice input and speech playback rely on browser Web Speech APIs (`SpeechRecognition` and `speechSynthesis`). Using a modern Chromium-based browser (Chrome or Edge) over HTTPS or `localhost` provides full support.

**Q7. How can I run the automated tests and checks locally?**  
Run `npx tsx --test src/lib/providerRouting.test.ts src/lib/apiError.test.ts` for unit tests, `npm run lint` for TypeScript checks, and `npm run build` to verify the production bundle.

---

## 9. License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for full details.
