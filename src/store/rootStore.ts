import { create } from 'zustand';
import { createPhaseSlice } from './phaseSlice';
import { createTaskSlice } from './taskSlice';
import { createRiskSlice } from './riskSlice';
import { createScopeSlice } from './scopeSlice';
import { createCommunicationSlice } from './communicationSlice';
import { createDecisionSlice } from './decisionSlice';

import { type RootState } from './storeTypes';

export const useStore = create<RootState>()((...a) => ({
  ...createPhaseSlice(...a),
  ...createTaskSlice(...a),
  ...createRiskSlice(...a),
  ...createScopeSlice(...a),
  ...createCommunicationSlice(...a),
  ...createDecisionSlice(...a),
}));
