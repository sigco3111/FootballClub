
import { LeagueTeam, CoachRole, Tactic, Coach, Facility, FacilityType, FacilityLevelData, DetailedTeamStrength } from './types';
import { v4 as uuidv4 } from 'uuid';

export const INITIAL_BUDGET = 1500000; // 변경: 1,200,000 -> 1,500,000
export const INITIAL_MORALE = 75; // 소폭 상향
export const INITIAL_FAN_HAPPINESS = 75; // 소폭 상향
export const INITIAL_DETAILED_TEAM_STRENGTH: DetailedTeamStrength = {
  shooting: 45,    // 변경: 42 -> 45
  passing: 45,     // 변경: 42 -> 45
  dribbling: 43,   // 변경: 40 -> 43
  tackling: 45,    // 변경: 42 -> 45
  heading: 42,     // 변경: 40 -> 42
  pace: 43,        // 변경: 40 -> 43
  stamina: 45,     // 변경: 42 -> 45
  goalkeeping: 43, // 변경: 40 -> 43
};
export const INITIAL_FATIGUE = 10; // 소폭 하향

export const MAX_STAT_VALUE = 100;
export const MIN_STAT_VALUE = 10;
export const MAX_FATIGUE = 100;
export const MIN_FATIGUE = 0;

export const TRAINING_COST_PER_WEEK = 35000; // 변경: 45,000 -> 35,000
export const BASE_TRAINING_POINTS_PER_FOCUS = 4.0; // 변경: 3.5 -> 4.0
export const TRAINING_MORALE_COST = 3; // 감소
export const TRAINING_FATIGUE_GAIN = 15; // 감소 

export const REST_COST_PER_WEEK = 5000; // 변경: 8,000 -> 5,000
export const REST_MORALE_GAIN = 12; // 증가
export const REST_FATIGUE_REDUCTION = 40; // 증가
export const HIGH_MORALE_FOR_REDUCED_REST_GAIN = 90; // 기준 상향
export const REST_MORALE_GAIN_REDUCED_FACTOR = 0.5;
export const LOW_FATIGUE_FOR_PENALTY_THRESHOLD = 10; // 기준 하향
export const REST_STAT_DECREASE_CHANCE_LOW_FATIGUE = 0.10; // 확률 감소


export const MATCH_WIN_BONUS = 150000; // 변경: 120,000 -> 150,000
export const MATCH_DRAW_BONUS = 50000; // 변경: 40,000 -> 50,000
export const MATCH_LOSS_PENALTY = -5000; // 패널티 완화
export const MATCH_MORALE_WIN = 12; // 증가
export const MATCH_MORALE_DRAW = 3; // 증가
export const MATCH_MORALE_LOSS = -8; // 완화
export const MATCH_FANS_WIN = 7; // 증가
export const MATCH_FANS_DRAW = 2; // 증가
export const MATCH_FANS_LOSS = -3; // 완화
export const BASE_ATTENDANCE_FACTOR = 0.65; // 소폭 증가 
export const FAN_HAPPINESS_ATTENDANCE_IMPACT = 0.005; // 소폭 증가
export const MATCH_FATIGUE_GAIN = 12; // 변경: 15 -> 12


export const WEEKS_PER_SEASON = 38; 

export const WEEKLY_FATIGUE_INCREASE = 3; // 변경: 4 -> 3
export const HIGH_FATIGUE_THRESHOLD = 65; // 기준 상향
export const VERY_HIGH_FATIGUE_THRESHOLD = 90; // 기준 상향
export const LOW_FATIGUE_THRESHOLD = 25; // 기준 상향

export const STAT_CHANGE_CHANCE_HIGH_FATIGUE = 0.2; // 감소
export const STAT_CHANGE_CHANCE_LOW_FATIGUE_HIGH_MORALE = 0.20; // 증가

export const STAT_DECAY_THRESHOLD = 90; // 변경: 85 -> 90 (능력치 높은 상태 오래 유지)
export const STAT_DECAY_CHANCE = 0.10;  // 변경: 0.15 -> 0.10
export const STAT_DECAY_AMOUNT = 1;     

