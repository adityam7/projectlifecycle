# Agent Build Spec: Offline Project Execution Dashboard

> **Purpose**: This is a single-source specification for an AI coding agent to build the entire project from scratch. Every section is actionable. Follow the implementation order strictly.

---

## 1. Project Identity

- **Name**: Offline Project Execution Dashboard
- **Type**: Offline-first, single-user, browser-based React SPA
- **What it does**: A structured execution system for freelance software projects. It enforces phase-driven discipline (Scoping → Planning → Execution → Delivery), tracks tasks/risks/scope/communications, and embeds contextual guidance from a master project execution guide.
- **What it is NOT**: A generic task manager. It encodes real-world project lifecycle logic with mandatory checklists and gated phase transitions.

---

## 2. Tech Stack (Exact)

| Layer              | Technology                          | Version Guidance       |
| ------------------ | ----------------------------------- | ---------------------- |
| Build Tool         | Vite                                | Latest stable          |
| Framework          | React                               | 18+                    |
| Language           | TypeScript (strict mode)            | 5+                     |
| Styling            | Tailwind CSS                        | 3+                     |
| UI Primitives      | Radix UI or Headless UI             | Latest stable          |
| State Management   | Zustand                             | 4+                     |
| Data Persistence   | IndexedDB via Dexie.js              | Dexie 3+ / 4+         |
| Markdown Rendering | react-markdown                      | Latest stable          |
| Routing            | React Router (or state-based views) | 6+                     |
| IDs                | uuid (v4) or nanoid                 | Latest stable          |
| Fonts (self-hosted)| Space Grotesk, Inter, Manrope       | woff2 format, bundled  |

**No backend. No API calls. No internet dependency. Everything runs in the browser.**

---

## 3. Directory Structure

Create this exact structure. Every file listed here must exist.

```
project-root/
├── scripts/
│   └── build-seeds.js          # Node script: parses Summary Content Guide → default-seeds.json
├── public/
│   └── (static assets if any)
├── src/
│   ├── assets/
│   │   ├── fonts/              # Self-hosted woff2: SpaceGrotesk, Inter, Manrope (offline requirement)
│   │   ├── guide-content.json  # Full guide content chunked by phaseId (built manually or via script)
│   │   └── default-seeds.json  # OUTPUT of build-seeds.js (generated, not hand-written)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── MainPanel.tsx
│   │   │   └── TopNav.tsx
│   │   ├── dashboard/
│   │   │   ├── DashboardHome.tsx
│   │   │   ├── ProgressWidget.tsx
│   │   │   ├── UrgentTasksList.tsx
│   │   │   ├── RiskHighlights.tsx
│   │   │   ├── ActionItemsList.tsx
│   │   │   └── PendingScopeList.tsx
│   │   ├── phase/
│   │   │   ├── PhaseView.tsx
│   │   │   ├── PhaseHeader.tsx
│   │   │   ├── ChecklistView.tsx
│   │   │   ├── GuideContentPanel.tsx
│   │   │   └── FullGuideOverlay.tsx
│   │   ├── tasks/
│   │   │   ├── TaskList.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   └── TaskModal.tsx       # Create + Edit modal
│   │   ├── continuous/
│   │   │   ├── RAIDLog.tsx
│   │   │   ├── RiskModal.tsx
│   │   │   ├── ScopeManagement.tsx
│   │   │   ├── ScopeChangeModal.tsx
│   │   │   ├── CommunicationTracker.tsx
│   │   │   ├── LogEntryModal.tsx
│   │   │   ├── DecisionLog.tsx
│   │   │   ├── DecisionModal.tsx
│   │   │   ├── ClientManagementGuide.tsx
│   │   │   └── ActionItemSpawner.tsx
│   │   ├── settings/
│   │   │   └── DataManagementModal.tsx
│   │   └── shared/
│   │       ├── MarkdownRenderer.tsx  # Wrapper around react-markdown
│   │       ├── ErrorBoundary.tsx
│   │       ├── Toast.tsx
│   │       └── ConfirmDialog.tsx
│   ├── store/
│   │   ├── rootStore.ts
│   │   ├── phaseSlice.ts
│   │   ├── taskSlice.ts
│   │   ├── riskSlice.ts
│   │   ├── scopeSlice.ts
│   │   ├── communicationSlice.ts
│   │   └── decisionSlice.ts
│   ├── db/
│   │   ├── dexie.ts              # Dexie schema definition
│   │   └── sync.ts               # Zustand ↔ IndexedDB sync middleware
│   ├── utils/
│   │   ├── dateUtils.ts          # Deadline tracking, urgent task sorting
│   │   ├── progress.ts           # Phase progress weighted formula
│   │   ├── backupUtils.ts        # Export/Import JSON handlers
│   │   └── ids.ts                # UUID generation wrapper
│   ├── types/
│   │   └── index.ts              # All TypeScript interfaces
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── vite.config.ts
└── index.html
```

