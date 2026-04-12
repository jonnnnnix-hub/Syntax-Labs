/**
 * Paper Trading A/B Configuration
 *
 * Two configs run in parallel against the same signal stream.
 * Config A: BEST_INDIVIDUAL — max volume, 83.9% backtest WR
 * Config B: B1_T1_ONLY_3POS — conservative, 85.4% backtest WR
 *
 * SACROSANCT: No hard stop losses. Trail WR >= 98% or revert.
 */

export interface ExitParams {
  targetPct: number;
  baseHoldDays: number;
  maxExtension: number;
  trailActMult: number;
  trailDistMult: number;
  deepThreshold: number;
}

export interface PositionParams {
  maxOpen: number;
  tier1PositionSize: number;
  tier2PositionSize: number;
  tier2Enabled: boolean;
  minExpertAgreementT1: number;
  minExpertAgreementT2: number;
}

export interface EntryFilters {
  rvFloor: number;
  rvCeiling: number;
  atrPctFloor: number;
}

export interface PaperTradingConfig {
  label: string;
  description: string;
  exitParams: ExitParams;
  positionParams: PositionParams;
  entryFilters: EntryFilters;
}

/** Config A: Primary — maximum volume */
export const CONFIG_BEST_INDIVIDUAL: PaperTradingConfig = {
  label: "BEST_INDIVIDUAL",
  description: "Primary config — max volume, 83.9% backtest WR",
  exitParams: {
    targetPct: 0.10,
    baseHoldDays: 25,
    maxExtension: 0,
    trailActMult: 0.6,
    trailDistMult: 0.3,
    deepThreshold: -0.03,
  },
  positionParams: {
    maxOpen: 5,
    tier1PositionSize: 15000,
    tier2PositionSize: 10000,
    tier2Enabled: true,
    minExpertAgreementT1: 5,
    minExpertAgreementT2: 4,
  },
  entryFilters: {
    rvFloor: 0.08,
    rvCeiling: 0.50,
    atrPctFloor: 0.008,
  },
};

/** Config B: Conservative — T1 only, fewer trades, higher WR */
export const CONFIG_B1_T1_ONLY: PaperTradingConfig = {
  label: "B1_T1_ONLY_3POS",
  description: "Conservative — T1 only, 85.4% backtest WR",
  exitParams: {
    targetPct: 0.10,
    baseHoldDays: 25,
    maxExtension: 0,
    trailActMult: 0.6,
    trailDistMult: 0.3,
    deepThreshold: -0.03,
  },
  positionParams: {
    maxOpen: 3,
    tier1PositionSize: 15000,
    tier2PositionSize: 0,
    tier2Enabled: false,
    minExpertAgreementT1: 5,
    minExpertAgreementT2: 999, // effectively disabled
  },
  entryFilters: {
    rvFloor: 0.08,
    rvCeiling: 0.50,
    atrPctFloor: 0.008,
  },
};

export const ALL_CONFIGS: PaperTradingConfig[] = [
  CONFIG_BEST_INDIVIDUAL,
  CONFIG_B1_T1_ONLY,
];