export const OPPONENT_TEAMS_DATA: Omit<LeagueTeam, 'isPlayerTeam' | 'points' | 'played' | 'wins' | 'draws' | 'losses' | 'goalsFor' | 'goalsAgainst' | 'goalDifference'>[] = [
  { id: uuidv4(), name: "레알 바르셀로나", strength: 72 },      // 변경: 80 -> 72
  { id: uuidv4(), name: "맨체스터 통합FC", strength: 70 },   // 변경: 77 -> 70
  { id: uuidv4(), name: "바이에른 뮌헨", strength: 68 },     // 변경: 75 -> 68
  { id: uuidv4(), name: "파리 생제르맹", strength: 65 },     // 변경: 73 -> 65
  { id: uuidv4(), name: "유벤투스", strength: 62 },         // 변경: 70 -> 62
  { id: uuidv4(), name: "리버풀 FC", strength: 60 },        // 변경: 68 -> 60
  { id: uuidv4(), name: "AC 밀란", strength: 58 },          // 변경: 66 -> 58
  { id: uuidv4(), name: "도르트문트 FC", strength: 55 },     // 변경: 64 -> 55
  { id: uuidv4(), name: "인터 밀란", strength: 52 },         // 변경: 61 -> 52
  { id: uuidv4(), name: "아틀레티코 마드리드", strength: 50 }, // 변경: 58 -> 50
  { id: uuidv4(), name: "FC 첼시", strength: 48 },          // 변경: 56 -> 48
  { id: uuidv4(), name: "아약스 암스테르담", strength: 45 },   // 변경: 54 -> 45
  { id: uuidv4(), name: "토트넘 홋스퍼", strength: 43 },     // 변경: 52 -> 43
  { id: uuidv4(), name: "아스날 FC 라이트", strength: 40 },    // 변경: 49 -> 40
  { id: uuidv4(), name: "AS 로마", strength: 37 },          // 변경: 45 -> 37
  { id: uuidv4(), name: "나폴리 FC", strength: 35 },        // 변경: 42 -> 35
  { id: uuidv4(), name: "FC 포르투", strength: 32 },        // 변경: 39 -> 32
  { id: uuidv4(), name: "벤피카", strength: 30 },           // 변경: 37 -> 30
  { id: uuidv4(), name: "세비야 FC 라이트", strength: 25 },    // 변경: 33 -> 25
];


export const TEAM_NAMES_ADJECTIVES = ["유나이티드", "시티", "로버스", "원더러스", "알비온", "애슬레틱", "타운", "FC", "오리엔트"];
export const TEAM_NAMES_NOUNS = ["독수리", "사자", "상어", "매", "늑대", "용", "거인", "타이탄", "별"];


export const INITIAL_TACTIC = Tactic.BALANCED;
export const MAX_COACHES_PER_ROLE = 1; 
export const COACH_SKILL_MIN = 1;
export const COACH_SKILL_MAX = 5;
export const COACH_WEEKLY_SALARY_PER_SKILL_POINT = 4000; // 변경: 5000 -> 4000
export const COACH_HIRING_FEE_PER_SKILL_POINT = 7000; // 변경: 10000 -> 7000
export const COACH_SPECIALTY_EFFECTIVENESS_PER_SKILL_POINT = 0.22; // 소폭 상향
export const FITNESS_COACH_FATIGUE_REDUCTION_BONUS_PERCENT = 0.06; // 소폭 상향
export const HEAD_COACH_MORALE_BOOST_PER_SKILL = 1.2; // 소폭 상향
export const MIN_AVAILABLE_COACHES = 6; // 증가
export const MAX_AVAILABLE_COACHES = 9; // 증가
export const COACH_DEPARTURE_CHANCE_NO_SALARY = 0.4; // 감소

export const TACTIC_EFFECTS = {
  [Tactic.BALANCED]: { attackMod: 1.0, midfieldMod: 1.0, defenseMod: 1.0, description: "균형 잡힌 접근 방식입니다." },
  [Tactic.ATTACKING]: { attackMod: 1.18, midfieldMod: 1.0, defenseMod: 0.88, description: "공격력을 강화하지만 수비가 약간 불안정해질 수 있습니다." }, // 공격 효과 증가, 수비 패널티 완화
  [Tactic.DEFENSIVE]: { attackMod: 0.92, midfieldMod: 1.0, defenseMod: 1.18, description: "수비를 강화하지만 공격력이 다소 약화될 수 있습니다." }, // 수비 효과 증가, 공격 패널티 완화
  [Tactic.POSSESSION]: { attackMod: 1.0, midfieldMod: 1.18, defenseMod: 1.0, description: "중원 장악력을 높여 경기를 지배하려 합니다." }, // 미드필드 효과 증가
  [Tactic.COUNTER_ATTACK]: { attackMod: 0.98, midfieldMod: 0.98, defenseMod: 1.12, description: "견고한 수비 후 빠른 역습을 노립니다." }, // 효과 소폭 상향
};

