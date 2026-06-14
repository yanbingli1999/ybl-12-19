import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useDutyStore } from '../../store/useDutyStore';
import { DUTY_STATION_CABIN_MAP, DUTY_STRATEGY_INFO, STATION_ORDER } from '../../data/defaultDuty';
import type { DutyStation, DutyStrategy } from '../../types';

interface DutyStationPanelProps {
  disabled?: boolean;
  compact?: boolean;
}

const stationColors: Record<DutyStation, { bg: string; border: string; text: string }> = {
  navigation: { bg: 'bg-neon-purple/10', border: 'border-neon-purple', text: 'text-neon-purple' },
  firecontrol: { bg: 'bg-neon-red/10', border: 'border-neon-red', text: 'text-neon-red' },
  shield: { bg: 'bg-neon-cyan/10', border: 'border-neon-cyan', text: 'text-neon-cyan' },
  repair: { bg: 'bg-neon-green/10', border: 'border-neon-green', text: 'text-neon-green' },
  intelligence: { bg: 'bg-neon-yellow/10', border: 'border-neon-yellow', text: 'text-neon-yellow' },
};

const strategyButtonStyles: Record<DutyStrategy, string> = {
  auto: 'bg-space-700 hover:bg-space-600 text-gray-300 border-space-600',
  cautious: 'bg-neon-blue/20 hover:bg-neon-blue/30 text-neon-blue border-neon-blue/50',
  adventurous: 'bg-neon-red/20 hover:bg-neon-red/30 text-neon-red border-neon-red/50',
};

export const DutyStationPanel: React.FC<DutyStationPanelProps> = ({ disabled, compact }) => {
  const { dutyState, setStrategy, resetFatigue } = useDutyStore();

  const handleStrategyChange = (station: DutyStation, strategy: DutyStrategy) => {
    if (disabled) return;
    setStrategy(station, strategy);
  };

  const getFatigueColor = (fatigue: number) => {
    if (fatigue >= dutyState.fatiguePenaltyThreshold) return 'text-neon-red';
    if (fatigue >= 3) return 'text-neon-yellow';
    return 'text-gray-400';
  };

  const getFatigueBarColor = (fatigue: number) => {
    if (fatigue >= dutyState.fatiguePenaltyThreshold) return 'bg-neon-red';
    if (fatigue >= 3) return 'bg-neon-yellow';
    return 'bg-neon-green';
  };

  if (compact) {
    return (
      <div className="glass-panel neon-border p-4 rounded-xl">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-display font-bold text-neon-blue">舰桥值班</h3>
          <button
            onClick={() => !disabled && resetFatigue()}
            disabled={disabled}
            className="p-1.5 rounded-lg bg-space-700 hover:bg-space-600 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="重置所有疲劳"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {STATION_ORDER.map(station => {
            const assignment = dutyState.assignments[station];
            const info = DUTY_STATION_CABIN_MAP[station];
            const strategyInfo = DUTY_STRATEGY_INFO[assignment.strategy];
            const colors = stationColors[station];
            const isFatigued = assignment.fatigue >= dutyState.fatiguePenaltyThreshold;

            return (
              <div
                key={station}
                className={`
                  p-2 rounded-lg text-center
                  ${colors.bg} border ${colors.border}
                  ${isFatigued ? 'ring-2 ring-neon-red animate-pulse' : ''}
                `}
              >
                <div className="text-2xl mb-1">{info.icon}</div>
                <div className={`text-xs font-display font-bold ${colors.text} truncate`}>
                  {info.name.replace('值班', '')}
                </div>
                <div className="text-xs mt-1">
                  <span className={strategyInfo.color}>{strategyInfo.icon}{strategyInfo.name}</span>
                </div>
                {assignment.fatigue > 0 && (
                  <div className={`text-xs mt-1 ${getFatigueColor(assignment.fatigue)}`}>
                    疲劳 {assignment.fatigue}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel neon-border p-6 rounded-xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-display font-bold text-neon-blue">舰桥值班排班</h3>
        <button
          onClick={() => !disabled && resetFatigue()}
          disabled={disabled}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-space-700 hover:bg-space-600 text-gray-400 hover:text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          重置疲劳
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-4">
        选择每个值班席位的策略：自动为标准操作，谨慎降低风险但减少收益，冒险增强效果但增加消耗和过热概率。连续使用同一策略会积累疲劳！
      </p>

      <div className="space-y-3">
        {STATION_ORDER.map(station => {
          const assignment = dutyState.assignments[station];
          const info = DUTY_STATION_CABIN_MAP[station];
          const colors = stationColors[station];
          const isFatigued = assignment.fatigue >= dutyState.fatiguePenaltyThreshold;
          const fatiguePercent = (assignment.fatigue / dutyState.maxFatigue) * 100;

          return (
            <div
              key={station}
              className={`
                p-4 rounded-lg border transition-all duration-200
                ${colors.bg} ${colors.border}
                ${isFatigued ? 'ring-2 ring-neon-red' : ''}
              `}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{info.icon}</span>
                  <div>
                    <h4 className={`font-display font-bold ${colors.text}`}>
                      {info.name}
                    </h4>
                    <p className="text-xs text-gray-500">{info.description}</p>
                    {assignment.consecutiveUseCount > 1 && (
                      <p className="text-xs text-neon-yellow mt-1">
                        连续使用 {assignment.consecutiveUseCount} 场
                      </p>
                    )}
                  </div>
                </div>

                {isFatigued && (
                  <div className="flex items-center gap-1 text-neon-red animate-pulse">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-xs font-bold">疲劳!</span>
                  </div>
                )}
              </div>

              {assignment.fatigue > 0 && (
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className={getFatigueColor(assignment.fatigue)}>
                      疲劳值: {assignment.fatigue} / {dutyState.maxFatigue}
                    </span>
                    {isFatigued && (
                      <span className="text-neon-red text-xs">效率下降中</span>
                    )}
                  </div>
                  <div className="h-1.5 bg-space-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getFatigueBarColor(assignment.fatigue)} transition-all duration-300`}
                      style={{ width: `${fatiguePercent}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                {(['auto', 'cautious', 'adventurous'] as DutyStrategy[]).map(strategy => {
                  const sInfo = DUTY_STRATEGY_INFO[strategy];
                  const isActive = assignment.strategy === strategy;

                  return (
                    <button
                      key={strategy}
                      onClick={() => handleStrategyChange(station, strategy)}
                      disabled={disabled}
                      className={`
                        p-2.5 rounded-lg border text-sm font-display font-medium
                        transition-all duration-200
                        ${isActive 
                          ? `${strategyButtonStyles[strategy]} ring-2 ring-offset-2 ring-offset-space-900 ring-current` 
                          : 'bg-space-800 border-space-700 text-gray-500 hover:text-gray-300 hover:bg-space-700'}
                        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                      title={sInfo.description}
                    >
                      <div className="flex items-center justify-center gap-1.5">
                        <span>{sInfo.icon}</span>
                        <span>{sInfo.name}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 text-xs text-gray-500">
                当前效果：{DUTY_STRATEGY_INFO[assignment.strategy].description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
