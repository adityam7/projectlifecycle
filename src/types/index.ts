export type UUID = string;

export interface Project {
  id: UUID;
  title: string;
  currentPhaseId: string;
}

export interface Phase {
  id: string;            // "scoping", "planning", "execution", "delivery"
  name: string;
  status: 'LOCKED' | 'ACTIVE' | 'COMPLETED';
  orderIndex: number;    
  notes: string;         // Markdown
  completedAt?: string;  
}

export interface Task {
  id: UUID;
  phaseId?: string;
  sourceType: 'PHASE' | 'COMMUNICATION' | 'RAID';
  sourceId: string | UUID;
  title: string;
  description: string;   
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;     
  dueDate?: string;      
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
  description: string;   
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  type: 'RISK' | 'ACTION' | 'ISSUE' | 'DECISION';
  mitigationPlan: string;
  status: 'OPEN' | 'MITIGATED' | 'CLOSED';
}

export interface ScopeChange {
  id: UUID;
  description: string;   
  impact: 'TIME' | 'COST' | 'BOTH' | 'NONE';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface LogEntry {
  id: UUID;
  date: string;          
  type: 'CALL' | 'UPDATE' | 'FEEDBACK';
  summary: string;       
  actionItems: UUID[];   
}

export interface Decision {
  id: UUID;
  title: string;
  context: string;       
  optionsConsidered: string; 
  finalChoice: string;   
  reasoning: string;     
  createdAt: string;     
}
