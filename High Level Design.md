# High Level Design: Offline Project Execution Dashboard

## 1. System Overview

The Offline Project Execution Dashboard is an offline-first, local command center designed to act as an execution guide, task tracker, and risk management system for a freelance software engineer. It ensures rigorous process adherence via a multi-layer framework spanning sequential project phases and continuous lifecycle systems.

## 2. Architecture & Technology Stack

Given the offline-first requirement, performance constraints (<100ms load), and need for future persistence evolution (from JSON to SQLite), the following stack is recommended:

- **Frontend Framework**: **React + Vite**
  - **Why?** React provides excellent modularity for the Dashboard's component-driven architecture, while Vite ensures instant load times, fast hot-module-replacement (HMR), and a lightweight build process.
- **Styling Architecture**: **Tailwind CSS + Headless UI / Radix primitives**
  - **Why?** Simplifies the creation of a responsive, local, and professional-looking dashboard without the overhead of heavy component libraries.
- **State Management**: **Zustand**
  - **Why?** Lighter and less boilerplate than Redux, excellent for tracking phase statuses, task lists, and global UI state cleanly without prop drilling.
- **Data Persistence Strategy**:
  - **Version 1 (JSON)**: **IndexedDB via `Dexie.js`** or local storage synced seamlessly to a downloadable/importable `.json` file. `Dexie.js` acts as a robust wrapper around IndexedDB and handles asynchronous querying natively in the browser.
  - **Version 2 (SQLite)**: **Tauri**. Eventually wrapping the Vite+React application in Tauri will enable direct native filesystem access and SQLite usage using standard SQL adapters, with almost no changes to the React frontend layer.
- **Markdown Rendering**: **`react-markdown`**
  - **Why?** Crucial for rendering dynamic Guide content sourced directly from `FreelanceSoftwareProjectExecutionGuide.md`, task descriptions, and RAID logs. 

## 3. Core Modules & Data Flow

### 3.1. Overview Dashboard (The Command Center)
- **Role**: A view that aggregates state from across the application. 
- **Data Flow**: Subscribes to the central Zustand store to compute:
  - **Overall Phase Progress**: Current active phase percentage calculation. (Instantly falls back to a **Zero-Task State** where progress calculation relies 100% on static Checklist Completion if no custom tasks exist for that phase).
  - **Urgent Task Computation**: Derives phase tasks filtered by `status != 'DONE'` and where `dueDate <= today()`. These are then sorted to surface **Overdue** tasks first, followed by **Today's** tasks, secondarily ordered by strict `priority` (HIGH > MEDIUM > LOW).
  - **Top 3 Active Risks**: From the RAID log (prioritizing `CRITICAL` / `HIGH` severity).
  - **Incomplete Action Items**: Aggregated across all Client Communications.
  - **Pending Scope Management**: Change requests currently pending review.

### 3.2. Sequential Phase Implementation
- **Role**: Handles gating mechanics corresponding directly to the 5 lifecycle phases.
- **Task Prioritization & Time-Filtering**: 
  - **Time-Based Categorization**: The engine evaluates the `dueDate` of each `Task` against the local system clock to dynamically bucket them into `Overdue`, `Due Today`, and `Upcoming`.
  - **Sorting Rules**: Within the Dashboard and Phase views, tasks are sorted first by time-urgency (`Overdue` > `Due Today`), and then strictly by `priority` level (`HIGH` > `MEDIUM` > `LOW`). This enforces execution clarity and prevents the user from missing critical deadlines.
- **Task Creation Workflows**:
  - **Sequential Phases**: Users manually create ad-hoc tasks within the context of the globally Active Phase via the Phase UI module. These tasks are automatically assigned the active `phaseId` upon creation.
  - **Continuous Systems**: When a user identifies an "Action Item" within the Communication Tracker or logs a "Mitigation Action" in the RAID log, the system automatically spawns a standard `Task` entity in the background. This guarantees that action items from continuous workflows feed directly into the central task prioritization system and Dashboard views, preventing them from being isolated or forgotten in logs.
- **Phase Engine Logic & Progress Tracking**: 
  - **Phase Progress Calculation**: Progress is calculated dynamically as a combined percentage:
    1. **Checklist Completion (Primary Weight)**: Since static checklists are mandatory constraints for phase completion.
    2. **Task Completion (Secondary Weight)**: Based on dynamic user-created tasks. If there are no tasks, progress is driven purely by checklist items.
  - **State Updates**: Whenever a task or checklist item is toggled, an action is dispatched to the Zustand store. The store instantly recalculates the Phase Progress `%` and propagates the update to the Dashboard UI, storing it persistently.
  - **Phase Transitioning**: Verifies that all static checklist items for `Phase N` are `checked=true`. Upon validation (and user confirmation), the Zustand store fires a phase completion payload:
    1. Sets `Phase N.status = 'COMPLETED'` and permanently stamps `Phase N.completedAt = currentISODate()`.
    2. Unlocks `Phase N+1` by setting `status = 'ACTIVE'`.
    3. Mutates the global `Project.currentPhaseId = Phase N+1.id` to instantly shift dashboard visual dominance.
    *(An optional, warning-gated override may bypass validation if invoked by the user).*
  - **Guide Content & "Full Guide Access" Implementation**: 
    - **Storage & Mapping**: 
      1. **Summary Content**: Summarized phase objectives, actions, and frameworks (from `Summary Content Guide.md`) are mapped by `phaseId` and bundled statically as a JSON mapping or local constants. These render natively in the main phase view.
      2. **Full Unabridged Content**: The master guide (`FreelanceSoftwareProjectExecutionGuide.md`) is ingested and chunked/tokenized by section during the application build step and precisely mapped to each `phaseId`.
    - **Display Logic**: The UI presents the Summary Content initially. Clicking on this content triggers a dedicated full-screen overlay or modal (`<FullGuideOverlay />`) which instantly retrieves the unabridged long-form text bound to that specific `phaseId` and renders it via `react-markdown`, allowing deep reading without breaking execution flow.
  