---

## 4. Data Model (TypeScript Interfaces)

Place in `src/types/index.ts`. These are the exact shapes for both Zustand state and Dexie tables.

```typescript
export type UUID = string;

export interface Project {
  id: UUID;
  title: string;
  currentPhaseId: string;
}

export interface Phase {
  id: string;            // Semantic: "scoping", "planning", "execution", "delivery"
  name: string;
  status: 'LOCKED' | 'ACTIVE' | 'COMPLETED';
  orderIndex: number;    // 0, 1, 2, 3
  notes: string;         // Markdown-enabled
  completedAt?: string;  // ISO DateTime, set on completion
}

export interface Task {
  id: UUID;
  phaseId?: string;
  sourceType: 'PHASE' | 'COMMUNICATION' | 'RAID';
  sourceId: string | UUID;
  title: string;
  description: string;   // Markdown
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;     // ISO DateTime
  dueDate?: string;      // ISO DateTime (optional)
}

export interface ChecklistItem {
  id: UUID;
  phaseId: string;
  label: string;
  isCompleted: boolean;
}

export interface Risk {
  id: UUID;
  title: string;
  description: string;   // Markdown
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  type: 'RISK' | 'ACTION' | 'ISSUE' | 'DECISION';
  mitigationPlan: string;
  status: 'OPEN' | 'MITIGATED' | 'CLOSED';
}

export interface ScopeChange {
  id: UUID;
  description: string;   // Markdown
  impact: 'TIME' | 'COST' | 'BOTH' | 'NONE';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface LogEntry {
  id: UUID;
  date: string;          // ISO DateTime
  type: 'CALL' | 'UPDATE' | 'FEEDBACK';
  summary: string;       // Markdown
  actionItems: UUID[];   // UUIDs of spawned Task entities
}

export interface Decision {
  id: UUID;
  title: string;
  context: string;       // Markdown
  optionsConsidered: string; // Markdown
  finalChoice: string;   // Markdown
  reasoning: string;     // Markdown
  createdAt: string;     // ISO DateTime
}
```

---

## 5. IndexedDB Schema (Dexie.js)

Place in `src/db/dexie.ts`.

```typescript
import Dexie, { Table } from 'dexie';
import type { Project, Phase, Task, Risk, ChecklistItem, LogEntry, ScopeChange, Decision } from '../types';

export class DashboardDB extends Dexie {
  projects!: Table<Project, string>;
  phases!: Table<Phase, string>;
  tasks!: Table<Task, string>;
  risks!: Table<Risk, string>;
  checklists!: Table<ChecklistItem, string>;
  logEntries!: Table<LogEntry, string>;
  scopeChanges!: Table<ScopeChange, string>;
  decisions!: Table<Decision, string>;

  constructor() {
    super('ProjectExecutionDB');
    this.version(1).stores({
      projects: 'id',
      phases: 'id, orderIndex',
      tasks: 'id, phaseId, sourceType, sourceId, status, priority, dueDate',
      risks: 'id, severity, status, type',
      checklists: 'id, phaseId',
      logEntries: 'id',
      scopeChanges: 'id, status, impact',
      decisions: 'id, createdAt'
    });
  }
}

export const db = new DashboardDB();
```

---

## 6. Zustand Store Architecture

Use a single combined store created in `rootStore.ts` with domain slices merged via Zustand's slice pattern. Wrap all mutations in `try/catch` with Dexie calls.

### 6.1 Root Store (`store/rootStore.ts`)

Combine all slices into one `useStore` hook:

```typescript
import { create } from 'zustand';
// Import and merge all slices
// ...
export const useStore = create<RootState>()((...a) => ({
  ...createPhaseSlice(...a),
  ...createTaskSlice(...a),
  ...createRiskSlice(...a),
  ...createScopeSlice(...a),
  ...createCommunicationSlice(...a),
  ...createDecisionSlice(...a),
}));
```

### 6.2 Phase Slice (`store/phaseSlice.ts`)

**State**:
- `currentProject: Project | null`
- `phases: Phase[]`
- `checklists: ChecklistItem[]`

**Actions**:

| Action                | Behavior                                                                                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `loadInitialData()`   | Read all tables from Dexie. Hydrate Zustand state. Called on app boot and after import.                                                                      |
| `initializeProject(name)` | Fetch `default-seeds.json`. Create Project record. Seed 4 Phases (index 0 = ACTIVE, rest = LOCKED). Parse and seed all ChecklistItems. Call `loadInitialData()`. |
| `toggleChecklistItem(id, isCompleted)` | Update Dexie `checklists` table. Sync Zustand state.                                                                                                       |
| `completePhase(phaseId)` | Validate all checklists complete → set phase COMPLETED with `completedAt` → set next phase ACTIVE → update `project.currentPhaseId`. Rehydrate state.        |
| `updatePhaseNotes(phaseId, notes)` | Persist markdown notes for the phase to Dexie.                                                                                                              |