export const COACH_NAMES_FIRST = ["알렉스", "미켈", "율리안", "위르겐", "펩", "카를로", "지네딘", "마우리시오", "안토니오", "루이스"];
export const COACH_NAMES_LAST = ["퍼거슨", "아르테타", "나겔스만", "클롭", "과르디올라", "안첼로티", "지단", "포체티노", "콘테", "엔리케"];

export const getDefaultHeadCoach = (): Coach => ({
  id: uuidv4(),
  name: `${COACH_NAMES_FIRST[Math.floor(Math.random() * COACH_NAMES_FIRST.length)]} ${COACH_NAMES_LAST[Math.floor(Math.random() * COACH_NAMES_LAST.length)]}`,
  role: CoachRole.HEAD_COACH,
  skill: 2, // 초기 스킬 1 -> 2
  weeklySalary: COACH_WEEKLY_SALARY_PER_SKILL_POINT * 2,
  hiringFee: 0, 
  specialtyEffectiveness: COACH_SPECIALTY_EFFECTIVENESS_PER_SKILL_POINT * 2 * 2, 
  icon: '🧠',
});

const STADIUM_LEVELS_DATA: FacilityLevelData[] = [
  { level: 1, effects: { capacity: 5000, ticketIncomePerSeat: 12 }, upgradeCost: 180000, description: "기본 관중석을 갖춘 소규모 경기장입니다." }, // 비용 감소, 수입 증가
  { level: 2, effects: { capacity: 8000, ticketIncomePerSeat: 15 }, upgradeCost: 600000, description: "확장된 관중석과 약간의 편의 시설이 추가되었습니다." }, // 비용 감소, 수입 증가
  { level: 3, effects: { capacity: 12000, ticketIncomePerSeat: 18 }, upgradeCost: 1500000, description: "더 많은 팬을 수용할 수 있는 현대적인 경기장입니다." }, // 비용 감소
  { level: 4, effects: { capacity: 17000, ticketIncomePerSeat: 22 }, upgradeCost: 4000000, description: "지역의 랜드마크가 될 만한 프리미엄 시설을 갖추고 있습니다." }, // 비용 감소
  { level: 5, effects: { capacity: 25000, ticketIncomePerSeat: 25 }, description: "최첨단 시설을 자랑하는 국제 규격의 경기장입니다. (최고 레벨)" },
];

const TRAINING_GROUND_LEVELS_DATA: FacilityLevelData[] = [
  { level: 1, effects: { trainingStrengthBonusPercent: 0.01, trainingFatigueReductionPercent: 0.01 }, upgradeCost: 100000, description: "기본적인 훈련 시설입니다." }, // 비용 감소, 초기 보너스 소폭 추가
  { level: 2, effects: { trainingStrengthBonusPercent: 0.03, trainingFatigueReductionPercent: 0.03 }, upgradeCost: 350000, description: "개선된 훈련 장비와 코칭 지원 시스템이 도입되었습니다." }, // 비용 감소
  { level: 3, effects: { trainingStrengthBonusPercent: 0.05, trainingFatigueReductionPercent: 0.05 }, upgradeCost: 1000000, description: "최신 분석 기술과 전문 훈련 프로그램을 제공합니다." }, // 비용 감소
  { level: 4, effects: { trainingStrengthBonusPercent: 0.08, trainingFatigueReductionPercent: 0.08 }, upgradeCost: 2500000, description: "선수 맞춤형 첨단 훈련 시스템과 회복 시설을 갖추고 있습니다." }, // 비용 감소
  { level: 5, effects: { trainingStrengthBonusPercent: 0.12, trainingFatigueReductionPercent: 0.12 }, description: "세계 최고 수준의 훈련 환경을 제공합니다. (최고 레벨)" }, // 보너스 증가
];

