# 📘 PRD: Offline Project Execution Dashboard

## 1. Overview

### 1.1 Objective

Build an **offline-first personal dashboard** that acts as:

- A **project execution command center**
- A **phase-by-phase operational guide**
- A **task tracking system**
- A **risk + checklist enforcement system**

The dashboard ensures:

- You always know **what to do next**
- You never skip **critical steps**
- You maintain **discipline across the project lifecycle**

---

### 1.2 Core Philosophy

This tool is not a generic task manager.

It is a **structured execution system mapped to the real lifecycle of a freelance software project**, derived from:

- Scoping → Planning → Execution → Delivery
- Continuous layers like **Risk Management & Client Management**

---

### 1.3 Key Design Principles

1. **Phase-driven execution (linear)**
    - Clear order of work
    - Only one active phase at a time
        
2. **Embedded guidance (contextual knowledge)**
    - Each phase contains:
        - What to do
        - How to think
        - Common pitfalls
3. **Action-oriented**
    - Every phase = tasks + checklists
4. **Separation of concerns**
    - Sequential Phases vs Continuous Systems
5. **Offline-first**
    - No dependency on internet
    - Local storage (JSON / SQLite)

---
## 2. Users
### Primary User
- You (freelance developer / consultant)

### User Goals
- Execute projects with **zero ambiguity**
- Avoid:
    - Scope creep
    - Missed steps
    - Poor handoffs
- Maintain **high professional rigor**
---
## 3. System Structure

The dashboard has **two primary layers**:

---
### 3.1 Layer 1: Linear Phases (Sequential Execution)

These are executed **in order**:
1. Project Scoping & Validation
2. Planning & Architecture
3. Execution
4. Delivery & Handoff

Each phase contains:
- Guide content
- Tasks (dynamic)
- End-of-phase checklist (static)

---

### 3.2 Layer 2: Continuous Systems (Always Active)

These run **throughout the project**:
- Risk Management (RAID Log)
- Scope Management
- Communication Tracker
- Decisions Log
- Client Management Guide

These are **not tied to a phase**, but are visible at all times.

---

## 4. Functional Requirements

---

### 4.1.0 Initial Project Setup Flow
- **First Launch Experience**: If no active project exists, the system routes the user to a setup screen rather than the dashboard.
- **Project Definition**: Prompts the user to define the `Project Name`.
- **Database Bootstrapping**: Upon confirmation, the system creates the `Project` record, defines all 4 default lifecycle `Phases` in the local database, generates all heavily-coupled static `ChecklistItems` (System bootstraps natively from a parsed markdown seed file mapped from `Summary Content Guide.md`), and sets Phase 1 (Scoping) to `ACTIVE` while locking the remaining sequence.
- **Routing**: Automatically transitions the user into the newly bootstrapped Dashboard Home.

---

## 4.1 Dashboard Home

### Purpose
Provide **situational awareness at a glance**
### Components
- Current Phase (highlighted)
- Phase Progress (%)
- Active Risks (Top 3 prioritized by severity: CRITICAL > HIGH > MEDIUM > LOW)
- Phase task items due today or over due
- List of incomplete Action Items across all Client Communications (i.e. `Task` entities with `sourceType = 'COMMUNICATION'`)
- Scope Managment items that are still in Pending status

---

## 4.2 Phase Module
Each phase is a structured unit.

---

### 4.2.1 Phase Structure

```
Phase:
  - Name
  - Status (Locked / Active / Completed)
  - Guide Content
  - Tasks (User-created)
  - Checklist (Predefined)
  - Notes
```

Notes should accept markdown.

---

### 4.2.2 Guide Content (Embedded Knowledge)

Each phase includes:

- Objective
- Key Actions
- Common Mistakes
- Decision Frameworks
- **Full Guide Access**: Clicking on the Guide content must display the entire, unabridged content of that phase sourced directly from `FreelanceSoftwareProjectExecutionGuide.md`.

Example:
- Scoping Phase:
    - Define PRD
    - Identify edge cases
    - Lock scope boundaries
    - *(Clicking on this Guide section opens the full text for "1. Project Scoping & Validation" from the Execution Guide)*

---

### 4.2.3 Tasks (Dynamic)

User can:
- Add tasks
- Edit tasks
- Mark complete

Task structure:

```
Task:
  - Title
  - Description
  - Status (Todo / In Progress / Done)
  - Priority
  - Linked Phase
```

---

### 4.2.4 End-of-Phase Checklist (Static + Mandatory)
Critical control mechanism.
Example (Scoping Phase):
-  PRD finalized
-  Scope explicitly defined
-  Out-of-scope documented
-  Edge cases reviewed
-  Client sign-off received

Rules:
- Phase cannot be marked complete unless checklist = 100%

---
### 4.2.5 Phase Transition Logic
- Next phase unlocks only after:
    - All checklist items complete