### 6.3 Task Slice (`store/taskSlice.ts`)

**State**:
- `tasks: Task[]`

**Actions**:

| Action                         | Behavior                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------- |
| `createTask(payload)`          | Generate UUID, set `createdAt`, write to Dexie, update Zustand.                                    |
| `updateTask(taskId, updates)`  | Partial update in Dexie and Zustand.                                                               |
| `deleteTask(taskId)`           | Remove from Dexie and Zustand.                                                                     |
| `updateTaskStatus(taskId, status)` | Shorthand for status-only update.                                                                |
| `spawnTaskFromCommLog(logId, title)` | Create a Task with `sourceType: 'COMMUNICATION'`, `sourceId: logId`. Patch the LogEntry's `actionItems` array with the new task UUID. |
| `spawnTaskFromRisk(riskId, title)` | Create a Task with `sourceType: 'RAID'`, `sourceId: riskId`.                                      |

### 6.4 Risk Slice (`store/riskSlice.ts`)

**State**: `risks: Risk[]`

**Actions**: `createRisk`, `updateRisk`, `deleteRisk`

### 6.5 Scope Slice (`store/scopeSlice.ts`)

**State**: `scopeChanges: ScopeChange[]`

**Actions**: `createScopeChange`, `updateScopeChange`, `deleteScopeChange`

### 6.6 Communication Slice (`store/communicationSlice.ts`)

**State**: `logEntries: LogEntry[]`

**Actions**: `createLogEntry`, `updateLogEntry`, `deleteLogEntry`

### 6.7 Decision Slice (`store/decisionSlice.ts`)

**State**: `decisions: Decision[]`

**Actions**: `createDecision`, `updateDecision`, `deleteDecision`

---

## 7. Core Algorithms (Implement Exactly)

### 7.1 Phase Progress Calculation (`utils/progress.ts`)

```typescript
export function calculatePhaseProgress(
  phaseId: string,
  checklists: ChecklistItem[],
  tasks: Task[]
): number {
  const phaseChecks = checklists.filter(c => c.phaseId === phaseId);
  const phaseTasks = tasks.filter(t => t.phaseId === phaseId);

  const checkVal = phaseChecks.length
    ? phaseChecks.filter(c => c.isCompleted).length / phaseChecks.length
    : 0;

  // Zero-Task State: 100% weight on checklists
  if (phaseTasks.length === 0) {
    return Math.round(checkVal * 100);
  }

  const taskVal = phaseTasks.filter(t => t.status === 'DONE').length / phaseTasks.length;

  // 70% Checklist, 30% Tasks
  return Math.round((checkVal * 0.7 + taskVal * 0.3) * 100);
}
```

### 7.2 Urgent Task Sorting (`utils/dateUtils.ts`)

```typescript
export function getPrioritizedUrgentTasks(tasks: Task[]): Task[] {
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const urgent = tasks.filter(
    t => t.status !== 'DONE' && t.dueDate && new Date(t.dueDate) <= endOfToday
  );

  return urgent.sort((a, b) => {
    const aOverdue = new Date(a.dueDate!) < startOfToday;
    const bOverdue = new Date(b.dueDate!) < startOfToday;
    if (aOverdue && !bOverdue) return -1;
    if (!aOverdue && bOverdue) return 1;

    const priorityWeight: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  });
}
```

### 7.3 Risk Sorting (for Dashboard Top 3)

Sort risks by severity: `CRITICAL > HIGH > MEDIUM > LOW`, filter by `status !== 'CLOSED'`, take top 3.

---

## 8. Export/Import System (`utils/backupUtils.ts`)

### 8.1 Export (`exportJSON`)

1. Read all 8 Dexie tables via `.toArray()`.
2. Assemble into a single JSON object: `{ projects, phases, tasks, risks, checklists, logEntries, scopeChanges, decisions }`.
3. Create a `Blob` with `application/json` type.
4. Trigger browser download as `ProjectBackup_YYYY-MM-DD.json`.

### 8.2 Import (`importJSON`)

1. Accept `.json` file via `FileReader`.
2. Parse and validate: confirm root keys exist (`projects`, `phases`, etc.).
3. Execute inside `db.transaction('rw', db.projects, db.phases, db.tasks, db.risks, db.checklists, db.logEntries, db.scopeChanges, db.decisions, async () => { ... })`.
4. For each table, call `bulkPut()` (upsert semantics — updates matching IDs, inserts new ones).
5. On success, call `loadInitialData()` to rehydrate Zustand.
6. On failure, transaction auto-aborts. Show error toast. No partial state corruption.

---

## 9. Seed Builder Script (`scripts/build-seeds.js`)

**Runs as**: `"preseed": "node scripts/build-seeds.js"` in `package.json` scripts. Also wire into `"predev"` and `"prebuild"`.

