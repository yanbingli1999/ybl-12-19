import type { DutyState, DutyStation, DutyEffectModifier, DutyStrategy } from '../types';

export const DUTY_STATION_CABIN_MAP: Record<DutyStation, { cabinType: import('../types').CabinType; name: string; icon: string; description: string }> = {
  navigation: {
    cabinType: 'engine',
    name: '导航值班',
    icon: '🧭',
    description: '操控舰船机动，影响闪避率',
  },
  firecontrol: {
    cabinType: 'weapon',
    name: '火控值班',
    icon: '🎯',
    description: '指挥武器系统，影响伤害与暴击',
  },
  shield: {
    cabinType: 'shield',
    name: '护盾值班',
    icon: '🛡️',
    description: '管理护盾能量，影响护盾恢复',
  },
  repair: {
    cabinType: 'repair',
    name: '维修值班',
    icon: '🔧',
    description: '负责损管抢修，影响修复速度',
  },
  intelligence: {
    cabinType: 'scanner',
    name: '情报值班',
    icon: '📡',
    description: '扫描分析敌情，影响弱点探测',
  },
};

export const DUTY_STRATEGY_INFO: Record<DutyStrategy, { name: string; icon: string; color: string; description: string }> = {
  auto: {
    name: '自动',
    icon: '⚙️',
    color: 'text-gray-400',
    description: '标准操作流程，无额外加成或风险',
  },
  cautious: {
    name: '谨慎',
    icon: '🛡️',
    color: 'text-neon-blue',
    description: '降低风险，减少收益：减少过热和损坏，但效果降低',
  },
  adventurous: {
    name: '冒险',
    icon: '🔥',
    color: 'text-neon-red',
    description: '高风险高回报：增强效果，但过热和能量消耗增加',
  },
};

export const createDefaultDutyState = (): DutyState => ({
  assignments: {
    navigation: {
      station: 'navigation',
      cabinType: 'engine',
      strategy: 'auto',
      fatigue: 0,
      consecutiveUseCount: 0,
      lastStrategy: null,
    },
    firecontrol: {
      station: 'firecontrol',
      cabinType: 'weapon',
      strategy: 'auto',
      fatigue: 0,
      consecutiveUseCount: 0,
      lastStrategy: null,
    },
    shield: {
      station: 'shield',
      cabinType: 'shield',
      strategy: 'auto',
      fatigue: 0,
      consecutiveUseCount: 0,
      lastStrategy: null,
    },
    repair: {
      station: 'repair',
      cabinType: 'repair',
      strategy: 'auto',
      fatigue: 0,
      consecutiveUseCount: 0,
      lastStrategy: null,
    },
    intelligence: {
      station: 'intelligence',
      cabinType: 'scanner',
      strategy: 'auto',
      fatigue: 0,
      consecutiveUseCount: 0,
      lastStrategy: null,
    },
  },
  maxFatigue: 10,
  fatiguePenaltyThreshold: 5,
});

export const getStrategyModifier = (
  strategy: DutyStrategy,
  station: DutyStation,
  fatigue: number,
  fatiguePenaltyThreshold: number
): DutyEffectModifier => {
  const base: DutyEffectModifier = {
    diceMultiplier: 1.0,
    overheatThresholdDelta: 0,
    critRateDelta: 0,
    weaponDamageReductionChance: 0,
    extraEnergyCost: 0,
    repairSpeedBonus: 0,
    evasionBonusDelta: 0,
    shieldEfficiencyDelta: 0,
    scanBonusDelta: 0,
  };

  const isFatigued = fatigue >= fatiguePenaltyThreshold;
  const fatigueMultiplier = isFatigued ? Math.max(0.6, 1 - (fatigue - fatiguePenaltyThreshold) * 0.08) : 1;

  switch (strategy) {
    case 'auto':
      base.diceMultiplier = 1.0 * fatigueMultiplier;
      break;
    case 'cautious':
      base.diceMultiplier = 0.85 * fatigueMultiplier;
      base.overheatThresholdDelta = 3;
      if (station === 'firecontrol') {
        base.critRateDelta = -0.1;
        base.weaponDamageReductionChance = 0.4;
      }
      if (station === 'shield') {
        base.shieldEfficiencyDelta = 0.1;
      }
      if (station === 'navigation') {
        base.evasionBonusDelta = 0.05;
      }
      if (station === 'intelligence') {
        base.scanBonusDelta = -0.03;
      }
      break;
    case 'adventurous':
      base.diceMultiplier = 1.25 * fatigueMultiplier;
      base.overheatThresholdDelta = -2;
      base.extraEnergyCost = 1;
      if (station === 'firecontrol') {
        base.critRateDelta = 0.15;
      }
      if (station === 'repair') {
        base.repairSpeedBonus = 1;
        base.extraEnergyCost = 2;
      }
      if (station === 'shield') {
        base.shieldEfficiencyDelta = -0.1;
      }
      if (station === 'navigation') {
        base.evasionBonusDelta = -0.03;
      }
      if (station === 'intelligence') {
        base.scanBonusDelta = 0.08;
      }
      break;
  }

  return base;
};

export const STATION_ORDER: DutyStation[] = ['navigation', 'firecontrol', 'shield', 'repair', 'intelligence'];
