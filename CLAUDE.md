# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"黑马记账" (Heima Jizhang) is a personal expense tracking desktop application built with Electron + Vue 3. It lets users record income/expenses, browse bills, view statistics with charts, and manage categories.

## Tech Stack

- **Desktop shell**: Electron 32 (main process in `electron/`)
- **Frontend**: Vue 3 + Composition API (`<script setup>`)
- **State management**: Pinia
- **Routing**: Vue Router 5 (hash mode for Electron compatibility)
- **Database**: SQLite via better-sqlite3 (runs in Electron main process)
- **Charts**: ECharts 6 (pie chart + line chart on Stats page)
- **CSS**: Tailwind CSS 4 (Vite plugin), plus scoped CSS in `.vue` files
- **Build**: Vite 8 (CJS config), electron-builder for packaging

## Running the App

```bash
cd electron-app

# Install dependencies
npm install

# Start dev server (Vite + Electron concurrently)
npm run electron:dev

# Build production bundle + Electron app
npm run electron:build
```

## Architecture

### Process Model

```
┌─────────────────┐         IPC (sendSync/returnValue)        ┌──────────────────┐
│  Renderer       │ ◄──────────────────────────────────────► │  Main            │
│  (Vue 3 + Vite) │                                          │  (Electron)      │
│                 │                                          │                  │
│  src/           │                                          │  electron/       │
│  ├── main.js    │                                          │  ├── main.cjs     │
│  ├── App.vue    │                                          │  ├── preload.cjs  │
│  ├── views/     │                                          │  └── db.cjs       │
│  ├── stores/    │                                          │                  │
│  │   └── bill.js│                                          │  ┌─────────────┐  │
│  └── utils/     │                                          │  │ better-sqlite3│  │
│      └── db.js  │                                          │  └─────────────┘  │
└─────────────────┘                                          └──────────────────┘
```

- **Main process** (`electron/main.cjs`): Creates the BrowserWindow, loads the Vite dev server URL or built dist, and registers IPC handlers for all database operations.
- **Preload** (`electron/preload.cjs`): Exposes `window.db` (sync IPC bridge) and `window.api` to the renderer via `contextBridge`.
- **Renderer** (`src/`): Vue SPA with Pinia store, Vue Router, and 5 view components.

### Database Layer

- `electron/db.cjs`: All SQLite operations run in the **main process** using `better-sqlite3`. Tables: `bills` and `categories`. Uses parameterized queries (`?` placeholders).
- `src/utils/db.js`: Thin wrapper in the renderer that calls `window.db.*` via the preload bridge.
- All IPC is **synchronous** (`sendSync` / `returnValue`) — matches the mental model of direct function calls but blocks the renderer thread during DB operations.

### State Management

`src/stores/bill.js` (Pinia store `useBillStore`):
- **State**: `bills` (ref array), `categories` (ref array), `currentMonth` (ref YYYY-MM), `loading`, `dbError`
- **Computed**: `monthIncome`, `monthExpense` (call `dbGetMonthSummary` via IPC), `todaySummary` (filters `bills` in memory)
- **Methods**: `loadBills()`, `addBill()`, `updateBill()`, `deleteBill()`, `switchMonth()`, `loadCategories()`, `formatMoney()`

### Routing

Hash mode (`createWebHashHistory`). Routes: `/home`, `/add`, `/list`, `/stats`, `/settings`, `/snake` (bonus snake game).

### Key Patterns to Follow

1. **Adding a new page**: Create `src/views/XXX.vue`, add route in `src/router/index.js`, add nav item in `src/App.vue`'s `navItems` array.
2. **Adding a DB operation**: Implement in `electron/db.cjs`, register IPC handler in `electron/main.cjs`, expose via `electron/preload.cjs`, call from `src/utils/db.js`, use in Pinia store.
3. **All Chinese**: UI text, comments, and strings are in Simplified Chinese. Don't introduce English UI text.
4. **No unit tests exist yet**: The project has no test framework (no vitest, jest, mocha, etc.). Tests would need to be set up from scratch.
5. **Vite config is CJS** (`vite.config.cjs`) because of Electron/Node module resolution issues in this project.
