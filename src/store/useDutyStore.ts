import { create } from 'zustand';
import type { DutyState, DutyStation, DutyStrategy, DutyEffectModifier } from '../types';
import { createDefaultDutyState, getStrategyModifier } from '../data/defaultDuty';
import { loadDutyState, saveDutyState } from '../utils/storage';

interface DutyStoreState {
  dutyState: DutyState;
  
  loadSavedDutyState: () => void;
  setStrategy: (station: DutyStation, strategy: DutyStrategy) => void;
  updateFatigueAfterBattle: () => void;
  resetFatigue: (station?: DutyStation) => void;
  getModifier: (station: DutyStation) => DutyEffectModifier;
  getCabinModifier: (cabinType: import('../types').CabinType) => DutyEffectModifier;
  setDutyState: (state: DutyState) => void;
  resetDutyState: () => void;
}

const STATION_TO_CABIN: Record<DutyStation, import('../types').CabinType> = {
  navigation: 'engine',
  firecontrol: 'weapon',
  shield: 'shield',
  repair: 'repair',
  intelligence: 'scanner',
};

const CABIN_TO_STATION: Record<import('../types').CabinType, DutyStation> = {
  engine: 'navigation',
  weapon: 'firecontrol',
  shield: 'shield',
  repair: 'repair',
  scanner: 'intelligence',
};

export const useDutyStore = create<DutyStoreState>((set, get) => ({
  dutyState: createDefaultDutyState(),
  
  loadSavedDutyState: () => {
    const saved = loadDutyState();
    if (saved) {
      set({ dutyState: saved });
    }
  },
  
  setStrategy: (station, strategy) => {
    const { dutyState } = get();
    const assignment = dutyState.assignments[station];
    
    const newAssignment = {
      ...assignment,
      strategy,
    };
    
    const newState: DutyState = {
      ...dutyState,
      assignments: {
        ...dutyState.assignments,
        [station]: newAssignment,
      },
    };
    
    set({ dutyState: newState });
    saveDutyState(newState);
  },
  
  updateFatigueAfterBattle: () => {
    const { dutyState } = get();
    const newAssignments = { ...dutyState.assignments };
    
    (Object.keys(newAssignments) as DutyStation[]).forEach(station => {
      const assignment = newAssignments[station];
      let newConsecutiveCount = assignment.consecutiveUseCount;
      let newFatigue = assignment.fatigue;
      
      if (assignment.lastStrategy === assignment.strategy) {
        newConsecutiveCount += 1;
      } else {
        newConsecutiveCount = 1;
      }
      
      if (newConsecutiveCount >= 2) {
        newFatigue = Math.min(dutyState.maxFatigue, newFatigue + 1);
      }
      
      if (assignment.lastStrategy !== assignment.strategy && assignment.lastStrategy !== null) {
        newFatigue = Math.max(0, newFatigue - 1);
      }
      
      newAssignments[station] = {
        ...assignment,
        lastStrategy: assignment.strategy,
        consecutiveUseCount: newConsecutiveCount,
        fatigue: newFatigue,
      };
    });
    
    const newState: DutyState = {
      ...dutyState,
      assignments: newAssignments,
    };
    
    set({ dutyState: newState });
    saveDutyState(newState);
  },
  
  resetFatigue: (station) => {
    const { dutyState } = get();
    
    if (station) {
      const newState: DutyState = {
        ...dutyState,
        assignments: {
          ...dutyState.assignments,
          [station]: {
            ...dutyState.assignments[station],
            fatigue: 0,
            consecutiveUseCount: 0,
            lastStrategy: null,
          },
        },
      };
      set({ dutyState: newState });
      saveDutyState(newState);
    } else {
      const newAssignments = { ...dutyState.assignments };
      (Object.keys(newAssignments) as DutyStation[]).forEach(s => {
        newAssignments[s] = {
          ...newAssignments[s],
          fatigue: 0,
          consecutiveUseCount: 0,
          lastStrategy: null,
        };
      });
      const newState: DutyState = { ...dutyState, assignments: newAssignments };
      set({ dutyState: newState });
      saveDutyState(newState);
    }
  },
  
  getModifier: (station) => {
    const { dutyState } = get();
    const assignment = dutyState.assignments[station];
    return getStrategyModifier(
      assignment.strategy,
      station,
      assignment.fatigue,
      dutyState.fatiguePenaltyThreshold
    );
  },
  
  getCabinModifier: (cabinType) => {
    const station = CABIN_TO_STATION[cabinType];
    return get().getModifier(station);
  },
  
  setDutyState: (state) => {
    set({ dutyState: state });
    saveDutyState(state);
  },
  
  resetDutyState: () => {
    const defaultState = createDefaultDutyState();
    set({ dutyState: defaultState });
    saveDutyState(defaultState);
  },
}));

export { STATION_TO_CABIN, CABIN_TO_STATION };
