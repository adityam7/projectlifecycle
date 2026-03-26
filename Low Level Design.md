# Low Level Design (LLD): Offline Project Execution Dashboard

## 1. Directory Structure

The Vite + React application utilizes a domain-driven folder structure targeting offline persistence and fast global re-renders.

```text
scripts/
└── build-seeds.js     # Node script parsing Summary Content Guide into DB seeds
src/
├── assets/            
│   ├── guide-content.json # Bundled mappings of FreelanceSoftwareProjectExecutionGuide.md
│   └── default-seeds.json # Output of build-seeds.js injected during build step
├── components/        
│   ├── layout/        # Sidebar, MainPanel, TopNav
│   ├── dashboard/     # ProgressWidgets, UrgentTasksList, RiskHighlights
│   ├── phase/         # PhaseHeader, ChecklistView, FullGuideOverlay
│   ├── tasks/         # TaskCard, TaskModal
│   └── continuous/    # RAIDLog, ScopeChanges, CommsTracker
├── store/
│   ├── rootStore.ts   # Central Zustand creation and middleware wrappers
│   ├── phaseSlice.ts  # Phase and Checklist state mutations
│   ├── taskSlice.ts   # Task CRUD + derived prioritization logic
│   ├── riskSlice.ts   # RAID log state and Risk mitigation logic
│   ├── scopeSlice.ts  # Scope change tracking and impact assessment
│   └── communicationSlice.ts # Communication logs and Action Item generation
├── db/
│   ├── dexie.ts       # Dexie.js Schema configuration
│   └── sync.ts        # Zustand -> IndexedDB sync middleware subscriptions
├── utils/
│   ├── dateUtils.ts   # Formatting and deadline tracking algorithms
│   └── progress.ts    # Weighted formula calculations
├── App.tsx
└── main.tsx
```

## 2. IndexedDB Schema (Dexie.js)

The local persistence layer strictly maps to the HLD's Data Model using Dexie.js wrappers for asynchronous data handling. By indexing specific fields, we ensure sub-100ms algorithmic queries even with large data sets.

```typescript
import Dexie, { Table } from 'dexie';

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

## 3. Zustand State & Action Contracts

The application state is consolidated and split into domain slices to prevent spaghetti logic. It features explicit mutation payload actions.

### 3.1. Phase & Checklist Slice
```typescript
interface PhaseSlice {
  currentProject: Project | null;
  phases: Phase[];
  checklists: ChecklistItem[];
  
  // Actions
  loadInitialData: () => Promise<void>;
  initializeProject: (projectName: string) => Promise<void>; // First-launch DB Bootstrapper
  toggleChecklistItem: (id: string, isCompleted: boolean) => Promise<void>;
  completePhase: (phaseId: string) => Promise<void>; 
}
```
**`initializeProject` Trigger Execution details**:
1. **Asset Retrieval**: Fetch `assets/default-seeds.json` (a pre-parsed JSON mapping derived directly from the headers and bullet points of `Summary Content Guide.md` during the build step).
2. **Project Initialization**: Execute `db.projects.add({ id: projectUUID, title: projectName, currentPhaseId: seeds.phases[0].id })`.
3. **Phase Seeding**: Map over `seeds.phases` to bulk inject the 4 native `Phase` records into `db.phases`. Systematically set index 0 to `{ status: 'ACTIVE' }` and indices 1-3 to `{ status: 'LOCKED' }`.
4. **Checklist Parsing & Seeding**: Iteratively map over `phase.checklist_bullets` from the seed object, transforming each raw markdown string into a standard `ChecklistItem` object (defaulting to `isCompleted: false`), and push via `db.checklists.bulkAdd()`.
5. **State Hydration**: Trigger `loadInitialData()` to sync Zustand state with Dexie and strictly command the router to render the dashboard view.

**`completePhase` Trigger Execution details**:
1. Filter `checklists` by `phaseId` and verify `.every(c => c.isCompleted)`.
2. Dexie Mutation: Execute `db.phases.update(phaseId, { status: 'COMPLETED', completedAt: new Date().toISOString() })`.
3. Locate active phase using `orderIndex + 1`. Update its status to `'ACTIVE'`.
4. Dexie Mutation: Execute `db.projects.update(projectId, { currentPhaseId: nextPhase.id })`.
5. Zustand Mutation: Rehydrate partial slices via synchronous calls, propagating phase transitions to `<Sidebar />` immediately.

### 3.2. Task Management Slice
```typescript
interface TaskSlice {
  tasks: Task[];
  
