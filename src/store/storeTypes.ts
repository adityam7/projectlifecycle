import { type PhaseSlice } from './phaseSlice';
import { type TaskSlice } from './taskSlice';
import { type RiskSlice } from './riskSlice';
import { type ScopeSlice } from './scopeSlice';
import { type CommunicationSlice } from './communicationSlice';
import { type DecisionSlice } from './decisionSlice';

export type RootState = PhaseSlice &
  TaskSlice &
  RiskSlice &
  ScopeSlice &
  CommunicationSlice &
  DecisionSlice;