- Optional override (with warning)
- **Phase Completion Action**: When a Phase is formally marked complete, the system permanently logs the `completedAt` timestamp, transitions the next sequential Phase to `ACTIVE`, and shifts the global `currentPhaseId`.

---

### 4.2.6 Phase Progress Calculation
- Progress percentage is a dynamic weighted formula combining both mandatory steps and ad-hoc tasks:
    - **Checklist Completion (Primary Weight)**: Since completing the static checklist is an absolute requirement for phase transition.
    - **Task Completion (Secondary Weight)**: Derived from the dynamic user-created tasks currently assigned to the phase. 
    - **Zero-Task State**: If no tasks exist in a phase, the progress metric is calculated purely against checklist items (100% weight).

---

## 4.3 Continuous Systems Module
---
### 4.3.1 Risk Management (RAID Log)
Structure:

```
Risk:
  - Title
  - Description
  - Severity (Critical / High / Medium / Low)
  - Mitigation Plan
  - Status
```

Description should accept markdown.

Categories:

- Risks
- Actions
- Issues
- Decisions

Key behavior:

- Always visible (sidebar / panel)
- Highlight high-severity risks (Sorting logic relies strictly on: CRITICAL > HIGH > MEDIUM > LOW)

---
### 4.3.2 Scope Management

Tracks:
- Original scope
- Change requests

Structure:

```
Change Request:
  - Description
  - Impact (Time / Cost / Time & Cost)
  - Status (Approved / Rejected / Pending)
```
Description should accept markdown.

---
### 4.3.3 Communication Tracker
Tracks:
- Client updates
- Meetings
- Decisions

Structure:

```
Log Entry:
  - Date
  - Type (Call / Update / Feedback)
  - Summary
  - Action Items
```

Summary will accept markdown.
Action Items are automatically generated `Task` entities assigned a `sourceType` of `'COMMUNICATION'`.

---

### 4.3.4 Decision Log
Tracks:
- Architectural decisions
- Trade-offs

Structure:

```
Decision:
  - Title
  - Context
  - Options considered
  - Final choice
  - Reasoning
```

---

### 4.3.5 Client Management Guide
Unlike other continuous modules, this system defines no dynamic tracking state or user inputs.
**Content Rule**: It acts purely as a permanent reference pane, fetching and rendering the *entire, unabridged* "Client Management" section from `FreelanceSoftwareProjectExecutionGuide.md` (no summary state).

---

## 5. UX / Interaction Design

---

### 5.1 Navigation Structure

```
[ Dashboard ]
[ Phases ]
   ├── Scoping
   ├── Planning
   ├── Execution
   ├── Delivery
[ Risks ]
[ Scope ]
[ Communication ]
[ Decisions ]
[ Client Management Guide ]

=== Global Footer ===
[ Settings & Data Management (Export/Import) ]
```

---

### 5.2 Key UX Behaviors

- Current phase is **visually dominant**
- Locked phases are visible but disabled
- Continuous systems are always accessible
- Checklists are **prominent at phase end**

---

## 6. Data Model (Aligned with HLD)

```typescript
type UUID = string;

interface Project {
  id: UUID;
  title: string;
  currentPhaseId: string; // Explicit tracker for the globally active phase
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

---

## 7. Non-Functional Requirements

### 7.1 Offline Capability

- Fully functional without internet
- Local persistence:
    - JSON (v1)
    - SQLite (v2)
- **Data Portability (Export/Import)**: Powered entirely by local JSON operations. When importing a JSON backup, the system performs an "upsert" (update or insert). It parses the imported payload and natively replaces/updates any existing UI records where the IDs match, enabling safe cross-device syncing without destroying un-colliding local history.
---
### 7.2 Performance
- Instant load (<100ms)
- Lightweight UI

---
### 7.3 Reliability

- Auto-save on every action
- No data loss on crash

---
### 7.4 Extensibility

- Ability to:
    - Add new phases
    - Modify checklists
    - Customize templates

---
## 8. MVP Scope

### Included
- Phase system
- Task tracking
- Checklists
- Risk log
- Basic dashboard

### Excluded (V1)

- Collaboration
- Cloud sync
- Notifications
- Analytics

---

## 9. Future Enhancements

- Multi-project support
- AI suggestions (next best action)
- Risk prediction engine
- Template library (different project types)
- Integration with Git / Jira

---

## 10. Success Metrics

- % of phases completed without rework
- Checklist completion rate
- Reduction in missed steps
- Subjective: “clarity of what to do next”

---

## 11. Key Insight (Why This Will Work)

Most tools fail because they:
- Are generic (Notion, Trello)
- Don’t enforce process discipline

This system:
- Encodes **real-world execution logic**
- Forces:
    - Structured thinking
    - Proper sequencing
    - Risk awareness

---