  // Actions
  createTask: (payload: Omit<Task, 'id' | 'createdAt'>) => Promise<Task>;
  updateTaskStatus: (taskId: string, status: Task['status']) => Promise<void>;
  spawnTaskFromCommLog: (logId: string, title: string) => Promise<string>; // Returns newly minted UUID
  spawnTaskFromRisk: (riskId: string, title: string) => Promise<string>; // Translates RAID action items into explicitly tracked Tasks
}
```

## 4. Derived Algorithm Implementation

### 4.1. Phase Progress Algorithm (Zero-Task Fallback)
Operates globally combining Tasks and Checklists arrays, executing inside the React render cycle or as a Zustand selector hook.

```typescript
function calculatePhaseProgress(phaseId: string, checklists: ChecklistItem[], tasks: Task[]): number {
  const phaseChecks = checklists.filter(c => c.phaseId === phaseId);
  const phaseTasks = tasks.filter(t => t.phaseId === phaseId);

  const checkVal = phaseChecks.length ? 
    (phaseChecks.filter(c => c.isCompleted).length / phaseChecks.length) : 0;

  if (phaseTasks.length === 0) {
    // 100% weight on checklists (Zero-Task State per PRD)
    return Math.round(checkVal * 100); 
  }

  const taskVal = phaseTasks.length ? 
    (phaseTasks.filter(t => t.status === 'DONE').length / phaseTasks.length) : 0;

  // 70% Checklist Weight, 30% Task Weight
  return Math.round((checkVal * 0.7 + taskVal * 0.3) * 100);
}
```

### 4.2. Urgent Task Sorting Algorithm (`utils/dateUtils.ts`)
Continuously feeds the "Tasks due today or overdue" widget on the Dashboard Home. To ensure optimal reusability across the Dashboard and Phase views, this algorithm is strictly abstracted into the shared utility layer.

```typescript
function getPrioritizedUrgentTasks(tasks: Task[]): Task[] {
  const today = new Date();
  today.setHours(23, 59, 59, 999); // End of today

  const activeTasks = tasks.filter(t => t.status !== 'DONE' && t.dueDate && new Date(t.dueDate) <= today);
  
  return activeTasks.sort((a, b) => {
    // 1. Time bucket evaluation
    const aIsOverdue = new Date(a.dueDate!) < new Date().setHours(0,0,0,0);
    const bIsOverdue = new Date(b.dueDate!) < new Date().setHours(0,0,0,0);
    
    if (aIsOverdue && !bIsOverdue) return -1;
    if (!aIsOverdue && bIsOverdue) return 1;
    
    // 2. Priority Enum strict sorting
    const priorityWeight = { 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  });
}
```

### 4.3. Markdown Seed Builder Script (`scripts/build-seeds.js`)
Executes as a structured Vite `prebuild` or `predev` command in `package.json`.
- **Purpose**: Translates the `Summary Content Guide.md` into the static `default-seeds.json` consumed by the `initializeProject` action.
- **Parsing Logic Algorithm**:
  1. Opens `Summary Content Guide.md` locally via Node `fs.readFileSync`.
  2. Isolates the 4 Sequential Phases using the Regex boundary `/(?:## \*\*Phase \d+: )(.*?)\*\*/g`.
  3. Within each isolated Phase block, the script targets the Checklist section using `/### \*\*Mandatory Checklist\*\*([\s\S]*?)(?:---|$)/`.
  4. It runs a `split('\n')` on that section, finding lines starting strictly with `- [ ] `, and pushes the raw text into a `phase.checklist_bullets` array.
  5. Serializes the mapped Phases array into valid JSON and dynamically writes it to `src/assets/default-seeds.json`.

## 5. UI Component Contracts

### `<FullGuideOverlay />`
- **Props**: `{ phaseId: string, isOpen: boolean, onClose: () => void }`
- **Hook Lifecycle**: On `isOpen === true`, reads the phase block from `assets/guide-content.json`. 
- **Render Output**: A fixed absolute `z-50` container executing `<ReactMarkdown>{chunkContent}</ReactMarkdown>`. Employs background scrolling locks.

### `<ChecklistView />`
- **Props**: `{ phaseId: string }`
- **Hook Mapping**: Subscribes to `state.checklists` filtered by `phaseId`. 
- **Interactivity**: Clicking list items invokes the `toggleChecklistItem` slice action. Renders the *Complete Phase* button dynamically unlocked only when `calculatePhaseProgress` hits 100% checkVal.

### `<ActionItemSpawner />` (Continuous System UI Link)
- **Props**: `{ sourceId: string, type: 'COMMUNICATION' | 'RAID' }`
- **Interactivity**: Exists as an inline input form beneath a standard `LogEntry` or `Risk` item. Submitting text dynamically dispatches either `spawnTaskFromCommLog(sourceId, text)` or `spawnTaskFromRisk(sourceId, text)` depending on the `type` prop. The resultant `Task.id` UUID automatically patches the corresponding source entity in Dexie, feeding the action item structurally into the execution dashboard.

### `<DataManagementModal />` (Global Settings UI)
- **Routing/Placement**: Permanently accessible via the `<Sidebar />` global footer.
- **Interactivity**: Renders explicitly isolated capabilities for Data Portability:
  - **Export Handler**: Binds an `onClick` directly to the `exportJSON()` utility, firing the JSON blob download immediately upon click.
  - **Import Handler**: Implements a visually styled `<input type="file" accept=".json" onChange={handleImport} />`. Processing a file immediately passes the `FileReader` payload to the `importJSON()` atomic transaction sequencer seamlessly.

## 6. Error Handling Strategy

While designed for offline reliability, explicit boundaries govern persistent DB failures:
- **Dexie Write Failures**: Handled via `try/catch` inside Zustand slice actions. If an index `.put()` fails (e.g., storage quota exceeded), a global error toast alerts the user. 
- **Corrupted state / JSON Import Failures**: The `importJSON()` mapping function exclusively leverages a Dexie atomic transaction (`db.transaction('rw')`). If UUID collisions or malformed schemas are detected, the transaction aborts automatically, cleanly rolling back to guarantee user data is never partially compromised.
- **Initialization Failures**: If `default-seeds.json` is missing due to a build error, a React Error Boundary suspends the `<InitialSetup />` router and explicitly flags the broken Markdown dependency.

## 7. Migration Strategy (v1 Dexie → v2 Tauri SQLite)

To protect your initial engineering effort, the migration path to SQLite is built into the v1 architecture:
- **Abstracted Queries**: All Zustand actions interface with IndexedDB entirely through table wrapper methods.
- **The Drop-In Swap**: During v2 integration, `db/dexie.ts` is deleted and replaced by a generic `db/sqlite.ts` initializing the `tauri-plugin-sql-api`. 
- **API Matching Protocol**: The new SQLite driver is mapped to proxy the exact asynchronous namespace (`add()`, `update()`, `toArray()`), ensuring not a single Zustand action payload or React hook requires refactoring during the upgrade.

## 8. Export/Import Strategy (JSON Serialization)

To fulfill the HLD's strict offline data portability requirement, manual backups are governed by a distinct `utils/backupUtils.ts` module interface decoupled from standard state mutations.

### 8.1. Data Export (`exportJSON`)
- **Execution Loop**:
  1. Opens a read-only Dexie query mapping all 8 active tables (`projects`, `tasks`, `risks`, etc.).
  2. Aggregates the structurally typed arrays into a single overarching JSON entity.
  3. Constructs a `Blob` (`application/json`), creates a temporary object URL, and programmatically triggers native browser download (e.g., `ProjectBackup_YYYY-MM-DD.json`).

### 8.2. Data Import (`importJSON`)
- **Execution Loop**:
  1. Accepts an uploaded `.json` file from the user via the `FileReader` API.
  2. Executes a lightweight schema validation to ensure the root arrays mapping exists safely.
  3. Escalates to a rigid, atomic `db.transaction('rw', ...)` spanning every table index.
  4. Iterates `bulkPut()` for every mapped table array from the parsed backup. This natively "upserts" the data: it freely inserts new records while gracefully overwriting/updating existing local database records where the `id` perfectly matches.
  5. Dispatches the global Zustand `loadInitialData()` to sync and hydrate the React UI layer. *(As structured in Section 6, any schema parse failure instantly aborts the atomic transaction).*
