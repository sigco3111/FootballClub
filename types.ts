
export interface DetailedTeamStrength {
  shooting: number;    // 슈팅
  passing: number;     // 패스
  dribbling: number;   // 드리블
  tackling: number;    // 태클
  heading: number;     // 헤딩
  pace: number;        // 속도
  stamina: number;     // 지구력
  goalkeeping: number; // 골키핑
}

export interface CalculatedOverallStrength {
  attack: number;
  midfield: number;
  defense: number;
}

export enum CoachRole {
  HEAD_COACH = "Head Coach",
  ATTACK_COACH = "Attack Coach",
  MIDFIELD_COACH = "Midfield Coach",
  DEFENSE_COACH = "Defense Coach",
  FITNESS_COACH = "Fitness Coach",
}

export interface Coach {
  id: string;
  name: string;
  role: CoachRole;
  skill: number; // 1-5
  weeklySalary: number;
  hiringFee: number;
  specialtyEffectiveness: number; 
  icon?: string; 
}

export enum Tactic {
  BALANCED = "Balanced",
  ATTACKING = "Attacking",
  DEFENSIVE = "Defensive",
  POSSESSION = "Possession",
  COUNTER_ATTACK = "Counter-Attack"
}

export enum FacilityType {
  STADIUM = "Stadium",
  TRAINING_GROUND = "Training Ground",
  MEDICAL_CENTER = "Medical Center",
  YOUTH_ACADEMY = "Youth Academy",
  SCOUTING_CENTER = "Scouting Center",
  FAN_SHOP = "Fan Shop",
}

export interface FacilityEffect {
  description: string;
  value: string | number;
  unit?: string;
}

export interface FacilityLevelData {
  level: number;
  effects: {
    // Stadium specific
    capacity?: number;
    ticketIncomePerSeat?: number; 
    // Training Ground specific
    trainingStrengthBonusPercent?: number; 
    trainingFatigueReductionPercent?: number; 
    // Medical Center specific
    matchFatigueReductionPercent?: number; // 경기 후 피로도 증가량 감소율
    trainingInjuryRiskReductionPercent?: number; // 고강도 훈련 시 부상(능력치 하락) 위험 감소율
    restEffectivenessBoostPercent?: number; // 휴식 시 피로 회복량 증가율
    // Youth Academy specific
    youthProspectDiscoveryChance?: number; // 주간 유망주 발굴 확률 (e.g., 0.01 for 1%)
    youthProspectQualityBonus?: number; // 발굴 유망주 능력치 보너스 (e.g., +1 to a random detailed stat)
    // Scouting Center specific
    scoutingAccuracyBonus?: number; // 상대팀 분석 정확도 보너스 (0 to 1, e.g. 0.1 for 10% more accuracy)
    coachPoolQualityBonus?: number; // 영입 명단 코치 평균 스킬 보너스 (e.g., +0.2 to average skill)
    // Fan Shop specific
    merchandiseIncomePerWeek?: number; // 주간 고정 상품 수입
  };
  upgradeCost?: number; 
  description: string; 
}

export interface Facility {
  id: string;
  type: FacilityType;
  name: string;
  currentLevelData: FacilityLevelData;
  nextLevelData?: FacilityLevelData; 
  maxLevel: number;
  icon?: string;
}


export interface Club {
  name: string;
  budget: number;
  teamStrength: DetailedTeamStrength; // 변경됨
  morale: number; 
  fanHappiness: number; 
  fatigue: number; 
  coaches: Coach[];
  currentTactic: Tactic;
  facilities: Facility[];
}

export interface LeagueTeam {
  id: string;
  name: string;
  isPlayerTeam: boolean;
  strength: number; // AI팀의 종합 능력치, 플레이어팀은 DetailedTeamStrength로부터 계산됨
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}

export interface FinanceDataPoint {
  week: number;
  budget: number;
}

export interface GameState {
  club: Club;
  league: LeagueTeam[];
  currentWeek: number;
  season: number;
  financialHistory: FinanceDataPoint[];
  gameLog: string[];
  isInitialized: boolean;
  showTrainingModal: boolean;
  showLeagueTableModal: boolean;
  showMatchResultModal: boolean;
  lastMatchInfo: { result: MatchResult, eventLogs: string[] } | null;
  isGameOver: boolean;
  gameOverMessage: string;
  availableCoaches: Coach[]; 
  showCoachingStaffModal: boolean;
  showTacticsModal: boolean;
  showFacilitiesModal: boolean;
  isDelegated: boolean; 
}

export enum TrainingFocus {
  ATTACK = "Attack",
  MIDFIELD = "Midfield",
  DEFENSE = "Defense",
  REST = "Rest"
}

export interface MatchResult {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  summary: string;
  playerTeamWon?: boolean; 
  ticketIncome?: number;
}