**Input**: A file called `Summary Content Guide.md` placed in the project root (or a configured path).

**Output**: `src/assets/default-seeds.json`

**Algorithm**:
1. Read `Summary Content Guide.md` via `fs.readFileSync`.
2. Extract 4 phases using regex: `/(?:## \*\*Phase \d+: )(.*?)\*\*/g`.
3. For each phase block, extract the mandatory checklist section: `/### \*\*Mandatory Checklist\*\*([\s\S]*?)(?:---|$)/`.
4. Split by newlines, filter lines starting with `- [ ] `, extract the label text.
5. Build a structured JSON:

```json
{
  "phases": [
    {
      "id": "scoping",
      "name": "Project Scoping & Validation",
      "orderIndex": 0,
      "checklist_bullets": [
        "PRD finalized",
        "Scope explicitly defined",
        "..."
      ]
    }
  ]
}
```

6. Write to `src/assets/default-seeds.json`.

**IMPORTANT**: If `Summary Content Guide.md` is not available at build time, create a hardcoded fallback `default-seeds.json` with the following 4 phases and their checklists:

**Phase 0 — Project Scoping & Validation**: PRD finalized, Scope explicitly defined, Out-of-scope documented, Edge cases reviewed, Client sign-off received.

**Phase 1 — Planning & Architecture**: Technical architecture documented, Sprint plan created, Risk assessment completed, Communication plan established, Development environment setup verified.

**Phase 2 — Execution**: All planned features implemented, Code review completed, Testing completed, Bug fixes verified, Performance benchmarks met.

**Phase 3 — Delivery & Handoff**: Final build deployed, Documentation completed, Client walkthrough conducted, Knowledge transfer done, Project retrospective completed.

---

## 10. Guide Content System

### 10.1 Summary Content (`assets/guide-content.json`)

Structure as a JSON object keyed by `phaseId`:

```json
{
  "scoping": {
    "summary": "Markdown string with objectives, key actions, common mistakes...",
    "fullGuide": "Full unabridged markdown content for this phase..."
  },
  "planning": { ... },
  "execution": { ... },
  "delivery": { ... },
  "client-management": {
    "fullGuide": "Full unabridged Client Management section..."
  }
}
```

**If the master guide markdown file is not provided**: Create placeholder content for each phase with realistic objectives, key actions, common mistakes, and decision frameworks relevant to freelance software development. Make it useful, not lorem ipsum.

### 10.2 Display Logic

- **Phase View**: Shows `summary` content inline via `<GuideContentPanel />`.
- **Full Guide**: Clicking opens `<FullGuideOverlay />` — a fixed, full-screen, scrollable z-50 overlay rendering `fullGuide` via `react-markdown`. Lock background scroll when open.
- **Client Management Guide**: A dedicated route/view that renders the full client management content directly (no summary state, no modal — just a read-only reference pane).

---

## 11. UI Specification

### 11.1 Navigation Sidebar

Persistent left sidebar containing:

```
[Dashboard]            ← Dashboard Home
[Phases]               ← Section header
  ├── Scoping          ← Phase nav items with status indicators
  ├── Planning
  ├── Execution
  └── Delivery
[Continuous Systems]   ← Section header
  ├── Risks
  ├── Scope
  ├── Communication
  ├── Decisions
  └── Client Guide
─────────────────────
[Settings & Data]      ← Footer: opens DataManagementModal
```