### 3.3. Continuous Systems Module (RAID, Scope, Communication, Client Management)
- **Role**: Side-by-side or globally accessible panels tracking items irrespective of the current phase.
- **Data Flow**: Directly interacts with independent persistence collections (e.g., a `Risks` table, `Changes` table).
- **Client Management Guide Exception**: A distinct continuous panel that stores no persistence state. Instead, it reads the globally bundled master guide (`FreelanceSoftwareProjectExecutionGuide.md`) and aggressively renders the full "Client Management" text block as continuous, read-only knowledge without triggering a modal.

## 4. Sub-System Component Hierarchy

The UI will be fractured into primary regions emphasizing the "Current Phase is visually dominant" UX requirement.

```text
<AppLayout>
  <Sidebar>
    <NavigationLinks /> <!-- Phase List & Continuous Systems -->
    <GlobalProgressWidget />
  </Sidebar>
  <MainContent>
    <!-- Driven by React Router or State-Based View Switcher -->
    <PhaseView>
      <PhaseHeader status="..." progression="..." />
      <TwoColumnSplit>
         <!-- Left Column -->
         <EmbeddedKnowledgePanel source="..." />
         <!-- Right Column -->
         <TaskList dynamicTasks="..." />
         <MandatoryChecklist staticItems="..." />
      </TwoColumnSplit>
    </PhaseView>
    <!-- OR -->
    <ContinuousSystemView type="RAID/Scope/etc" />
  </MainContent>
</AppLayout>
```

## 5. Entity Data Model (v1 JSON / v2 SQLite mapping)

```typescript
type UUID = string;

interface Project {
  id: UUID;
  title: string;
  currentPhaseId: string; // Explicit state to enforce visual dominance and track the globally active phase
}

interface Phase {
  id: string; // e.g. "scoping", "planning"
  name: string;
  status: 'LOCKED' | 'ACTIVE' | 'COMPLETED';
  orderIndex: number;
  notes: string; // Markdown
  completedAt?: string;
}

interface Task {
  id: UUID;
  phaseId?: string; // Optional if derived outside a rigid phase
  sourceType: 'PHASE' | 'COMMUNICATION' | 'RAID'; // Origin tracking
  sourceId: string | UUID; // Links back to the specific Phase, LogEntry, or Risk
  title: string;
  description: string; // Markdown
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string; // ISO DateTime
  dueDate?: string;
}

interface ChecklistItem {
  id: UUID;
  phaseId: string;
  label: string;
  isCompleted: boolean;
}

interface Risk {
  id: UUID;
  title: string;
  description: string; // Markdown
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  type: 'RISK' | 'ACTION' | 'ISSUE' | 'DECISION'; // RAID
  mitigationPlan: string;
  status: 'OPEN' | 'MITIGATED' | 'CLOSED';
}

interface ScopeChange {
  id: UUID;
  description: string; // Markdown
  impact: 'TIME' | 'COST' | 'BOTH' | 'NONE';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

interface LogEntry {
  id: UUID;
  date: string; // ISO DateTime
  type: 'CALL' | 'UPDATE' | 'FEEDBACK';
  summary: string; // Markdown
  actionItems: UUID[]; // Auto-populated with UUIDs of Tasks spawned inline during log creation
}

interface Decision {
  id: UUID;
  title: string;
  context: string; // Markdown
  optionsConsidered: string; // Markdown
  finalChoice: string; // Markdown
  reasoning: string; // Markdown
  createdAt: string; // ISO DateTime
}
```

## 6. Offline Storage Architecture Details (IndexedDB + File System)

- **Application Load & Project Initialization Flow**:
  On startup, the system queries Dexie.js (IndexedDB) for an active `Project`. 
  - **No Project Found**: Routes the user to an `<InitialSetup />` UI component prompting for a Project Name. Upon submission, it rigorously bootstraps the database natively driven by the master markdown files.
    - **Seeding Strategy**: During the build step (or via a pre-launch script), `Summary Content Guide.md` is parsed into a structured `default-seeds.json` file. The local execution logic fetches this seed, creates the central `Project` entity, stamps the 4 structured `Phases` (mapped precisely from the markdown headers), and iteratively parses all `### **Mandatory Checklist**` bullet points into structured `ChecklistItem` rows linked to their respective `phaseId`s.
    - Phase 1 is aggressively defaulted to `ACTIVE` and the remaining are locked as `LOCKED`.
  - **Project Found**: Instantly hydrates the store and routes the user precisely to the main Dashboard Home.
- **Auto-Save Functionality**:
  The global store wraps CRUD actions in asynchronous Dexie calls. Whenever a task is toggled or text is input (debounced by 500ms), it persists instantly to IndexedDB ensuring zero data loss on crash.
- **Export/Import Mechanism**:
  Triggered via the **Data Management** footer in the global Sidebar. Applications can be exported to a single local JSON file via a button press. Similarly, an `<input type="file" />` mechanism gracefully accepts an imported payload into an atomic transaction. Instead of a destructive wipe, the transaction performs an "upsert": replacing or updating existing records in the Dexie database if their UUIDs strictly match the incoming payload, while inserting new records seamlessly. This guarantees absolute offline data portability and ad-hoc cross-device syncing without ever invoking a central server.