const MEDICAL_CENTER_LEVELS_DATA: FacilityLevelData[] = [
  { level: 1, effects: { matchFatigueReductionPercent: 0.07, trainingInjuryRiskReductionPercent: 0.03, restEffectivenessBoostPercent: 0.07 }, upgradeCost: 120000, description: "기본 응급 처치 및 회복 시설." }, // 비용 감소, 효과 증가
  { level: 2, effects: { matchFatigueReductionPercent: 0.12, trainingInjuryRiskReductionPercent: 0.05, restEffectivenessBoostPercent: 0.12 }, upgradeCost: 500000, description: "물리 치료 및 기초 재활 장비 구비." }, // 비용 감소
  { level: 3, effects: { matchFatigueReductionPercent: 0.18, trainingInjuryRiskReductionPercent: 0.08, restEffectivenessBoostPercent: 0.18 }, upgradeCost: 1200000, description: "전문 의료진과 고급 회복 시스템." }, // 비용 감소
  { level: 4, effects: { matchFatigueReductionPercent: 0.25, trainingInjuryRiskReductionPercent: 0.12, restEffectivenessBoostPercent: 0.25 }, upgradeCost: 3500000, description: "스포츠 과학 분석 및 맞춤형 치료 제공." }, // 비용 감소
  { level: 5, effects: { matchFatigueReductionPercent: 0.30, trainingInjuryRiskReductionPercent: 0.18, restEffectivenessBoostPercent: 0.30 }, description: "최첨단 의료 기술 집약 센터. (최고 레벨)" }, // 효과 증가
];

const YOUTH_ACADEMY_LEVELS_DATA: FacilityLevelData[] = [
  { level: 1, effects: { youthProspectDiscoveryChance: 0.03, youthProspectQualityBonus: 0.3 }, upgradeCost: 70000, description: "지역 유소년 발굴을 위한 기초 시설." }, // 비용 감소, 효과 증가
  { level: 2, effects: { youthProspectDiscoveryChance: 0.05, youthProspectQualityBonus: 0.5 }, upgradeCost: 300000, description: "체계적인 유소년 훈련 프로그램 도입." }, // 비용 감소
  { level: 3, effects: { youthProspectDiscoveryChance: 0.07, youthProspectQualityBonus: 0.7 }, upgradeCost: 800000, description: "전문 유소년 코치진 및 스카우트 운영." }, // 비용 감소
  { level: 4, effects: { youthProspectDiscoveryChance: 0.10, youthProspectQualityBonus: 1.0 }, upgradeCost: 2000000, description: "전국 단위 유망주 발굴 네트워크 구축." }, // 비용 감소
  { level: 5, effects: { youthProspectDiscoveryChance: 0.13, youthProspectQualityBonus: 1.3 }, description: "세계적인 수준의 유소년 육성 시스템. (최고 레벨)" }, // 효과 증가
];
export const YOUTH_PROSPECT_STAT_BOOST_AMOUNT = 1.2; // 유망주 기본 스탯 부스트 증가

const SCOUTING_CENTER_LEVELS_DATA: FacilityLevelData[] = [
  { level: 1, effects: { scoutingAccuracyBonus: 0.07, coachPoolQualityBonus: 0.15 }, upgradeCost: 80000, description: "기본적인 선수 및 코치 정보 수집." }, // 비용 감소, 효과 증가
  { level: 2, effects: { scoutingAccuracyBonus: 0.12, coachPoolQualityBonus: 0.25 }, upgradeCost: 350000, description: "국내 리그 중심의 스카우팅 네트워크." }, // 비용 감소
  { level: 3, effects: { scoutingAccuracyBonus: 0.18, coachPoolQualityBonus: 0.35 }, upgradeCost: 900000, description: "데이터 분석 기반의 스카우팅 팀 운영." }, // 비용 감소
  { level: 4, effects: { scoutingAccuracyBonus: 0.25, coachPoolQualityBonus: 0.45 }, upgradeCost: 2200000, description: "국제 스카우팅 네트워크 확장." }, // 비용 감소
  { level: 5, effects: { scoutingAccuracyBonus: 0.30, coachPoolQualityBonus: 0.60 }, description: "최정상급 정보력과 분석 시스템. (최고 레벨)" }, // 효과 증가
];

