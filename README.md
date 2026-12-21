<h1 align="center">TransFlowStudio</h1>

<p align="center">
  <strong>Precision Language Translation Studio</strong>
</p>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5%2B-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white" alt="Vite" /></a>
  <a href="https://expressjs.com/"><img src="https://img.shields.io/badge/Express-Backend-000000?logo=express&logoColor=white" alt="Express" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT" /></a>
</p>

<p align="center">
  <em>A modern, dual-pane AI language translation studio built for accuracy, speed, and privacy. Powered by zero-cost OpenRouter models with multi-layer automatic failover, one-click grammar repair, voice dictation, speech playback, and browser-local archiving across 42 languages.</em>
</p>

---

## 📑 Table of Contents

| No. | Section | What You'll Learn | Quick Jump |
| :---: | :--- | :--- | :---: |
| **01** | 🌟 **Introduction** | Why TransFlowStudio exists, core design goals, and privacy-first architecture | [Jump](#-introduction) |
| **02** | 🚀 **Project Overview** | Core capabilities: 42 languages, sentence repair, free routing, failover & BYOK | [Jump](#-project-overview) |
| **03** | 🔄 **Complete Workflow Diagram** | End-to-end Mermaid architecture diagram & step-by-step request lifecycle | [Jump](#-complete-workflow-diagram) |
| **04** | 🧰 **Tech Stack** | Frontend, backend, AI/translation providers, and browser APIs used | [Jump](#-tech-stack) |
| **05** | ⚡ **Quick Start** | Prerequisites, installation, `.env` setup, dev/prod commands & npm scripts | [Jump](#-quick-start) |
| **06** | 🧩 **Workspace Guide: Features & Buttons** | Every button, toggle, modal & shortcut across Landing, Sidebar, Editor & History | [Jump](#-workspace-guide-features--buttons) |
| **07** | 📁 **Project Structure** | Complete directory & file breakdown of the codebase | [Jump](#-project-structure) |
| **08** | 🔧 **Troubleshooting** | Common API key, rate-limit, timeout, voice, clipboard & file-upload fixes | [Jump](#-troubleshooting) |
| **09** | 📄 **License** | MIT License information and usage terms | [Jump](#-license) |

---

## 🌟 Introduction

**TransFlowStudio** (*Verba*) solves two everyday problems in AI-powered translation: **unpredictable free-tier downtime** and **messy, unedited source text**.

Instead of relying on a single endpoint or exposing API secrets in client code, TransFlowStudio routes requests through a dedicated Express proxy that:
- Dynamically fetches verified **zero-cost (`:free`) OpenRouter text models** and refreshes the catalog every 10 minutes.
- Protects input text with strict `<source_text>` prompt-isolation tags so LLMs translate literally instead of answering questions as a chatbot.
- Lets you **fix grammar, spelling, and punctuation in one click** before translating, complete with instant **Undo**.
- Keeps your translation history, saved phrasebooks, preferences, and optional personal OpenRouter key privately inside your browser's `localStorage`.

---

## 🚀 Project Overview

| Capability | Details |
| :--- | :--- |
| **42 Supported Languages** | Covers Popular, South Asian (including Hindi & Romanized Hinglish), European, East & Southeast Asian, and Middle Eastern/African locales with automatic **Auto-detect** and **RTL** layout support (Arabic, Urdu, Hebrew, Persian). |
| **One-Click Sentence Repair** | Proofreads grammar, spelling, capitalization, and punctuation in the source language via `/api/fix-sentence` with a one-click **Undo** banner. |
| **Zero-Cost Model Routing** | Restricts requests to `openrouter/free` and verified `$0` prompt/completion OpenRouter models with live context-window & token-usage tracking. |
| **3-Layer Automatic Failover** | Seamlessly fails over from OpenRouter free models -> **Google Gemini (`gemini-2.5-flash`)** (if `GEMINI_API_KEY` is configured) -> **Google Neural Translate** / **LanguageTool** so translations stay reliable even under heavy rate limits. |
| **Multi-Modal Input & Output** | Type, paste from clipboard, dictate with your microphone (Web Speech API), import `.txt` / `.md` / `.csv` / `.srt` files (up to 15,000 chars), listen via Text-to-Speech, view phonetic pronunciation, or export `.txt` / `.csv`. |
| **Bring Your Own Key (BYOK)** | Use the server-configured `OPENROUTER_API_KEY` or add your personal `sk-or-v1-...` key in the sidebar (stored in browser `localStorage` and forwarded via `X-OpenRouter-Api-Key`). |
| **Daylight & Twilight Themes** | Switch anytime between the warm Porcelain **Light** theme and starry **Dark** (*Twilight Dusk*) mode. |

---

## 🔄 Complete Workflow Diagram

### 🧩 End-to-End Request & Failover Architecture

```mermaid
flowchart LR
    subgraph Client["Client Browser (React 19 + Vite + Tailwind v4)"]
        A["Multi-Modal Input<br/>Type · Paste · Dictate · File Import"] --> B["Source Editor<br/>(Max 15,000 chars · RTL aware)"]
        B -->|"Click 'Fix sentence'"| C["Pre-Processor Request<br/>POST /api/fix-sentence"]
        B -->|"Translate / Ctrl+Enter / Auto"| D["Translation Request<br/>POST /api/translate"]
        F2["Output Pane<br/>Translation · Pronunciation · TTS · Copy · Export"] --> G["Local Vault (localStorage)<br/>History (200 max) · Saved · Token Meter"]
    end

    subgraph Server["Express Security Proxy (server.ts)"]
        P1["Validation & Rate Limiter<br/>40 req/min per IP · 100 KB limit"]
        P2["In-Memory LRU Cache<br/>30 min TTL · 400 entries"]
        P3["Prompt Isolation & Allowlist<br/>&lt;source_text&gt; wrap · :free check"]
        C --> P1
        D --> P1
        P1 --> P2
        P2 -->|"Cache Hit"| F2
        P2 -->|"Cache Miss"| P3
    end

    subgraph TranslationChain["3-Layer Translation Failover"]
        T1["Layer 1: OpenRouter Free Models<br/>Selected model -> openrouter/free failover"]
        T2["Layer 2: Gemini 2.5 Flash<br/>(Optional server GEMINI_API_KEY)"]
        T3["Layer 3: Google Neural Translate<br/>Chunked MT + Transliteration fallback"]
        P3 -->|"Translate"| T1
        T1 -->|"429 / 502 / Chat Leak"| T2
        T2 -->|"Unavailable / Unset"| T3
    end

    subgraph FixChain["3-Layer Sentence Fix Failover"]
        X1["Layer 1: OpenRouter Free Models"]
        X2["Layer 2: Gemini 2.5 Flash"]
        X3["Layer 3: LanguageTool API<br/>+ Informal English Pre-Fixes"]
        P3 -->|"Fix Sentence"| X1
        X1 -->|"429 / 502"| X2
        X2 -->|"Unavailable / Unset"| X3
    end

    T1 -->|"Success"| F2
    T2 -->|"Success"| F2
    T3 -->|"Success"| F2
    X1 -->|"Fixed Text + Undo Snapshot"| B
    X2 -->|"Fixed Text + Undo Snapshot"| B
    X3 -->|"Fixed Text + Undo Snapshot"| B
```

### 🔍 How Data Flows Step-by-Step

1. **Input Capture**: Enter text manually, paste via clipboard, dictate using your browser microphone, or import a `.txt`, `.md`, `.csv`, or `.srt` file (up to 15,000 characters).
2. **Optional Grammar Repair**: Clicking **Fix sentence** sends the source text to `POST /api/fix-sentence`. Your original draft is cached so you can restore it in one click with **Undo**.
3. **Proxy Validation & Caching**: `POST /api/translate` enforces per-IP rate limiting (40 requests/minute), validates language codes and the free-model allowlist, and checks a 30-minute in-memory LRU cache to avoid redundant API calls.
4. **Prompt Isolation & Multi-Layer Failover**: Text is wrapped in `<source_text>` tags with strict non-conversational instructions. If OpenRouter free models hit rate limits or return a suspicious chatbot-style reply (`isSuspiciousLLMTranslation`), the server automatically fails over to Gemini 2.5 Flash (if configured) and then Google Neural Translate.
5. **Output & Local Archiving**: The translated text, detected language badge, phonetic pronunciation (for non-Latin scripts up to 600 chars), and token metrics appear in the output pane and are archived privately in `localStorage`.

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons (`lucide-react`) |
| **Backend** | Node.js, Express 4, TypeScript (`tsx` in dev, `node` in production), `dotenv` |
| **AI & Translation Providers** | OpenRouter Chat Completions & Live Models API (`openrouter/free` & `:free` allowlist), Google Gemini (`gemini-2.5-flash`), Google Neural Translate fallback, LanguageTool proofreading fallback |
| **Browser APIs & Storage** | Web Speech API (`SpeechRecognition` / `speechSynthesis`), Clipboard API, FileReader API, `localStorage` |

---

## ⚡ Quick Start

### 📋 Prerequisites

- **Node.js** v18 or higher (or **Bun**)
- An **OpenRouter API key** (free account at [openrouter.ai](https://openrouter.ai)) — configured either in `.env` on the server or directly inside the app's sidebar **OpenRouter Key** modal.

### 📦 Installation

```bash
# 1. Clone the repository
git clone https://github.com/dipzz0/TransFlowStudio.git
cd TransFlowStudio

# 2. Install dependencies
npm install
# or using Bun:
# bun install
```

### 🔐 Environment Configuration

Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your configuration (keep `.env` private — it is excluded by `.gitignore`):

```env
PORT=3000
OPENROUTER_API_KEY="your_openrouter_api_key_here"
GEMINI_API_KEY="optional_gemini_api_key_for_layer2_fallback"
APP_URL="http://localhost:3000"
```

> **Note:** Even if `OPENROUTER_API_KEY` is left blank in `.env`, users can still enter their own OpenRouter key inside the workspace sidebar (**OpenRouter Key**). Adding `GEMINI_API_KEY` is optional and enables Layer 2 failover.

### 🚀 Running the Application

**Development Mode (Express + Vite HMR):**

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

**Production Build & Start:**

```bash
# Build frontend bundle into dist/
npm run build

# Start production server
NODE_ENV=production npm start
```

### 📜 Available npm Scripts

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `tsx server.ts` | Starts the Express backend with Vite middleware & Hot Module Replacement. |
| `npm run build` | `vite build` | Compiles the React frontend into `dist/`. |
| `npm start` | `node server.ts` | Runs the server (serves `dist/` when `NODE_ENV=production`). |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript type-checking without emitting files. |
| `npm run clean` | `rm -rf dist server.js` | Cleans build output artifacts. |

---

## 🧩 Workspace Guide: Features & Buttons

TransFlowStudio consists of two main experiences: the **Landing Page** (with an embedded interactive live demo) and the full-screen **Studio Workspace**.

### 🌐 1. Landing Page (`/` Initial Surface)

| Element / Button | Location | Function |
| :--- | :--- | :--- |
| **Brand Wordmark (`TF TransFlowstudio`)** | Floating top pill header | Scrolls back to the top of the landing page. |
| **Nav Links (`Demo`, `Capabilities`, `Workflow`, `Advantages`, `About`)** | Floating top pill header | Smooth-scrolls to the corresponding section on the landing page. |
| **`Guide` Button** | Floating top pill header / Footer | Opens the **User Guide & API Setup** modal with step-by-step OpenRouter setup instructions. |
| **`Light` / `Dark` Toggle** | Top header & Footer | Switches between Porcelain Daylight (`light`) and Midnight Twilight (`dark`) themes. |
| **`Open Workspace` (Arrow Button / CTA)** | Header, Hero, Demo bar | Transitions into the full-screen Workspace with the sliding sidebar. |
| **`See how it works`** | Hero section | Scrolls smoothly to the interactive **System Blueprint** architecture diagram. |
| **Demo Snippet Pills** (`Product update (EN -> HI)`, `Fix broken English`, `Hindi to English (HI -> EN)`) | Above Interactive Demo | Pre-fills the live workspace with realistic test text and switches languages automatically. |
| **System Blueprint Stage Tabs** (`01 Inputs` – `05 Output`) | Workflow section | Highlights each architectural layer and displays its technical summary and API route. |
| **`Privacy Policy` & `Terms & Conditions`** | Footer | Opens the legal documentation modal. |

---

### 🧭 2. Workspace Left Sidebar & Top Navigation Bar

| Element / Button | Location | Function |
| :--- | :--- | :--- |
| **`TF TransFlowstudio` / `Back to Home`** | Sidebar top / bottom nav | Returns to the Landing Page without losing your local history or draft. |
| **Sidebar Toggle (`PanelLeftClose` / `PanelLeftOpen` / Edge Tab)** | Sidebar header, top-left bar, and left screen edge | Slides the 240px navigation drawer open or closed on desktop and mobile. |
| **`Translator`** | Sidebar navigation | Opens the dual-pane translation studio. |
| **`History`** | Sidebar navigation | Opens all locally archived translations (up to 200 recent entries) with an entry count badge. |
| **`Saved`** | Sidebar navigation | Opens only your bookmarked phrasebook translations with a saved count badge. |
| **`OpenRouter Key`** | Sidebar tools | Opens the **Custom OpenRouter API Key** modal to add, view/hide (eye toggle), update, or delete (with confirmation) your personal `sk-or-v1-...` key. Shows a green `Active` badge when set. |
| **`Guide & API Setup`** | Sidebar tools | Opens the built-in usage and API key setup modal. |
| **Workspace Summary** | Sidebar footer | Displays live totals for **Words translated** and **Saved phrases**. |
| **`Light` / `Dark` Switch** | Sidebar footer & Top bar | Toggles Light/Dark theme across the entire app. |
| **Model Selector Dropdown** | Top header bar | Selects which OpenRouter free model to use (e.g., `Auto Free Router` or specific `:free` models), showing provider, context limit, and tokens used/remaining per model. |
| **`New translation` / `Open translator`** | Top-right primary button | Clears current text, translation output, and active requests to start fresh (or switches back to Translator when viewing History/Saved). |

---

### 📝 3. Translator Workbench (Dual-Pane Editor)

#### 🔤 Language Header Bar
| Button / Control | Function |
| :--- | :--- |
| **Source Language Picker** | Opens a searchable, keyboard-navigable (`↑`/`↓`/`Enter`) dropdown of **42 languages** grouped by region, plus **Auto-detect**. Shows `Auto (<Detected Language>)` once detected. |
| **Source Quick-Switch Tabs (`Auto` + 3 Recent)** | One-click access to `Auto` and your 3 most recently used source languages. |
| **Swap Button (`⇄`)** | Swaps source and target languages. If a translation result exists, moves the translated text into the source box and immediately re-translates back. |
| **Target Language Picker & Quick-Switch Tabs** | Choose the output language from 42 locales or switch quickly among your 3 recent target languages (automatically re-translates if text is present). |

#### 📥 Source Input Pane (Left)
| Button / Control | Function |
| :--- | :--- |
| **Source Textarea** | Supports up to **15,000 characters**, automatic RTL text direction for Arabic/Urdu/Hebrew/Persian, and `Ctrl + Enter` (`⌘ + Enter` on Mac) to translate immediately. |
| **Clear (`×`) Button** | Clears the source text, resets output/errors, and stops active microphone dictation if running. |
| **`Import`** | Imports plain-text files (`.txt`, `.md`, `.csv`, `.srt`, up to 100 KB / 15,000 characters) directly into the source pane. |
| **`Paste`** | Reads text from your clipboard and inserts it into the source editor. |
| **`Dictate` / `Listening...`** | Uses the browser's Web Speech API (`SpeechRecognition`) to transcribe spoken audio in the selected/detected language (shown in supported browsers). |
| **`Fix sentence`** | Sends source text to `/api/fix-sentence` to correct grammar, spelling, and punctuation in the same language. Displays a summary banner with a one-click **`Undo`** button to revert. |
| **Word & Character Counter** | Live display of word count and `characters / 15,000` (highlights in crimson when exceeding 90% capacity). |

#### 📤 Target Output Pane (Right)
| Button / Control | Function |
| :--- | :--- |
| **Translated Output & Pronunciation** | Displays the translated text (with RTL support) and, for non-Latin scripts on inputs up to 600 characters, a **Pronunciation** (Latin transliteration) section below. |
| **`Retry`** *(on error)* | Re-runs the failed translation request when an upstream timeout or transient error occurs. |
| **`Copy`** | Copies the translated text to your clipboard and shows a `Copied` confirmation. |
| **`Listen` / `Stop`** | Uses browser Text-to-Speech (`speechSynthesis`) to read the translated output aloud in the target locale (shown in supported browsers). |
| **`Save` / `Saved`** | Bookmarks or un-bookmarks the current translation into your **Saved** phrasebook. |
| **`Export`** | Downloads the translated output as `transflowstudio-translation-<targetLang>.txt`. |
| **Output Metrics** | Displays target word count and total tokens used for that translation (`<N> words · <N> tok`). |

#### 🔧 Bottom Action Strip
| Button / Control | Function |
| :--- | :--- |
| **`Auto-translate` Checkbox** | When enabled, automatically triggers translation 550 ms after you stop typing. |
| **Model Token Meter & `Reset`** | Shows the active model name, progress bar, `used / left (context)` token counters, hover breakdown (input vs. output tokens), and a **`Reset`** button to clear that model's local counter. |
| **`Translate` Button** | Runs the translation immediately for the current source text, languages, and selected model. |

---

### 📚 4. History & Saved Views

| Button / Control | Function |
| :--- | :--- |
| **Search Input & Clear (`×`)** | Filters entries in real time by source text, translated text, or target language name. |
| **Target Language Filter Dropdown** | Narrows records to a specific target language (`All target languages` or any language present in your history). |
| **`Export CSV`** | Downloads the currently filtered records as a spreadsheet-safe `.csv` file (with formula-injection escaping). |
| **`Clear unsaved`** *(History view only)* | Prompts for confirmation (`Confirm clear` / `Cancel`), then removes all non-bookmarked entries while preserving **Saved** phrases. |
| **`Open` (per card)** | Loads the record's source text, translated text, languages, and tone back into the Translator workspace. |
| **Card Action Icons (`Copy`, `Bookmark`, `Trash`)** | Copies the translation, toggles Saved status, or deletes that single entry. |

---

## 📁 Project Structure

```text
TransFlowStudio/
├── index.html                              # HTML entry point & Google Fonts (DM Sans, Plus Jakarta Sans, IBM Plex Mono, Dancing Script)
├── package.json                            # Dependencies & npm scripts
├── tsconfig.json                           # TypeScript configuration
├── vite.config.ts                          # Vite + Tailwind v4 configuration
├── server.ts                               # Express server, API proxy (/api/status, /api/translate, /api/fix-sentence) & failover chains
├── .env.example                            # Safe template for environment variables (no secrets)
├── .gitignore                              # Excludes node_modules, dist, .env*, logs, and internal artifacts
├── LICENSE                                 # MIT License
├── README.md                               # Project documentation
└── src/
    ├── main.tsx                            # React 19 root mount
    ├── App.tsx                             # Top-level state orchestrator (landing/workspace routing, theme, history, API calls)
    ├── index.css                           # Tailwind v4 theme tokens & Twilight Dusk dark background styles
    ├── types/
    │   └── translation.ts                  # TypeScript interfaces (TranslationResult, TranslationRecord, OpenRouterModel, etc.)
    ├── data/
    │   └── languages.ts                    # 42 language definitions, RTL flags, tones, default free models, & sample prompts
    ├── lib/
    │   ├── api.ts                          # Client fetch wrappers with timeout, abort support & custom API key header forwarding
    │   └── storage.ts                      # localStorage persistence for preferences, history, token usage & custom OpenRouter key
    └── components/
        ├── LandingPage.tsx                 # Editorial landing page, live demo, timeline & scroll-linked showcase
        ├── WorkflowArchitectureDiagram.tsx # Interactive SVG system blueprint diagram
        ├── Sidebar.tsx                     # Sliding drawer navigation, workspace metrics & OpenRouter Key manager modal
        ├── TranslatorWorkspace.tsx         # Dual-pane editor, language bars, dictation, fix-sentence, TTS, export & token meter
        ├── LanguagePicker.tsx              # Searchable, keyboard-accessible 42-language portal dropdown
        ├── ModelSelector.tsx               # Free OpenRouter model picker with context & usage display
        ├── HistoryView.tsx                 # Searchable local archive, saved phrasebook & CSV exporter
        ├── GuideModal.tsx                  # In-app usage & OpenRouter API key setup guide
        └── LegalModal.tsx                  # Privacy Policy & Terms & Conditions modal
```

---

## 🔧 Troubleshooting

| Issue | Cause & Solution |
| :--- | :--- |
| **`OpenRouter key required for live translations` (`MISSING_API_KEY`)** | Neither `OPENROUTER_API_KEY` in `.env` nor a custom key in the sidebar is set. Either add `OPENROUTER_API_KEY` to `.env` and click **Recheck**, or open **Sidebar -> OpenRouter Key** and paste your `sk-or-v1-...` key. |
| **`OpenRouter rejected the API key` (`INVALID_API_KEY`)** | Verify your key starts with `sk-or-v1-`, has not been revoked on [openrouter.ai](https://openrouter.ai), and contains no extra whitespace. |
| **`Rate limit exceeded` (`429 RATE_LIMITED` / `UPSTREAM_RATE_LIMITED`)** | The Express proxy limits each IP to **40 requests/minute**, and OpenRouter free models have upstream per-minute/daily limits. Wait briefly and click **Retry**; if `GEMINI_API_KEY` is configured or Google Neural fallback is reachable, the server automatically fails over. |
| **Translation timed out (`504 TIMEOUT`)** | Free models under heavy load may exceed the request timeout (10–26 seconds depending on input length). Try switching to **Auto Free Router (`openrouter/free`)** in the Model Selector and click **Retry**. |
| **`Dictate` or `Listen` button is missing** | Your browser does not expose the Web Speech API (`SpeechRecognition` or `speechSynthesis`), or microphone permission was denied. Use a Chromium-based browser (Chrome/Edge) over `localhost` or HTTPS. |
| **`Paste` button shows clipboard permission error** | Some browsers block programmatic clipboard reads unless granted permission. Use `Ctrl + V` (Windows/Linux) or `⌘ + V` (macOS) directly inside the text box. |
| **File import rejected** | Only plain-text `.txt`, `.md`, `.csv`, and `.srt` files up to **100 KB** are supported. Larger texts are truncated to the **15,000-character** per-request limit. |

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for full details.
