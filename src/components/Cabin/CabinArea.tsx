import React from 'react';
import { useDiceStore } from '../../store/useDiceStore';
import { useShipStore } from '../../store/useShipStore';
import { useConfigStore } from '../../store/useConfigStore';
import { useDutyStore } from '../../store/useDutyStore';
import { CabinSlot } from './CabinSlot';
import type { CabinType } from '../../types';
import { CABIN_TO_STATION } from '../../store/useDutyStore';
import { DUTY_STRATEGY_INFO } from '../../data/defaultDuty';

interface CabinAreaProps {
  disabled?: boolean;
}

export const CabinArea: React.FC<CabinAreaProps> = ({ disabled }) => {
  const { dice, assignDie } = useDiceStore();
  const { ship } = useShipStore();
  const { config } = useConfigStore();
  const { dutyState, getCabinModifier } = useDutyStore();

  const handleDrop = (cabinType: CabinType, dieId: string) => {
    assignDie(dieId, cabinType);
  };

  const handleRemoveDie = (dieId: string) => {
    assignDie(dieId, null);
  };

  const getDiceForCabin = (cabinType: CabinType) => {
    return dice.filter(d => d.assignedTo === cabinType);
  };

  const getTotalPoints = (cabinType: CabinType) => {
    return getDiceForCabin(cabinType).reduce((sum, d) => sum + d.value, 0);
  };

  const cabinOrder: CabinType[] = ['engine', 'shield', 'weapon', 'repair', 'scanner'];

  return (
    <div className="glass-panel neon-border p-6 rounded-xl">
      <h3 className="text-xl font-display font-bold text-neon-blue mb-3">舱位分配</h3>
      
      <div className="grid grid-cols-5 gap-2 mb-4 p-3 bg-space-900/50 rounded-lg">
        {cabinOrder.map(cabinType => {
          const modifier = getCabinModifier(cabinType);
          const effectiveThreshold = config.overheatThreshold + modifier.overheatThresholdDelta;
          const station = CABIN_TO_STATION[cabinType];
          const strategy = dutyState.assignments[station].strategy;
          const strategyInfo = DUTY_STRATEGY_INFO[strategy];
          const cabinInfo = {
            engine: { icon: '🚀', name: '引擎' },
            shield: { icon: '🛡️', name: '护盾' },
            weapon: { icon: '⚔️', name: '武器' },
            repair: { icon: '🔧', name: '维修' },
            scanner: { icon: '📡', name: '扫描' },
          }[cabinType];
          
          const thresholdDelta = modifier.overheatThresholdDelta;
          const deltaColor = thresholdDelta > 0 ? 'text-neon-green' : thresholdDelta < 0 ? 'text-neon-red' : 'text-gray-400';
          
          return (
            <div key={cabinType} className="text-center">
              <div className="text-lg">{cabinInfo.icon}</div>
              <div className="text-xs text-gray-400">{cabinInfo.name}</div>
              <div className={`text-xs ${strategyInfo.color}`}>
                {strategyInfo.icon}
              </div>
              <div className="font-display font-bold text-sm">
                {effectiveThreshold}
              </div>
              <div className={`text-xs ${deltaColor}`}>
                {thresholdDelta > 0 ? `+${thresholdDelta}` : thresholdDelta < 0 ? thresholdDelta : ''}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="space-y-3">
        {cabinOrder.map(cabinType => {
          const cabin = ship.cabins.find(c => c.type === cabinType);
          if (!cabin) return null;
          
          const modifier = getCabinModifier(cabinType);
          const effectiveOverheatThreshold = config.overheatThreshold + modifier.overheatThresholdDelta;
          const station = CABIN_TO_STATION[cabinType];
          const dutyStrategy = dutyState.assignments[station].strategy;
          
          return (
            <CabinSlot
              key={cabin.id}
              cabin={cabin}
              assignedDice={getDiceForCabin(cabinType)}
              totalPoints={getTotalPoints(cabinType)}
              onDrop={handleDrop}
              onRemoveDie={handleRemoveDie}
              disabled={disabled}
              effectiveOverheatThreshold={effectiveOverheatThreshold}
              dutyStrategy={dutyStrategy}
            />
          );
        })}
      </div>

      <p className="text-center text-xs text-gray-500 mt-4">
        将骰子拖放到对应舱位来分配点数，点击已分配的骰子可收回
      </p>
    </div>
  );
};