const FAN_SHOP_LEVELS_DATA: FacilityLevelData[] = [
  { level: 1, effects: { merchandiseIncomePerWeek: 7000 }, upgradeCost: 30000, description: "소규모 기념품 판매점 운영." }, // 비용 감소, 수입 증가
  { level: 2, effects: { merchandiseIncomePerWeek: 15000 }, upgradeCost: 120000, description: "다양한 상품 구색 및 온라인 판매 시작." }, // 비용 감소
  { level: 3, effects: { merchandiseIncomePerWeek: 30000 }, upgradeCost: 350000, description: "경기장 내 대형 팬 샵 및 마케팅 강화." }, // 비용 감소
  { level: 4, effects: { merchandiseIncomePerWeek: 60000 }, upgradeCost: 800000, description: "브랜드 라이센싱 및 콜라보 상품 출시." }, // 비용 감소
  { level: 5, effects: { merchandiseIncomePerWeek: 120000 }, description: "글로벌 팬 대상의 플래그십 스토어. (최고 레벨)" }, // 수입 증가
];


export const FACILITY_DATA_MAP: Record<FacilityType, { name: string; levels: FacilityLevelData[]; icon: string; maxLevel: number }> = {
  [FacilityType.STADIUM]: { name: "홈 경기장", levels: STADIUM_LEVELS_DATA, icon: "🏟️", maxLevel: STADIUM_LEVELS_DATA.length },
  [FacilityType.TRAINING_GROUND]: { name: "훈련 시설", levels: TRAINING_GROUND_LEVELS_DATA, icon: "🏋️", maxLevel: TRAINING_GROUND_LEVELS_DATA.length },
  [FacilityType.MEDICAL_CENTER]: { name: "의무실", levels: MEDICAL_CENTER_LEVELS_DATA, icon: "⚕️", maxLevel: MEDICAL_CENTER_LEVELS_DATA.length },
  [FacilityType.YOUTH_ACADEMY]: { name: "유소년 아카데미", levels: YOUTH_ACADEMY_LEVELS_DATA, icon: "🧑‍🎓", maxLevel: YOUTH_ACADEMY_LEVELS_DATA.length },
  [FacilityType.SCOUTING_CENTER]: { name: "스카우팅 센터", levels: SCOUTING_CENTER_LEVELS_DATA, icon: "📡", maxLevel: SCOUTING_CENTER_LEVELS_DATA.length },
  [FacilityType.FAN_SHOP]: { name: "팬 샵", levels: FAN_SHOP_LEVELS_DATA, icon: "🛍️", maxLevel: FAN_SHOP_LEVELS_DATA.length },
};

export const getInitialFacilities = (): Facility[] => {
  return Object.values(FacilityType).map(type => {
    const data = FACILITY_DATA_MAP[type];
    const initialLevelData = data.levels[0];
    const nextLevelData = data.levels.length > 1 ? data.levels[1] : undefined;
    return {
      id: uuidv4(),
      type: type,
      name: data.name,
      currentLevelData: initialLevelData, // Ensure upgradeCost is correctly from L1's definition for L1->L2 upgrade
      nextLevelData: nextLevelData ? { ...nextLevelData, upgradeCost: initialLevelData.upgradeCost } : undefined,
      maxLevel: data.maxLevel,
      icon: data.icon,
    };
  });
};

export const DELEGATION_INTERVAL_MS = 2500; // 위임 모드 속도 약간 증가
export const DELEGATION_ACTION_DELAY_MS = 150; // 위임 모드 액션 딜레이 감소
export const DELEGATION_MIN_MORALE_TARGET = 65; 
export const DELEGATION_HIRE_COACH_CHANCE = 0.12; 
export const DELEGATION_UPGRADE_FACILITY_CHANCE = 0.07; 
export const DELEGATION_FACILITY_UPGRADE_BUDGET_THRESHOLD = 300000; // 기준 완화
export const DELEGATION_MAX_TRAINING_ACTIONS_PER_CYCLE = 2;
export const DELEGATION_STRONG_OPPONENT_THRESHOLD_DIFFERENCE = 12; 
export const DELEGATION_WEAK_OPPONENT_THRESHOLD_DIFFERENCE = -18; 
export const DELEGATION_HIGH_FATIGUE_FOR_TACTICS = 70;