**Phase nav item behavior**:
- ACTIVE phase: visually prominent — `surface-container-highest` background, `primary` (#85adff) accent, Space Grotesk font weight
- COMPLETED phase: `secondary` (#69f6b8) checkmark icon, `on-surface-variant` text (muted but clickable)
- LOCKED phase: visible but grayed out — `on-surface-variant` at 40% opacity, pointer-events disabled

### 11.2 Dashboard Home View

Displays at-a-glance project status. Contains these widgets:

| Widget                   | Data Source                                                                 |
| ------------------------ | --------------------------------------------------------------------------- |
| Current Phase + Progress | Active phase name + `calculatePhaseProgress()` as percentage bar            |
| Urgent Tasks             | `getPrioritizedUrgentTasks()` — tasks due today or overdue                  |
| Top 3 Active Risks       | Risks filtered `status !== 'CLOSED'`, sorted by severity desc, limit 3      |
| Incomplete Action Items  | Tasks where `sourceType === 'COMMUNICATION'` and `status !== 'DONE'`        |
| Pending Scope Changes    | ScopeChanges where `status === 'PENDING'`                                   |

### 11.3 Phase View

Two-column layout:

**Left Column**:
- `<GuideContentPanel />` — summary markdown content
- Click-to-expand link → opens `<FullGuideOverlay />`
- `<PhaseHeader />` — phase name, status badge, progress percentage

**Right Column**:
- `<TaskList />` — dynamic tasks for this phase, with "Add Task" button
- `<ChecklistView />` — static checklist items with toggle checkboxes
- "Complete Phase" button — **only enabled when all checklist items are checked** (100% checkVal). Clicking triggers `completePhase()` with a confirmation dialog.

**Phase Notes**: An editable markdown textarea at the bottom. Auto-saves (debounced 500ms) to Dexie.

### 11.4 Continuous System Views

Each gets its own route/view:

**RAID Log** (`<RAIDLog />`):
- Filterable by `type` (Risk / Action / Issue / Decision)
- Sortable by `severity`
- Each item expandable to show description + mitigation plan (markdown)
- Inline `<ActionItemSpawner type="RAID" />` to create a Task from a risk

**Scope Management** (`<ScopeManagement />`):
- List of scope changes with status badges (Pending/Approved/Rejected)
- Create/edit via modal

**Communication Tracker** (`<CommunicationTracker />`):
- List of log entries sorted by date descending
- Each entry shows summary (markdown) and linked action items
- Inline `<ActionItemSpawner type="COMMUNICATION" />` to spawn tasks

**Decision Log** (`<DecisionLog />`):
- List of decisions sorted by `createdAt` descending
- Each expandable to show context, options, choice, reasoning (all markdown)

**Client Management Guide** (`<ClientManagementGuide />`):
- Read-only pane
- No forms, no state, no modals
- Renders full client management content from `guide-content.json`

### 11.5 Data Management Modal

Accessible from sidebar footer. Contains:
- **Export button**: Calls `exportJSON()`, triggers download immediately
- **Import input**: Styled file input (`accept=".json"`), processes via `importJSON()`
- Clear status feedback (success toast / error toast)

### 11.6 Task Modal (`<TaskModal />`)

Used for both creating and editing tasks. Fields:

| Field       | Type                                  | Required |
| ----------- | ------------------------------------- | -------- |
| Title       | Text input                            | Yes      |
| Description | Textarea (markdown)                   | No       |
| Status      | Select: TODO / IN_PROGRESS / DONE     | Yes      |
| Priority    | Select: LOW / MEDIUM / HIGH           | Yes      |
| Due Date    | Date input                            | No       |

When creating from a Phase view, `phaseId` is auto-assigned. `sourceType` defaults to `'PHASE'` and `sourceId` to the active phase ID.

### 11.7 ActionItemSpawner Component

Inline form that appears beneath log entries and risk items. Contains:
- Text input for task title
- Submit button
- On submit: dispatches `spawnTaskFromCommLog(sourceId, text)` or `spawnTaskFromRisk(sourceId, text)` based on `type` prop
- The spawned task's UUID is automatically patched back into the source entity

---

## 12. Application Boot Flow

```
App Mount
  │
  ├── Initialize Dexie database
  ├── Query db.projects.toArray()
  │
  ├── IF no project found:
  │     └── Render <InitialSetup />
  │           └── User enters project name → calls initializeProject(name)
  │                 ├── Fetch default-seeds.json
  │                 ├── Create Project record
  │                 ├── Seed 4 Phases (index 0 = ACTIVE, rest = LOCKED)
  │                 ├── Seed all ChecklistItems
  │                 └── Call loadInitialData() → route to Dashboard
  │
  └── IF project found:
        └── Call loadInitialData() → render Dashboard Home
```

---

## 13. Error Handling

| Scenario                  | Behavior                                                                                     |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| Dexie write failure       | Catch in slice action → show global error toast. Do not crash.                                |
| Storage quota exceeded    | Surface toast: "Storage full. Please export your data and clear space."                       |
| JSON import parse failure | Dexie transaction aborts automatically → toast "Import failed: invalid file." No partial state. |
| Missing default-seeds.json | React Error Boundary catches → shows "Build configuration error" message.                    |
| Corrupted Zustand state   | `loadInitialData()` always re-reads from Dexie, serving as the recovery mechanism.            |

---

## 14. Auto-Save Strategy

All Zustand actions that mutate data must:
1. Write to Dexie first (inside `try/catch`)
2. Then update Zustand state
3. For text inputs (notes, descriptions): debounce writes by 500ms

This ensures IndexedDB is always the source of truth and the UI is always consistent.

---

## 15. Design System: "Night Operations — The Mission Control Center"

This is NOT a generic dark theme. It is a high-precision cockpit aesthetic — authoritative, immersive, and technically superior. Every component must follow these rules exactly.

### 15.1 Color Tokens (Tailwind Custom Theme)

Define these as CSS custom properties in your global CSS and extend in `tailwind.config.js`:

```
Surface Hierarchy (backgrounds — use these instead of borders for separation):
  --surface:                   #060e20    (deep space base)
  --surface-container-lowest:  #070f22    (input field wells)
  --surface-container-low:     #091328    (secondary areas, sidebar)
  --surface-container:         #0f1930    (primary content blocks)
  --surface-container-high:    #141f38    (nested/lifted cards)
  --surface-container-highest: #192540    (active/selected states)
  --surface-variant:           #192540    (floating modals + backdrop-filter: blur(12px))
  --surface-tint:              #85adff    (ambient shadow tint)

Accent Palette:
  --primary:                   #85adff    (core action color — links, CTAs, active states)
  --primary-container:         #004397    (gradient target for CTA glows)
  --primary-fixed:             #d6e3ff    (text-only tertiary buttons)
  --on-primary:                #002d6b    (text on primary backgrounds)

  --secondary:                 #69f6b8    (success, positive, "system ready")
  --secondary-container:       #005236    (success chip backgrounds)
  --on-secondary:              #003822    (text on secondary containers)

  --tertiary:                  #ff6f7e    (risk, critical, warning)
  --error-container:           #93000a    (risk chip backgrounds)
  --on-error-container:        #ffdad6   (text on error containers)

Text Palette:
  --on-background:             #dee5ff    (primary text — NEVER use pure #FFF)
  --on-surface:                #dee5ff    (body text)
  --on-surface-variant:        #a3aac4    (secondary text, labels, timestamps)

Borders (emergency use only):
  --outline-variant:           #40485d    (use at 15% opacity ONLY — "Ghost Borders")
```

### 15.2 The "No-Line" Rule (CRITICAL)

**Prohibit 1px solid borders for structural sectioning.** Define boundaries exclusively through background color shifts between surface tiers.

To separate list items: use `spacing-4` (0.9rem) or `spacing-5` (1.1rem) vertical gaps, or subtle alternation between `surface-container` and `surface-container-high`. Never use `<hr>` or horizontal dividers.

If a border is absolutely required for accessibility (e.g., input focus ring), use `outline-variant` at **15% opacity** — a "Ghost Border". Never 100% opaque borders.

### 15.3 Typography

Load these fonts at build time (self-host or bundle — no runtime CDN fetches since the app is offline):

| Role                     | Font            | Usage                                                      |
| ------------------------ | --------------- | ---------------------------------------------------------- |
| Display & Headlines      | Space Grotesk   | Phase names, dashboard titles, status announcements. Use `display-lg` (3.5rem), tight letter-spacing. |
| Titles & Body            | Inter           | Section labels (`title-md` 1.125rem), body text (`body-md` 0.875rem). The primary workhorse font. |
| Labels & Metadata        | Manrope         | Timestamps, status tags, micro-copy (`label-sm` 0.6875rem). Use `on-surface-variant` color. |

**Hierarchy rules:**
- Light text on dark backgrounds requires slightly more letter-spacing than normal to prevent "haloing."
- Use 60–80% opacity on `on-surface` text for secondary information (natural visual hierarchy without a separate color).

### 15.4 Elevation & Depth

Depth is **atmospheric, not structural**. No standard drop shadows.

| Level | Surface Token                | Usage                              |
| ----- | ---------------------------- | ---------------------------------- |
| 0     | `surface`                    | Page background                    |
| 1     | `surface-container-low`      | Sidebar, background cards          |
| 2     | `surface-container`          | Primary content blocks             |
| 3     | `surface-container-high`     | Nested cards, lifted elements      |
| 4     | `surface-container-highest`  | Active/selected states             |

**Floating elements** (tooltips, modals): Use `surface-variant` + `backdrop-filter: blur(12px)`. For separation, use an **Ambient Shadow**: 32px blur, 8% opacity, tinted with `surface-tint`. Never use standard `box-shadow`.

### 15.5 Component Styling Rules

**Buttons:**
- **Primary**: `primary` background, `on-primary` text, `4px` border-radius. Apply a subtle `linear-gradient` from `primary` to `primary-container` for a "lit-from-within" tactical glow.
- **Secondary**: Transparent background, Ghost Border (15% `outline-variant`), `primary` text.
- **Tertiary**: Text-only, `primary-fixed` color.

**Status Chips (pill-shaped, fully rounded):**
- Success: `secondary-container` background, `on-secondary` text.
- Risk/Critical: `error-container` background, `on-error-container` text.
- Phase status: ACTIVE = `primary` tint, COMPLETED = `secondary` tint, LOCKED = `on-surface-variant` at reduced opacity.

**Input Fields:**
- Field well: `surface-container-lowest` background.
- Active/focus state: 1px Ghost Border of `primary` + subtle ambient glow.
- No visible border in default state.

**Checkboxes/Toggles:**
- "On" state: `secondary` (#69f6b8) — the "System Ready" green indicator.

**Cards:**
- No borders. Differentiate by surface tier (e.g., a card on `surface-container` sits on a `surface-container-low` parent).
- Active/selected cards shift to `surface-container-highest`.

**Modals/Overlays:**
- `surface-variant` background + `backdrop-filter: blur(12px)`.
- Ambient Shadow for separation.

**Progress Bars:**
- Track: `surface-container-low`.
- Fill: gradient from `primary` to `secondary` for positive progress. Animate width transitions.

### 15.6 Layout Principles

- **Intentional Asymmetry**: Break the standard "box-on-box" grid. Use breathing room and overlapping tonal layers to guide the eye.
- **Embrace negative space**: Allow large areas of `surface` (#060e20) to exist. High-end systems feel premium because they don't crowd.
- **Desktop-primary**: Responsive is acceptable but desktop is the primary target.
- **Current phase is visually dominant**: The active phase should command the viewport with larger typography and higher surface elevation.

### 15.7 Markdown Rendering Style

Use `react-markdown` with `@tailwindcss/typography`. Override the default prose styles to match the Night Operations palette:
- Prose text: `on-background` (#dee5ff)
- Prose headings: `on-background` with Space Grotesk font
- Prose links: `primary` (#85adff)
- Prose code: `surface-container-high` background, `primary-fixed` text
- Prose blockquotes: left border in `primary` at 30% opacity (exception to no-border rule for content formatting)

### 15.8 Do's and Don'ts Summary

**DO:**
- Use tonal surface shifts instead of borders
- Use `backdrop-filter: blur(12px)` for floating elements
- Use gradient CTAs (primary → primary-container)
- Let large dark areas breathe
- Use opacity (60–80%) for text hierarchy

**DON'T:**
- Use pure white (#FFFFFF) anywhere — use `on-background` (#dee5ff)
- Use standard drop shadows — use ambient glows or tonal shifts
- Use 1px solid borders for structure — use surface tier shifts
- Use horizontal dividers between list items — use vertical spacing
- Crowd the UI — negative space is intentional

---

## 16. Implementation Order

Follow this order strictly. Each step should result in a working (even if incomplete) application.

### Step 1: Project Scaffolding + Design System Foundation
- `npm create vite@latest` with React + TypeScript template
- Install all dependencies: `zustand`, `dexie`, `react-markdown`, `react-router-dom`, `tailwindcss`, `@radix-ui/react-dialog` (and other needed Radix primitives), `uuid`, `@tailwindcss/typography`
- Configure TypeScript strict mode, Vite
- **Tailwind + Design System setup**:
  - Define all color tokens from Section 15.1 as CSS custom properties in `src/index.css`
  - Extend `tailwind.config.js` to map every token (surfaces, accents, text) to Tailwind utilities
  - Self-host fonts: download Space Grotesk (display), Inter (body), Manrope (labels) as woff2 files into `src/assets/fonts/` and declare `@font-face` rules (no CDN — app is offline)
  - Configure Tailwind `fontFamily` to expose `font-display`, `font-body`, `font-label`
  - Override `@tailwindcss/typography` prose colors to match Night Operations palette (Section 15.7)
- Set up the directory structure

### Step 2: Types + Database
- Create `src/types/index.ts` with all interfaces
- Create `src/db/dexie.ts` with the Dexie schema
- Create `src/utils/ids.ts` with UUID generation helper

### Step 3: Seed Data
- Create `scripts/build-seeds.js` (or create `default-seeds.json` manually as hardcoded fallback)
- Create `src/assets/guide-content.json` with placeholder guide content for all 4 phases + client management
- Wire the preseed script into package.json

### Step 4: Zustand Store
- Implement all slices: phase, task, risk, scope, communication, decision
- Implement `rootStore.ts` combining all slices
- Every action: Dexie write first, then Zustand update, wrapped in try/catch

### Step 5: Utility Functions
- `utils/progress.ts` — `calculatePhaseProgress()`
- `utils/dateUtils.ts` — `getPrioritizedUrgentTasks()`
- `utils/backupUtils.ts` — `exportJSON()` and `importJSON()`

### Step 6: Layout Shell (Design System Applied)
- `<AppLayout />` with sidebar + main content area. Sidebar uses `surface-container-low`, main area uses `surface` base.
- `<Sidebar />` with navigation links (phases, continuous systems, footer). Nav items differentiate active/inactive via surface tier shifts (no borders).
- React Router setup with routes for: Dashboard, each Phase, RAID, Scope, Communication, Decisions, Client Guide
- Apply all Night Operations design tokens: surface hierarchy, typography scale, no-border rule, ambient depth
- Verify fonts load correctly offline (Space Grotesk, Inter, Manrope from local woff2 files)

### Step 7: Initial Setup Flow
- `<InitialSetup />` component — project name input → `initializeProject()`
- Boot flow logic in App.tsx: check for existing project → route accordingly
- Error boundary wrapping the setup flow

### Step 8: Dashboard Home
- `<DashboardHome />` with all 5 widgets
- Wire each widget to Zustand selectors
- Implement the derived computations (urgent tasks, top risks, etc.)

### Step 9: Phase Views
- `<PhaseView />` with two-column layout
- `<PhaseHeader />` with status + progress
- `<GuideContentPanel />` + `<FullGuideOverlay />`
- `<ChecklistView />` with toggle functionality
- "Complete Phase" button with validation + confirmation dialog
- Phase notes editor with debounced auto-save

### Step 10: Task System
- `<TaskList />`, `<TaskCard />`, `<TaskModal />`
- Create, edit, status toggle, delete
- Task sorting in phase views

### Step 11: Continuous Systems
- RAID Log with CRUD, filtering, severity sorting, ActionItemSpawner
- Scope Management with CRUD, status management
- Communication Tracker with CRUD, ActionItemSpawner
- Decision Log with CRUD
- Client Management Guide (read-only)

### Step 12: Data Management
- `<DataManagementModal />`
- Export button wired to `exportJSON()`
- Import input wired to `importJSON()`
- Success/error toasts

### Step 13: Polish + Design System Audit
- Loading states
- Empty states (no tasks yet, no risks logged, etc.)
- Toast notification system (use `surface-variant` + blur for toast container)
- Confirm dialogs for destructive actions (modal with `backdrop-filter: blur(12px)`)
- Keyboard accessibility basics
- **Design System Compliance Audit**: verify no 1px borders used for structure, no pure #FFF text, no standard drop shadows, all surfaces use correct tier tokens, fonts load offline, CTAs use gradient glow, chips are pill-shaped, progress bars use primary→secondary gradient

---

## 17. Key Constraints & Gotchas

1. **No internet**: The app must work completely offline. Do not fetch any external resources at runtime. All assets are bundled — including fonts (Space Grotesk, Inter, Manrope as woff2 files).
2. **Single project**: MVP supports only one project at a time. The `projects` table will have exactly one row.
3. **Phase gating is strict**: Users cannot interact with LOCKED phases. The "Complete Phase" button requires 100% checklist completion. An optional override with a warning dialog is acceptable.
4. **Action items flow into tasks**: When a user creates an action item in Communication Tracker or RAID Log, it MUST create a real `Task` entity that appears in the Dashboard and Phase views. These are not separate concepts.
5. **Markdown everywhere**: Phase notes, task descriptions, risk descriptions, scope change descriptions, log summaries, decision fields — all support markdown input and rendering.
6. **Dexie is the source of truth**: Zustand is a read cache. On any inconsistency, `loadInitialData()` from Dexie resolves it.
7. **No partial imports**: JSON import is atomic. If any part fails, the entire import rolls back.
8. **The `guide-content.json` and `default-seeds.json` are build-time assets**: They are not user-editable at runtime.

---

## 18. Acceptance Criteria (Verify These)

- [ ] First launch shows setup screen, entering a name bootstraps the project with 4 phases and all checklist items
- [ ] Dashboard shows current phase, progress %, urgent tasks, top risks, pending scope items, incomplete action items
- [ ] Phase progress formula works correctly: 70/30 checklist/task split when tasks exist, 100% checklist when no tasks
- [ ] Phase completion is blocked until all checklist items are checked
- [ ] Completing a phase sets it to COMPLETED, unlocks the next phase, shifts `currentPhaseId`
- [ ] Locked phases are visible but not interactable
- [ ] Tasks can be created, edited, and marked done within a phase
- [ ] RAID Log entries can be created with severity, filtered by type, sorted by severity
- [ ] Creating an action item from RAID or Communication Tracker spawns a real Task with correct `sourceType`
- [ ] Scope changes can be created and their status updated
- [ ] Communication log entries can be created with action items that spawn tasks
- [ ] Decisions can be logged with full context
- [ ] Client Management Guide renders read-only content
- [ ] Full Guide Overlay opens, renders markdown, and can be closed
- [ ] Export produces a valid JSON file containing all 8 tables
- [ ] Import loads a JSON file, upserts all data, and rehydrates the UI
- [ ] All data persists across browser refreshes (IndexedDB)
- [ ] No network requests are made at any point during runtime
- [ ] The app loads in under 100ms after initial build
- [ ] DESIGN: No 1px solid borders used for structural sectioning anywhere in the app
- [ ] DESIGN: No pure #FFFFFF text — all text uses `on-background` (#dee5ff) or `on-surface-variant` (#a3aac4)
- [ ] DESIGN: No standard box-shadows — floating elements use ambient glow (32px blur, 8% opacity) or tonal shifts
- [ ] DESIGN: All three fonts (Space Grotesk, Inter, Manrope) load correctly without internet
- [ ] DESIGN: Primary CTAs use gradient glow (primary → primary-container)
- [ ] DESIGN: Modals/overlays use backdrop-filter: blur(12px)
- [ ] DESIGN: Status chips are pill-shaped with correct semantic colors (success = secondary, risk = tertiary)
- [ ] DESIGN: List items separated by vertical spacing or tonal alternation, never horizontal dividers