
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Club, GameState, LeagueTeam, TrainingFocus, MatchResult, FinanceDataPoint, Coach, CoachRole, Tactic, Facility, FacilityType, FacilityLevelData, DetailedTeamStrength, CalculatedOverallStrength } from './types';
import {
  INITIAL_BUDGET, INITIAL_MORALE, INITIAL_FAN_HAPPINESS, INITIAL_DETAILED_TEAM_STRENGTH, INITIAL_FATIGUE,
  TRAINING_COST_PER_WEEK, BASE_TRAINING_POINTS_PER_FOCUS, TRAINING_MORALE_COST, REST_MORALE_GAIN,
  MATCH_WIN_BONUS, MATCH_DRAW_BONUS, MATCH_LOSS_PENALTY, WEEKS_PER_SEASON,
  OPPONENT_TEAMS_DATA, MAX_STAT_VALUE, MIN_STAT_VALUE, MAX_FATIGUE, MIN_FATIGUE,
  MATCH_MORALE_WIN, MATCH_MORALE_DRAW, MATCH_MORALE_LOSS, MATCH_FANS_WIN, MATCH_FANS_DRAW, MATCH_FANS_LOSS,
  TRAINING_FATIGUE_GAIN, REST_FATIGUE_REDUCTION, WEEKLY_FATIGUE_INCREASE, MATCH_FATIGUE_GAIN,
  HIGH_FATIGUE_THRESHOLD, VERY_HIGH_FATIGUE_THRESHOLD, LOW_FATIGUE_THRESHOLD,
  STAT_CHANGE_CHANCE_HIGH_FATIGUE, STAT_CHANGE_CHANCE_LOW_FATIGUE_HIGH_MORALE,
  REST_COST_PER_WEEK, LOW_FATIGUE_FOR_PENALTY_THRESHOLD, REST_STAT_DECREASE_CHANCE_LOW_FATIGUE,
  HIGH_MORALE_FOR_REDUCED_REST_GAIN, REST_MORALE_GAIN_REDUCED_FACTOR,
  INITIAL_TACTIC, MAX_COACHES_PER_ROLE, COACH_SKILL_MIN, COACH_SKILL_MAX,
  COACH_WEEKLY_SALARY_PER_SKILL_POINT, COACH_HIRING_FEE_PER_SKILL_POINT,
  COACH_SPECIALTY_EFFECTIVENESS_PER_SKILL_POINT, FITNESS_COACH_FATIGUE_REDUCTION_BONUS_PERCENT,
  HEAD_COACH_MORALE_BOOST_PER_SKILL, MIN_AVAILABLE_COACHES, MAX_AVAILABLE_COACHES,
  COACH_NAMES_FIRST, COACH_NAMES_LAST, getDefaultHeadCoach, TACTIC_EFFECTS, COACH_DEPARTURE_CHANCE_NO_SALARY,
  FACILITY_DATA_MAP, getInitialFacilities, BASE_ATTENDANCE_FACTOR, FAN_HAPPINESS_ATTENDANCE_IMPACT,
  DELEGATION_INTERVAL_MS, DELEGATION_ACTION_DELAY_MS, DELEGATION_MIN_MORALE_TARGET,
  DELEGATION_HIRE_COACH_CHANCE, DELEGATION_UPGRADE_FACILITY_CHANCE,
  DELEGATION_FACILITY_UPGRADE_BUDGET_THRESHOLD, DELEGATION_MAX_TRAINING_ACTIONS_PER_CYCLE,
  DELEGATION_STRONG_OPPONENT_THRESHOLD_DIFFERENCE, DELEGATION_WEAK_OPPONENT_THRESHOLD_DIFFERENCE,
  DELEGATION_HIGH_FATIGUE_FOR_TACTICS,
  STAT_DECAY_THRESHOLD, STAT_DECAY_CHANCE, STAT_DECAY_AMOUNT, YOUTH_PROSPECT_STAT_BOOST_AMOUNT
} from './constants';
import StatsPanel from './components/StatsPanel';
import FinanceChart from './components/FinanceChart';
import LeagueTable from './components/LeagueTable';
import TrainingModal from './components/TrainingModal';
import MatchResultModal from './components/MatchResultModal';
import GameLog from './components/GameLog';
import CoachingStaffModal from './components/CoachingStaffModal';
import TacticsModal from './components/TacticsModal';
import FacilitiesModal from './components/FacilitiesModal';
import { BoltIcon, CalendarDaysIcon, ListBulletIcon, FireIcon, UserGroupIcon, ClipboardDocumentListIcon, BuildingOfficeIcon as FacilitiesIcon, CogIcon as DelegateIcon } from './components/IconComponents';
import { v4 as uuidv4 } from 'uuid';

const SAVE_GAME_KEY = 'footballManagerSaveData_v2'; // 버전 업데이트

const playerNames = ["김민준", "박서준", "이도현", "최우진", "강지훈", "윤현우", "임도윤", "정승호", "손흥민", "황희찬", "이강인", "김판곤"];
const getRandomPlayerName = () => playerNames[Math.floor(Math.random() * playerNames.length)];

const getRandomMatchTime = (currentEvents: number, totalEvents: number): string => {
  const totalMatchMinutes = 90;
  const eventRatio = totalEvents > 0 ? currentEvents / totalEvents : 0;
  const minuteBase = Math.floor(eventRatio * totalMatchMinutes);
  const randomOffset = totalEvents > 0 ? Math.floor(Math.random() * (totalMatchMinutes / totalEvents)) : 0;
  const minute = minuteBase + randomOffset;
  
  const clampedMinute = Math.max(1, Math.min(totalMatchMinutes, minute)); 

  if (clampedMinute <= 45) {
    return `전반 ${clampedMinute}분`;
  } else {
    return `후반 ${clampedMinute - 45}분`;
  }
};

export const calculateOverallStrength = (detailedStrength: DetailedTeamStrength): CalculatedOverallStrength => {
  // 가중치는 게임 밸런스에 맞게 조정 필요
  const attack = (detailedStrength.shooting * 0.4 + detailedStrength.dribbling * 0.3 + detailedStrength.heading * 0.15 + detailedStrength.pace * 0.15);
  const midfield = (detailedStrength.passing * 0.4 + detailedStrength.dribbling * 0.2 + detailedStrength.tackling * 0.15 + detailedStrength.stamina * 0.25);
  const defense = (detailedStrength.tackling * 0.4 + detailedStrength.heading * 0.25 + detailedStrength.goalkeeping * 0.35); // 골키퍼 능력 반영
  return {
    attack: parseFloat(attack.toFixed(1)),
    midfield: parseFloat(midfield.toFixed(1)),
    defense: parseFloat(defense.toFixed(1)),
  };
};

const generateRandomCoach = (existingCoaches: Coach[], clubFacilities: Facility[]): Coach => {
  const scoutingCenter = clubFacilities.find(f => f.type === FacilityType.SCOUTING_CENTER);
  const coachQualityBonus = scoutingCenter?.currentLevelData.effects.coachPoolQualityBonus || 0;

  const availableRoles = Object.values(CoachRole).filter(role => {
    if (role === CoachRole.HEAD_COACH) return !existingCoaches.some(c => c.role === CoachRole.HEAD_COACH);
    return !existingCoaches.some(c => c.role === role);
  });

  const role = availableRoles.length > 0 ? availableRoles[Math.floor(Math.random() * availableRoles.length)] : CoachRole.ATTACK_COACH;
  
  let baseSkill = Math.floor(Math.random() * (COACH_SKILL_MAX - COACH_SKILL_MIN + 1)) + COACH_SKILL_MIN;
  baseSkill += coachQualityBonus; // 스카우팅 센터 보너스
  const skill = Math.max(COACH_SKILL_MIN, Math.min(COACH_SKILL_MAX, parseFloat(baseSkill.toFixed(1)))); // 최종 스킬 범위 제한

  const name = `${COACH_NAMES_FIRST[Math.floor(Math.random() * COACH_NAMES_FIRST.length)]} ${COACH_NAMES_LAST[Math.floor(Math.random() * COACH_NAMES_LAST.length)]}`;
  
  let icon = '❓';
  if (role === CoachRole.HEAD_COACH) icon = '🧠';
  else if (role === CoachRole.ATTACK_COACH) icon = '⚔️';
  else if (role === CoachRole.MIDFIELD_COACH) icon = '⚙️';
  else if (role === CoachRole.DEFENSE_COACH) icon = '🛡️';
  else if (role === CoachRole.FITNESS_COACH) icon = '💪';

  return {
    id: uuidv4(),
    name,
    role,
    skill,
    weeklySalary: skill * COACH_WEEKLY_SALARY_PER_SKILL_POINT,
    hiringFee: skill * COACH_HIRING_FEE_PER_SKILL_POINT,
    specialtyEffectiveness: skill * COACH_SPECIALTY_EFFECTIVENESS_PER_SKILL_POINT,
    icon
  };
};

const generateInitialAvailableCoaches = (numCoaches: number, clubFacilities: Facility[]): Coach[] => {
  const coaches: Coach[] = [];
  for (let i = 0; i < numCoaches; i++) {
    coaches.push(generateRandomCoach(coaches, clubFacilities)); 
  }
  const ensureRoles = [CoachRole.ATTACK_COACH, CoachRole.MIDFIELD_COACH, CoachRole.DEFENSE_COACH, CoachRole.FITNESS_COACH];
  ensureRoles.forEach(role => {
    if (!coaches.some(c => c.role === role)) {
        if (coaches.length < MAX_AVAILABLE_COACHES) {
             coaches.push(generateRandomCoach([ ...coaches, getDefaultHeadCoach()], clubFacilities)); 
        }
    }
  });
  return coaches.slice(0, MAX_AVAILABLE_COACHES);
};


const saveGameStateToLocalStorage = (state: GameState | null) => {
  try {
    if (state) {
      const serializedState = JSON.stringify(state);
      localStorage.setItem(SAVE_GAME_KEY, serializedState);
    } else {
      localStorage.removeItem(SAVE_GAME_KEY);
    }
  } catch (error)
{
    console.error("로컬 스토리지에 게임 저장 실패:", error);
  }
};

const loadGameStateFromLocalStorage = (): GameState | null => {
  try {
    const serializedState = localStorage.getItem(SAVE_GAME_KEY);
    if (serializedState === null) {
      return null;
    }
    const storedState = JSON.parse(serializedState);
    if (storedState && storedState.club && storedState.club.teamStrength && storedState.club.teamStrength.shooting !== undefined && storedState.league && storedState.isInitialized !== undefined) {
        const loaded = storedState as GameState;
        loaded.isDelegated = loaded.isDelegated || false; 
        // 이전 버전 호환: facilities가 없을 경우 초기화
        if (!loaded.club.facilities || loaded.club.facilities.length === 0) {
            loaded.club.facilities = getInitialFacilities();
        }
        // DetailedTeamStrength 필드 확인 및 초기화 (이전 버전 호환)
        const defaultDetailedStrength = INITIAL_DETAILED_TEAM_STRENGTH;
        for (const key in defaultDetailedStrength) {
            if (loaded.club.teamStrength[key as keyof DetailedTeamStrength] === undefined) {
                loaded.club.teamStrength[key as keyof DetailedTeamStrength] = defaultDetailedStrength[key as keyof DetailedTeamStrength];
            }
        }
        return loaded;
    }
    console.warn("저장된 게임 데이터 형식이 맞지 않거나 손상되었습니다. 새 게임을 시작합니다.");
    localStorage.removeItem(SAVE_GAME_KEY); // 손상된 데이터 제거
    return null; 
  } catch (error) {
    console.error("로컬 스토리지에서 게임 불러오기 실패:", error);
    return null;
  }
};


const App: React.FC = () => {
  const [clubNameInput, setClubNameInput] = useState<string>('유밥FC');
  const [isLoadedFromStorage, setIsLoadedFromStorage] = useState(false);
  const initialLoadProcessed = useRef(false);

  const [gameState, setGameState] = useState<GameState | null>(() => {
    const loadedState = loadGameStateFromLocalStorage();
    if (loadedState) {
      return loadedState;
    }
    return null;
  });
  
  const gameStateRef = useRef(gameState);
  useEffect(() => {
      gameStateRef.current = gameState;
  }, [gameState]);

  const delegationIntervalId = useRef<number | null>(null);


  const addLog = useCallback((message: string, isDelegationMessage: boolean = false) => {
    setGameState(prev => {
      if (!prev) return null;
      if (message.includes("저장된 게임을 불러왔습니다.") && prev.gameLog.some(log => log.includes("저장된 게임을 불러왔습니다."))) {
        return prev;
      }
      const prefix = isDelegationMessage ? "[위임] " : "";
      return { ...prev, gameLog: [...prev.gameLog.slice(-50), prefix + message] };
    });
  }, []);

  useEffect(() => {
    if (!initialLoadProcessed.current && gameState && loadGameStateFromLocalStorage() !== null) {
      setIsLoadedFromStorage(true);
    }
    initialLoadProcessed.current = true;
  }, [gameState]); 

  useEffect(() => {
    if (isLoadedFromStorage && gameState && gameState.isInitialized && !gameState.isGameOver) {
      if (!gameState.gameLog.some(log => log.startsWith("저장된 게임을 불러왔습니다.") || log.startsWith("[위임] 저장된 게임을 불러왔습니다."))) {
        addLog("저장된 게임을 불러왔습니다. (시즌: " + gameState.season + ", 주차: " + gameState.currentWeek + ")");
      }
      setIsLoadedFromStorage(false); 
    }
  }, [isLoadedFromStorage, gameState, addLog]);


  useEffect(() => {
    if (gameState && gameState.isInitialized && !gameState.isGameOver) {
      saveGameStateToLocalStorage(gameState);
    }
  }, [gameState]);


  const initializeGame = useCallback((name: string) => {
    localStorage.removeItem(SAVE_GAME_KEY); 

    const playerTeamId = uuidv4();
    const initialOverallStrength = calculateOverallStrength(INITIAL_DETAILED_TEAM_STRENGTH);
    const playerTeam: LeagueTeam = {
      id: playerTeamId,
      name: name,
      isPlayerTeam: true,
      strength: (initialOverallStrength.attack + initialOverallStrength.midfield + initialOverallStrength.defense) / 3,
      points: 0, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0,
    };

    const initialLeague: LeagueTeam[] = [
      playerTeam,
      ...OPPONENT_TEAMS_DATA.slice(0, 19).map(op => ({ 
        ...op,
        isPlayerTeam: false,
        points: 0, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0,
      }))
    ];
    
    const initialBudget = INITIAL_BUDGET;
    const initialFacilities = getInitialFacilities();
    const initialCoaches = [getDefaultHeadCoach()];
    const initialAvailableCoaches = generateInitialAvailableCoaches(
        MIN_AVAILABLE_COACHES + Math.floor(Math.random() * (MAX_AVAILABLE_COACHES - MIN_AVAILABLE_COACHES + 1)),
        initialFacilities
    );


    const newGameState: GameState = {
      club: {
        name: name,
        budget: initialBudget,
        teamStrength: { ...INITIAL_DETAILED_TEAM_STRENGTH },
        morale: INITIAL_MORALE,
        fanHappiness: INITIAL_FAN_HAPPINESS,
        fatigue: INITIAL_FATIGUE,
        coaches: initialCoaches,
        currentTactic: INITIAL_TACTIC,
        facilities: initialFacilities,
      },
      league: initialLeague,
      currentWeek: 1,
      season: 1,
      financialHistory: [{ week: 0, budget: initialBudget }],
      gameLog: [`환영합니다, 감독님! ${name}의 지휘봉을 잡으셨습니다. 행운을 빕니다! 현재 피로도: ${INITIAL_FATIGUE}`],
      isInitialized: true,
      showTrainingModal: false,
      showLeagueTableModal: false,
      showMatchResultModal: false,
      lastMatchInfo: null,
      isGameOver: false,
      gameOverMessage: "",
      availableCoaches: initialAvailableCoaches,
      showCoachingStaffModal: false,
      showTacticsModal: false,
      showFacilitiesModal: false,
      isDelegated: false,
    };
    setGameState(newGameState);
  }, []);


  const handleTrainingSelection = useCallback((focus: TrainingFocus, isDelegatedAction: boolean = false) => {
    if (!gameStateRef.current || gameStateRef.current.isGameOver) return;

    setGameState(prev => {
      if (!prev) return null;
      let newBudget = prev.club.budget;
      let newDetailedStrength = { ...prev.club.teamStrength };
      let newMorale = prev.club.morale;
      let newFatigue = prev.club.fatigue;
      let logMessage = "";
      const clubCoaches = prev.club.coaches;
      const clubFacilities = prev.club.facilities;
      const clubName = prev.club.name;

      const fitnessCoach = clubCoaches.find(c => c.role === CoachRole.FITNESS_COACH);
      const fitnessBonus = fitnessCoach ? fitnessCoach.specialtyEffectiveness * FITNESS_COACH_FATIGUE_REDUCTION_BONUS_PERCENT : 0;
      
      const trainingGround = clubFacilities.find(f => f.type === FacilityType.TRAINING_GROUND);
      const tgStrengthBonus = trainingGround?.currentLevelData.effects.trainingStrengthBonusPercent || 0;
      const tgFatigueReduction = trainingGround?.currentLevelData.effects.trainingFatigueReductionPercent || 0;

      const medicalCenter = clubFacilities.find(f => f.type === FacilityType.MEDICAL_CENTER);
      const restEffectivenessBoost = medicalCenter?.currentLevelData.effects.restEffectivenessBoostPercent || 0;
      const trainingInjuryRiskReduction = medicalCenter?.currentLevelData.effects.trainingInjuryRiskReductionPercent || 0;

      if (focus === TrainingFocus.REST) {
        if (newBudget < REST_COST_PER_WEEK) {
          addLog(`휴식을 위한 예산이 부족합니다. (필요: ${REST_COST_PER_WEEK.toLocaleString()}원)`, isDelegatedAction);
          return { ...prev, showTrainingModal: !isDelegatedAction ? false : prev.showTrainingModal };
        }
        newBudget -= REST_COST_PER_WEEK;
        logMessage = `팀 휴식. 비용: ${REST_COST_PER_WEEK.toLocaleString()}원. `;

        let actualMoraleGain = REST_MORALE_GAIN;
        if (newMorale >= HIGH_MORALE_FOR_REDUCED_REST_GAIN) {
          actualMoraleGain = Math.round(REST_MORALE_GAIN * REST_MORALE_GAIN_REDUCED_FACTOR);
          logMessage += `이미 팀 사기가 높아 사기 증가량이 감소합니다. `;
        }
        newMorale = Math.min(MAX_STAT_VALUE, newMorale + actualMoraleGain);
        
        const fatigueReduction = REST_FATIGUE_REDUCTION * (1 + fitnessBonus) * (1 + restEffectivenessBoost); 
        newFatigue = Math.max(MIN_FATIGUE, newFatigue - fatigueReduction);
        logMessage += `사기 ${actualMoraleGain > 0 ? '+' : ''}${actualMoraleGain} (현재 ${newMorale}). 피로도 ${fatigueReduction.toFixed(1)} 감소 (현재 ${newFatigue.toFixed(1)}).`;
        if (fitnessCoach) logMessage += ` (피트니스 코치 보너스: ${(fitnessBonus*100).toFixed(1)}%)`;
        if (restEffectivenessBoost > 0) logMessage += ` (의무실 보너스: ${(restEffectivenessBoost*100).toFixed(1)}%)`;

        if (prev.club.fatigue < LOW_FATIGUE_FOR_PENALTY_THRESHOLD && Math.random() < REST_STAT_DECREASE_CHANCE_LOW_FATIGUE) {
          const statsKeys = Object.keys(newDetailedStrength) as (keyof DetailedTeamStrength)[];
          const statToDecrease = statsKeys[Math.floor(Math.random() * statsKeys.length)];
          newDetailedStrength[statToDecrease] = Math.max(MIN_STAT_VALUE, newDetailedStrength[statToDecrease] - 1);
          logMessage += ` 너무 낮은 피로 상태에서의 휴식으로 ${statToDecrease} 능력치 1 감소 (현재 ${newDetailedStrength[statToDecrease]}).`;
        }
        
      } else { 
        if (newBudget < TRAINING_COST_PER_WEEK) {
          addLog("전문 훈련을 위한 예산이 부족합니다.", isDelegatedAction);
          return { ...prev, showTrainingModal: !isDelegatedAction ? false : prev.showTrainingModal };
        }
        newBudget -= TRAINING_COST_PER_WEEK;
        logMessage += `훈련 비용: ${TRAINING_COST_PER_WEEK.toLocaleString()}원. `;
        
        let totalPointsToDistribute = BASE_TRAINING_POINTS_PER_FOCUS * (1 + tgStrengthBonus);
        let fatigueFactor = 1.0;
        let injuryRiskFactor = 1.0;

        if (prev.club.fatigue >= VERY_HIGH_FATIGUE_THRESHOLD) {
          totalPointsToDistribute = -1.5; // 능력치 하락폭 증가
          logMessage += "선수들이 극도로 지쳐있어 오히려 능력치가 하락합니다! ";
          injuryRiskFactor = 1.5; // 부상 위험 증가
        } else if (prev.club.fatigue >= HIGH_FATIGUE_THRESHOLD) {
          totalPointsToDistribute *= 0.5; 
          logMessage += "선수들이 지쳐있어 훈련 효과가 절반입니다. ";
          injuryRiskFactor = 1.2;
        } else if (prev.club.fatigue < LOW_FATIGUE_THRESHOLD) {
           totalPointsToDistribute *= 1.2; 
           logMessage += "선수들의 컨디션이 좋아 훈련 효과가 추가로 증가합니다! ";
           injuryRiskFactor = 0.8;
        }
        
        // 의무실의 훈련 부상 위험 감소 효과 적용
        injuryRiskFactor *= (1 - trainingInjuryRiskReduction);

        let affectedStats: { key: keyof DetailedTeamStrength, coachBonus: number, weight: number }[] = [];
        let coachName = "";

        if (focus === TrainingFocus.ATTACK) {
            const coach = clubCoaches.find(c => c.role === CoachRole.ATTACK_COACH);
            const coachBonus = coach ? coach.specialtyEffectiveness : 0;
            if (coach) coachName = coach.name;
            affectedStats = [
                { key: 'shooting', coachBonus, weight: 0.4 },
                { key: 'dribbling', coachBonus, weight: 0.3 },
                { key: 'heading', coachBonus, weight: 0.15 }, // 공격 헤딩
                { key: 'pace', coachBonus, weight: 0.15 }
            ];
            logMessage += `공격 훈련.`;
        } else if (focus === TrainingFocus.MIDFIELD) {
            const coach = clubCoaches.find(c => c.role === CoachRole.MIDFIELD_COACH);
            const coachBonus = coach ? coach.specialtyEffectiveness : 0;
            if (coach) coachName = coach.name;
            affectedStats = [
                { key: 'passing', coachBonus, weight: 0.4 },
                { key: 'dribbling', coachBonus, weight: 0.2 },
                { key: 'tackling', coachBonus, weight: 0.15 }, // 미드필더 태클
                { key: 'stamina', coachBonus, weight: 0.25 }
            ];
            logMessage += `미드필드 훈련.`;
        } else if (focus === TrainingFocus.DEFENSE) {
            const coach = clubCoaches.find(c => c.role === CoachRole.DEFENSE_COACH);
            const coachBonus = coach ? coach.specialtyEffectiveness : 0;
            if (coach) coachName = coach.name;
            affectedStats = [
                { key: 'tackling', coachBonus, weight: 0.4 },
                { key: 'heading', coachBonus, weight: 0.25 }, // 수비 헤딩
                { key: 'goalkeeping', coachBonus, weight: 0.35 }
            ];
            logMessage += `수비 훈련.`;
        }

        if (coachName) logMessage += ` (${coachName} 코치 보너스 적용)`;
        if (tgStrengthBonus > 0) logMessage += ` (훈련시설 보너스: +${(tgStrengthBonus*100).toFixed(0)}%)`;
        if (trainingInjuryRiskReduction > 0 && injuryRiskFactor < 1.0 ) logMessage += ` (의무실 효과로 부상 위험 감소)`;

        affectedStats.forEach(stat => {
            // 능력치 하락 시 코치 보너스도 부정적으로 작용하도록 (또는 긍정적 효과 감소)
            const effectiveCoachBonus = totalPointsToDistribute > 0 ? stat.coachBonus : -stat.coachBonus * 0.5;
            let gain = (totalPointsToDistribute * stat.weight) + effectiveCoachBonus;
            // 극심한 피로로 인한 능력치 하락 시, 부상 위험 팩터 적용
            if (totalPointsToDistribute < 0 && Math.random() < (0.2 * injuryRiskFactor) ) { // 20% 기본 확률에 위험 팩터 적용
                gain *= 1.5; // 하락폭 증대
                logMessage += ` ${stat.key} 부상 위험!`;
            }
            const oldStatValue = newDetailedStrength[stat.key];
            newDetailedStrength[stat.key] = Math.max(MIN_STAT_VALUE, Math.min(MAX_STAT_VALUE, parseFloat((oldStatValue + gain).toFixed(1))));
            logMessage += ` ${stat.key} ${gain >= 0 ? '+' : ''}${gain.toFixed(1)} (현재 ${newDetailedStrength[stat.key]}).`;
        });
        
        const fatigueGain = TRAINING_FATIGUE_GAIN * (1 - fitnessBonus) * (1 - tgFatigueReduction); 
        newFatigue = Math.min(MAX_FATIGUE, newFatigue + fatigueGain);
        if (fitnessBonus > 0) logMessage += `(피트니스 코치 덕에 피로도 증가량 ${(fitnessBonus*100).toFixed(1)}% 감소) `;
        if (tgFatigueReduction > 0) logMessage += `(훈련시설 덕에 피로도 증가량 ${(tgFatigueReduction*100).toFixed(0)}% 추가 감소) `;
        
        const moraleCost = TRAINING_MORALE_COST + (prev.club.fatigue >= HIGH_FATIGUE_THRESHOLD ? 5 : 0);
        newMorale = Math.max(MIN_STAT_VALUE, newMorale - moraleCost);
        
        logMessage += ` 사기 ${moraleCost} 감소 (현재 ${newMorale}). 피로도 ${fatigueGain.toFixed(1)} 증가 (현재 ${newFatigue.toFixed(1)}).`;
      }
      addLog(logMessage + ` 예산: ${newBudget.toLocaleString()}원.`, isDelegatedAction);

      if (newBudget <= 0 && !prev.isGameOver) {
        const gameOverMsg = `자금난으로 인해 ${clubName}에서 해고되었습니다. 최종 예산: ${newBudget.toLocaleString()}원.`;
        addLog(gameOverMsg, isDelegatedAction);
        return {
          ...prev,
          club: { ...prev.club, budget: newBudget, teamStrength: newDetailedStrength, morale: newMorale, fatigue: newFatigue },
          isGameOver: true,
          gameOverMessage: gameOverMsg,
          showTrainingModal: false, showCoachingStaffModal: false, showTacticsModal: false, showFacilitiesModal: false, isDelegated: false,
        };
      }

      return {
        ...prev,
        club: { ...prev.club, budget: newBudget, teamStrength: newDetailedStrength, morale: newMorale, fatigue: newFatigue },
        showTrainingModal: !isDelegatedAction ? false : prev.showTrainingModal,
      };
    });
  }, [addLog]);

  const simulateMatch = useCallback((playerTeam: LeagueTeam, opponentTeam: LeagueTeam, playerClub: Club) => {
    const eventLogs: string[] = [];
    let playerGoals = 0;
    let opponentGoals = 0;
    const { teamStrength, fatigue, currentTactic, coaches, facilities, fanHappiness } = playerClub;

    const overallPlayerStrength = calculateOverallStrength(teamStrength);
    const tacticEffect = TACTIC_EFFECTS[currentTactic];
    const fatigueModifier = 1 - (fatigue / (MAX_FATIGUE * 2.5)); // 피로도 영향 약간 줄임

    const headCoach = coaches.find(c => c.role === CoachRole.HEAD_COACH);
    const headCoachMatchBonus = headCoach ? headCoach.skill * 0.015 : 0; // 감독 보너스 약간 상향

    const effectivePlayerAttack = overallPlayerStrength.attack * tacticEffect.attackMod * fatigueModifier * (1 + headCoachMatchBonus);
    const effectivePlayerMidfield = overallPlayerStrength.midfield * tacticEffect.midfieldMod * fatigueModifier * (1 + headCoachMatchBonus);
    const effectivePlayerDefense = overallPlayerStrength.defense * tacticEffect.defenseMod * fatigueModifier * (1 + headCoachMatchBonus);
    
    let counterAttackSuccessRateBoost = (currentTactic === Tactic.COUNTER_ATTACK) ? 0.15 : 0;

    // 상대팀 분석 정확도 (스카우팅 센터 효과)
    const scoutingCenter = facilities.find(f => f.type === FacilityType.SCOUTING_CENTER);
    const scoutingBonus = scoutingCenter?.currentLevelData.effects.scoutingAccuracyBonus || 0;
    const opponentStrengthErrorRange = 10 * (1 - scoutingBonus); // 최대 오차 +-10 에서 보너스만큼 감소
    const perceivedOpponentStrength = Math.max(10, opponentTeam.strength + (Math.random() * opponentStrengthErrorRange * 2) - opponentStrengthErrorRange);


    const attackFactor = effectivePlayerAttack / Math.max(1, perceivedOpponentStrength * (0.85 / tacticEffect.defenseMod)); 
    const defenseFactor = effectivePlayerDefense / Math.max(1, perceivedOpponentStrength * (1.15 / tacticEffect.attackMod));


    if (Math.random() < attackFactor * 0.28 + effectivePlayerMidfield/280 + (Math.random() < counterAttackSuccessRateBoost ? 0.1 : 0)) playerGoals++;
    if (Math.random() < attackFactor * 0.23 + effectivePlayerMidfield/330 + (Math.random() < counterAttackSuccessRateBoost ? 0.08 : 0)) playerGoals++;
    if (Math.random() < attackFactor * 0.18 + effectivePlayerMidfield/380 && playerGoals > 0) playerGoals++; 
    if (Math.random() < 0.04 * fatigueModifier) playerGoals++;

    if (Math.random() < (1/defenseFactor) * 0.28 + (100-effectivePlayerMidfield)/280) opponentGoals++;
    if (Math.random() < (1/defenseFactor) * 0.23 + (100-effectivePlayerMidfield)/330) opponentGoals++;
    if (Math.random() < (1/defenseFactor) * 0.18 + (100-effectivePlayerMidfield)/380 && opponentGoals > 0) opponentGoals++;
    if (Math.random() < 0.04) opponentGoals++; 
    
    playerGoals = Math.min(playerGoals, 7); 
    opponentGoals = Math.min(opponentGoals, 7);

    const totalEventsToLog = 5 + Math.floor(Math.random() * 5);
    let currentHomeGoals = 0;
    let currentAwayGoals = 0;

     const eventTemplates = {
      goalByPlayer: [
        "{time}: 골! {playerName} ({teamName}) 선수가 {tacticAdverb} 골망을 가릅니다!",
        "{time}: {teamName} 득점! {playerName}의 침착한 마무리!",
        "{time}: {playerName} ({teamName}) 돌파 후 강력한 슈팅, 골인!",
      ],
      goalByOpponent: [
        "{time}: 실점. {opponentName}의 {playerName} 선수에게 일격을 당했습니다.",
        "{time}: {opponentName}의 {playerName} 선수, 기회를 놓치지 않고 득점합니다.",
        "{time}: 아쉬운 실점. {opponentName}의 {playerName}의 날카로운 공격이 골로 이어집니다.",
      ],
      playerMiss: [
        "{time}: {playerName} ({teamName})의 결정적인 슈팅! 아쉽게 골문을 벗어납니다.",
        "{time}: {teamName} 좋은 공격 찬스! {playerName}의 슛이 골키퍼 정면으로 향합니다.",
        "{time}: {playerName} ({teamName})의 회심의 일격, 골포스트를 강타합니다!",
      ],
      opponentMiss: [
        "{time}: {opponentName}의 위협적인 슈팅! 다행히 골문을 벗어납니다.",
        "{time}: {teamName} 골키퍼 ({randomPlayerName}, GK스탯: ${teamStrength.goalkeeping.toFixed(0)})의 슈퍼 세이브! {opponentName}의 결정적 슈팅을 막아냅니다!",
        "{time}: {opponentName}의 공격, {teamName} 수비가 잘 막아냈습니다.",
      ],
      foulByPlayer: [
        "{time}: {playerName} ({teamName}) 선수의 다소 거친 파울. 경고를 받습니다.",
        "{time}: {teamName} 진영에서 파울. {opponentName}에게 프리킥이 주어집니다.",
      ],
      foulByOpponent: [
        "{time}: {opponentName} 선수의 파울! {teamName}이(가) 좋은 위치에서 프리킥을 얻습니다.",
        "{time}: 상대팀의 거친 수비, {randomPlayerName} ({opponentName}) 선수에게 옐로 카드가 주어집니다.",
      ],
      generalPlay: [
        "{time}: 양 팀, 중원에서 치열한 공방전을 펼치고 있습니다. ({tacticType} 전술 가동 중)",
        "{time}: {teamName}이(가) {tacticAdverb} 경기를 주도하려 합니다.",
        "{time}: {opponentName}의 빠른 역습 시도, {teamName} 수비가 침착하게 막아냅니다.",
        "{time}: 경기가 잠시 소강상태에 접어들었습니다. 선수들 숨을 고르네요.",
      ],
    };
    
    const tacticAdverbs: {[key in Tactic]?: string} = {
        [Tactic.ATTACKING]: "맹렬하게 공격하며",
        [Tactic.DEFENSIVE]: "신중하게 수비하며",
        [Tactic.POSSESSION]: "점유율을 높이며",
        [Tactic.COUNTER_ATTACK]: "역습을 노리며",
        [Tactic.BALANCED]: "균형을 유지하며",
    };
    
    eventLogs.push(`주심 휘슬! ${playerTeam.name} 대 ${opponentTeam.name}의 경기가 시작됩니다! (우리팀 피로도: ${fatigue.toFixed(1)}, 전술: ${currentTactic}) (상대팀 예상 전력: ${perceivedOpponentStrength.toFixed(0)}, 실제: ${opponentTeam.strength})`);


    for (let i = 0; i < totalEventsToLog; i++) {
      const time = getRandomMatchTime(i + 1, totalEventsToLog);
      let eventKey = 'generalPlay';
      let eventParams: { [key: string]: string } = {
        time,
        teamName: playerTeam.name,
        opponentName: opponentTeam.name,
        playerName: getRandomPlayerName(),
        randomPlayerName: getRandomPlayerName(),
        tacticType: currentTactic,
        tacticAdverb: tacticAdverbs[currentTactic] || "전략적으로"
      };

      const randomChoice = Math.random();
      const forceGoalBuffer = Math.max(0, (playerGoals - currentHomeGoals)) + Math.max(0, (opponentGoals - currentAwayGoals));

      if (i >= totalEventsToLog - forceGoalBuffer) { 
          if (currentHomeGoals < playerGoals) {
              eventKey = 'goalByPlayer';
              currentHomeGoals++;
          } else if (currentAwayGoals < opponentGoals) {
              eventKey = 'goalByOpponent';
              currentAwayGoals++;
          } else { 
              eventKey = 'generalPlay';
          }
      } else { 
          if (currentHomeGoals < playerGoals && randomChoice < 0.25 * fatigueModifier * tacticEffect.attackMod) {
            eventKey = 'goalByPlayer';
            currentHomeGoals++;
          } else if (currentAwayGoals < opponentGoals && randomChoice < 0.50 / tacticEffect.defenseMod) {
            eventKey = 'goalByOpponent';
            currentAwayGoals++;
          } else if (randomChoice < (0.65 * fatigueModifier * tacticEffect.midfieldMod) ) {
            eventKey = 'playerMiss';
          } else if (randomChoice < 0.80) {
            eventKey = 'opponentMiss';
          } else if (randomChoice < (0.90 + 0.05 * (1-fatigueModifier))) { 
            eventKey = Math.random() < 0.5 ? 'foulByPlayer' : 'foulByOpponent';
          } else {
            eventKey = 'generalPlay';
          }
      }
      // @ts-ignore      
      let logEntryTemplate = eventTemplates[eventKey][Math.floor(Math.random() * eventTemplates[eventKey].length)];
      let logEntry = logEntryTemplate;
      for (const key in eventParams) {
        logEntry = logEntry.replace(new RegExp(`{${key}}`, 'g'), eventParams[key]);
      }
       logEntry = logEntry.replace(/\$\{teamStrength\.goalkeeping\.toFixed\(0\)\}/g, teamStrength.goalkeeping.toFixed(0));
      eventLogs.push(logEntry);
    }
    
    while(currentHomeGoals < playerGoals) {
        const time = getRandomMatchTime(totalEventsToLog, totalEventsToLog); 
        let logEntry = eventTemplates.goalByPlayer[0].replace(/{time}/g, time).replace(/{playerName}/g, getRandomPlayerName()).replace(/{teamName}/g, playerTeam.name).replace(/{tacticAdverb}/g, tacticAdverbs[currentTactic] || "전략적으로");
        eventLogs.push(logEntry);
        currentHomeGoals++;
    }
    while(currentAwayGoals < opponentGoals) {
        const time = getRandomMatchTime(totalEventsToLog, totalEventsToLog);
        let logEntry = eventTemplates.goalByOpponent[0].replace(/{time}/g, time).replace(/{playerName}/g, getRandomPlayerName()).replace(/{opponentName}/g, opponentTeam.name);
        eventLogs.push(logEntry);
        currentAwayGoals++;
    }

    eventLogs.push(`경기 종료! 최종 스코어: ${playerTeam.name} ${playerGoals} - ${opponentGoals} ${opponentTeam.name}`);

    let summary = "";
    let playerTeamWon: boolean | undefined = undefined;

    const stadiumFacility = facilities.find(f => f.type === FacilityType.STADIUM);
    const capacity = stadiumFacility?.currentLevelData.effects.capacity || 5000;
    const incomePerSeat = stadiumFacility?.currentLevelData.effects.ticketIncomePerSeat || 10;
    const attendanceFactor = Math.min(1, Math.max(0.3, BASE_ATTENDANCE_FACTOR + (fanHappiness * FAN_HAPPINESS_ATTENDANCE_IMPACT))); 
    const ticketIncome = Math.floor(capacity * incomePerSeat * attendanceFactor);
    eventLogs.push(`오늘 경기 관중 수입: ${ticketIncome.toLocaleString()}원 (관중 ${Math.floor(capacity * attendanceFactor).toLocaleString()}명)`);


    if (playerGoals > opponentGoals) {
      summary = `${playerTeam.name}의 위대한 승리! ${currentTactic} 전술이 효과적이었습니다.`;
      playerTeamWon = true;
    } else if (opponentGoals > playerGoals) {
      summary = `${playerTeam.name}의 안타까운 패배. 다음 경기를 기대하세요.`;
      playerTeamWon = false;
    } else {
      summary = `${playerTeam.name}와(과) ${opponentTeam.name}의 치열한 무승부였습니다.`;
      playerTeamWon = undefined;
    }
    
    const finalResult: MatchResult = { homeTeam: playerTeam.name, awayTeam: opponentTeam.name, homeScore: playerGoals, awayScore: opponentGoals, summary, playerTeamWon, ticketIncome };
    return { finalResult, eventLogs };
  }, []);


  const processWeeklyUpdates = useCallback((isDelegatedAction: boolean = false) => {
    if (!gameStateRef.current || gameStateRef.current.isGameOver) return;
    setGameState(prev => {
        if (!prev) return null;
        let { club, currentWeek, season, financialHistory, availableCoaches, league } = { ...prev };
        let newBudget = club.budget;
        let newMorale = club.morale;
        let newFatigue = club.fatigue;
        let newDetailedStrength = { ...club.teamStrength };
        let gameLogUpdates: string[] = [];
        let coaches = [...club.coaches];
        let clubName = club.name;
        let clubFacilities = club.facilities;


        // 주간 시설 효과
        const fanShop = clubFacilities.find(f => f.type === FacilityType.FAN_SHOP);
        if (fanShop && fanShop.currentLevelData.effects.merchandiseIncomePerWeek) {
            const merchIncome = fanShop.currentLevelData.effects.merchandiseIncomePerWeek;
            newBudget += merchIncome;
            gameLogUpdates.push(`${fanShop.name} 상품 판매 수입 ${merchIncome.toLocaleString()}원 발생. 현재 예산: ${newBudget.toLocaleString()}원.`);
        }

        const youthAcademy = clubFacilities.find(f => f.type === FacilityType.YOUTH_ACADEMY);
        if (youthAcademy && Math.random() < (youthAcademy.currentLevelData.effects.youthProspectDiscoveryChance || 0)) {
            const qualityBonus = youthAcademy.currentLevelData.effects.youthProspectQualityBonus || 0;
            const statBoost = YOUTH_PROSPECT_STAT_BOOST_AMOUNT * (1 + qualityBonus);
            const detailedStatKeys = Object.keys(newDetailedStrength) as (keyof DetailedTeamStrength)[];
            const randomStatKey = detailedStatKeys[Math.floor(Math.random() * detailedStatKeys.length)];
            
            const oldValue = newDetailedStrength[randomStatKey];
            newDetailedStrength[randomStatKey] = Math.min(MAX_STAT_VALUE, parseFloat((oldValue + statBoost).toFixed(1)));
            gameLogUpdates.push(`유소년 아카데미에서 유망주 발굴! ${randomStatKey} 능력치 +${statBoost.toFixed(1)} (현재: ${newDetailedStrength[randomStatKey]})`);
        }


        let totalSalaries = 0;
        coaches.forEach(c => totalSalaries += c.weeklySalary);

        if (newBudget >= totalSalaries) {
            newBudget -= totalSalaries;
            gameLogUpdates.push(`코치 주급 ${totalSalaries.toLocaleString()}원 지출 완료. 남은 예산: ${newBudget.toLocaleString()}원.`);
        } else {
            gameLogUpdates.push(`코치 주급 ${totalSalaries.toLocaleString()}원 중 일부 또는 전체를 지불할 예산이 부족합니다! (현재 예산: ${newBudget.toLocaleString()}원)`);
            let deficit = totalSalaries - newBudget;
            newBudget = 0; 
            
            const coachesLeaving: string[] = [];
            const sortedCoachesBySalary = [...coaches].sort((a,b) => b.weeklySalary - a.weeklySalary);
            for (const coach of sortedCoachesBySalary) {
                if (deficit > 0 && Math.random() < COACH_DEPARTURE_CHANCE_NO_SALARY) {
                    coaches = coaches.filter(c => c.id !== coach.id);
                    coachesLeaving.push(`${coach.name} (${coach.role})`);
                    deficit -= coach.weeklySalary; 
                }
                 if (deficit <= 0) break;
            }
            if(coachesLeaving.length > 0) {
                gameLogUpdates.push(`예산 부족으로 다음 코치들이 팀을 떠났습니다: ${coachesLeaving.join(', ')}`);
                newMorale = Math.max(MIN_STAT_VALUE, newMorale - 10 * coachesLeaving.length);
                gameLogUpdates.push(`코치 이탈로 팀 사기가 ${10 * coachesLeaving.length} 감소했습니다. 현재 사기: ${newMorale}`);
            }
        }
        club.coaches = coaches; 

        // Stat Decay for high stats
        const detailedStatKeysForDecay = Object.keys(newDetailedStrength) as (keyof DetailedTeamStrength)[];
        detailedStatKeysForDecay.forEach(statKey => {
            if (newDetailedStrength[statKey] > STAT_DECAY_THRESHOLD) {
                if (Math.random() < STAT_DECAY_CHANCE) {
                    const oldStat = newDetailedStrength[statKey];
                    newDetailedStrength[statKey] = Math.max(MIN_STAT_VALUE, newDetailedStrength[statKey] - STAT_DECAY_AMOUNT);
                    gameLogUpdates.push(`${statKey} 능력치가 유지 보수 부족으로 ${STAT_DECAY_AMOUNT} 감소했습니다. (이전: ${oldStat}, 현재: ${newDetailedStrength[statKey]})`);
                }
            }
        });

        newFatigue = Math.min(MAX_FATIGUE, newFatigue + WEEKLY_FATIGUE_INCREASE);
        gameLogUpdates.push(`주간 활동으로 피로도가 ${WEEKLY_FATIGUE_INCREASE} 증가했습니다. 현재 피로도: ${newFatigue.toFixed(1)}`);
        
        const headCoach = club.coaches.find(c => c.role === CoachRole.HEAD_COACH);
        if (headCoach) {
            const moraleBoost = HEAD_COACH_MORALE_BOOST_PER_SKILL * headCoach.skill;
            newMorale = Math.min(MAX_STAT_VALUE, newMorale + moraleBoost);
            gameLogUpdates.push(`${headCoach.name} 감독의 격려로 팀 사기가 ${moraleBoost} 증가했습니다. 현재 사기: ${newMorale}`);
        }

        // 피로도/사기에 따른 무작위 능력치 변화 (세부 능력치 대상)
        const medicalCenter = clubFacilities.find(f => f.type === FacilityType.MEDICAL_CENTER);
        const injuryRiskReduction = medicalCenter?.currentLevelData.effects.trainingInjuryRiskReductionPercent || 0; // 여기서는 전반적인 높은 피로도 패널티 감소로 활용

        if (newFatigue >= VERY_HIGH_FATIGUE_THRESHOLD && Math.random() < (STAT_CHANGE_CHANCE_HIGH_FATIGUE * (1 - injuryRiskReduction))) {
            const statToDecrease = detailedStatKeysForDecay[Math.floor(Math.random() * detailedStatKeysForDecay.length)];
            newDetailedStrength[statToDecrease] = Math.max(MIN_STAT_VALUE, newDetailedStrength[statToDecrease] - 1);
            gameLogUpdates.push(`높은 피로도로 인해 ${statToDecrease} 능력치가 1 감소했습니다. 현재 ${statToDecrease}: ${newDetailedStrength[statToDecrease]}`);
        } else if (newFatigue < LOW_FATIGUE_THRESHOLD && newMorale > 70 && Math.random() < STAT_CHANGE_CHANCE_LOW_FATIGUE_HIGH_MORALE) {
            const statToIncrease = detailedStatKeysForDecay[Math.floor(Math.random() * detailedStatKeysForDecay.length)];
            newDetailedStrength[statToIncrease] = Math.min(MAX_STAT_VALUE, newDetailedStrength[statToIncrease] + 1);
            gameLogUpdates.push(`최상의 컨디션과 사기로 ${statToIncrease} 능력치가 1 증가했습니다! 현재 ${statToIncrease}: ${newDetailedStrength[statToIncrease]}`);
        }
        
        let newAvailableCoaches = [...availableCoaches];
        if (newAvailableCoaches.length > 0 && Math.random() < 0.3) { 
            newAvailableCoaches.splice(Math.floor(Math.random() * newAvailableCoaches.length), 1);
        }
        if (newAvailableCoaches.length < MAX_AVAILABLE_COACHES && Math.random() < 0.5) { 
            const potentialNewCoach = generateRandomCoach([...club.coaches, ...newAvailableCoaches], clubFacilities);
            if (!newAvailableCoaches.some(c => c.id === potentialNewCoach.id)) { 
                 newAvailableCoaches.push(potentialNewCoach);
                 gameLogUpdates.push(`새로운 코치 ${potentialNewCoach.name}(${potentialNewCoach.role}, 스킬 ${potentialNewCoach.skill.toFixed(1)})가 영입 명단에 등록되었습니다.`);
            }
        }
        
        club.budget = newBudget;
        club.morale = newMorale;
        club.fatigue = newFatigue;
        club.teamStrength = newDetailedStrength;

        gameLogUpdates.forEach(msg => addLog(msg, isDelegatedAction));
        
        if (newBudget <= 0 && !prev.isGameOver) { 
            const gameOverMsg = `자금난으로 인해 ${clubName}에서 해고되었습니다. 최종 예산: ${newBudget.toLocaleString()}원.`;
            addLog(gameOverMsg, isDelegatedAction);
             return {
                ...prev,
                club,
                availableCoaches: newAvailableCoaches,
                isGameOver: true,
                gameOverMessage: gameOverMsg,
                showTrainingModal: false, showCoachingStaffModal: false, showTacticsModal: false, showFacilitiesModal: false, isDelegated: false,
             };
        }
        
        // Update player team strength in league table
        const playerTeamInLeague = league.find(t => t.isPlayerTeam);
        if (playerTeamInLeague) {
            const overallPlayerStr = calculateOverallStrength(club.teamStrength);
            playerTeamInLeague.strength = parseFloat(((overallPlayerStr.attack + overallPlayerStr.midfield + overallPlayerStr.defense) / 3).toFixed(1));
        }


        return { ...prev, club, availableCoaches: newAvailableCoaches, league };
    });
  }, [addLog]);


  const handlePlayNextMatch = useCallback((isDelegatedAction: boolean = false) => {
    if (!gameStateRef.current || gameStateRef.current.isGameOver) return;

    processWeeklyUpdates(isDelegatedAction); 

    setGameState(prev => {
        if (!prev || prev.isGameOver) return prev; 

        let tempState = { ...prev };
        const playerTeamInLeague = tempState.league.find(t => t.isPlayerTeam);
        if (!playerTeamInLeague) return tempState; 

        const playerIndex = tempState.league.findIndex(t => t.id === playerTeamInLeague.id);
        let opponentIndex = (tempState.currentWeek - 1 + playerIndex + 1) % tempState.league.length; 
        if (opponentIndex === playerIndex) {
            opponentIndex = (opponentIndex + 1) % tempState.league.length;
        }
        let opponent = tempState.league[opponentIndex];
        
        addLog(`경기 준비 중: ${playerTeamInLeague.name} vs ${opponent.name}`, isDelegatedAction);
        const { finalResult: matchResult, eventLogs } = simulateMatch(playerTeamInLeague, opponent, tempState.club);
        
        addLog(`경기 종료! ${matchResult.homeTeam} ${matchResult.homeScore} - ${matchResult.awayScore} ${matchResult.awayTeam}.`, isDelegatedAction);

        let newBudget = tempState.club.budget + (matchResult.ticketIncome || 0);
        let newMorale = tempState.club.morale;
        let newFanHappiness = tempState.club.fanHappiness;
        let newFatigue = tempState.club.fatigue;
        const updatedLeague = [...tempState.league];

        const playerTeamIdx = updatedLeague.findIndex(t => t.id === playerTeamInLeague.id);
        const opponentTeamIdx = updatedLeague.findIndex(t => t.id === opponent.id);

        if (playerTeamIdx === -1 || opponentTeamIdx === -1) return tempState; 

        updatedLeague[playerTeamIdx].played += 1;
        updatedLeague[playerTeamIdx].goalsFor += matchResult.homeScore;
        updatedLeague[playerTeamIdx].goalsAgainst += matchResult.awayScore;
        updatedLeague[playerTeamIdx].goalDifference = updatedLeague[playerTeamIdx].goalsFor - updatedLeague[playerTeamIdx].goalsAgainst;

        updatedLeague[opponentTeamIdx].played +=1;
        updatedLeague[opponentTeamIdx].goalsFor += matchResult.awayScore;
        updatedLeague[opponentTeamIdx].goalsAgainst += matchResult.homeScore;
        updatedLeague[opponentTeamIdx].goalDifference = updatedLeague[opponentTeamIdx].goalsFor - updatedLeague[opponentTeamIdx].goalsAgainst;

        if (matchResult.playerTeamWon === true) { 
            newBudget += MATCH_WIN_BONUS;
            newMorale = Math.min(MAX_STAT_VALUE, newMorale + MATCH_MORALE_WIN);
            newFanHappiness = Math.min(MAX_STAT_VALUE, newFanHappiness + MATCH_FANS_WIN);
            updatedLeague[playerTeamIdx].wins += 1;
            updatedLeague[playerTeamIdx].points += 3;
            updatedLeague[opponentTeamIdx].losses += 1;
            addLog(`경기 결과: 승리! 상금 +${MATCH_WIN_BONUS.toLocaleString()}원, 티켓 수입 +${(matchResult.ticketIncome || 0).toLocaleString()}원. 사기: ${newMorale}, 팬 만족도: ${newFanHappiness}`, isDelegatedAction);
        } else if (matchResult.playerTeamWon === false) { 
            newBudget += MATCH_LOSS_PENALTY;
            newMorale = Math.max(MIN_STAT_VALUE, newMorale + MATCH_MORALE_LOSS);
            newFanHappiness = Math.max(MIN_STAT_VALUE, newFanHappiness + MATCH_FANS_LOSS);
            updatedLeague[playerTeamIdx].losses += 1;
            updatedLeague[opponentTeamIdx].wins += 1;
            updatedLeague[opponentTeamIdx].points += 3;
            addLog(`경기 결과: 패배. 상금 ${MATCH_LOSS_PENALTY < 0 ? '-' : '+'}${Math.abs(MATCH_LOSS_PENALTY).toLocaleString()}원, 티켓 수입 +${(matchResult.ticketIncome || 0).toLocaleString()}원. 사기: ${newMorale}, 팬 만족도: ${newFanHappiness}`, isDelegatedAction);
        } else { 
            newBudget += MATCH_DRAW_BONUS;
            newMorale = Math.min(MAX_STAT_VALUE, Math.max(MIN_STAT_VALUE, newMorale + MATCH_MORALE_DRAW));
            newFanHappiness = Math.min(MAX_STAT_VALUE, Math.max(MIN_STAT_VALUE, newFanHappiness + MATCH_FANS_DRAW));
            updatedLeague[playerTeamIdx].draws += 1;
            updatedLeague[playerTeamIdx].points += 1;
            updatedLeague[opponentTeamIdx].draws += 1;
            updatedLeague[opponentTeamIdx].points += 1;
            addLog(`경기 결과: 무승부. 상금 +${MATCH_DRAW_BONUS.toLocaleString()}원, 티켓 수입 +${(matchResult.ticketIncome || 0).toLocaleString()}원. 사기: ${newMorale}, 팬 만족도: ${newFanHappiness}`, isDelegatedAction);
        }
        
        // 경기 후 피로도 적용
        const medicalCenter = tempState.club.facilities.find(f => f.type === FacilityType.MEDICAL_CENTER);
        const matchFatigueReduction = medicalCenter?.currentLevelData.effects.matchFatigueReductionPercent || 0;
        const fatigueFromMatch = MATCH_FATIGUE_GAIN * (1 - matchFatigueReduction);
        newFatigue = Math.min(MAX_FATIGUE, newFatigue + fatigueFromMatch);
        addLog(`경기로 인해 피로도 ${fatigueFromMatch.toFixed(1)} 증가. 현재 피로도: ${newFatigue.toFixed(1)}` + (matchFatigueReduction > 0 ? ` (의무실 효과: -${(matchFatigueReduction * 100).toFixed(0)}%)` : ""), isDelegatedAction);


        for(let i = 0; i < updatedLeague.length; i++) {
            if (updatedLeague[i].isPlayerTeam || updatedLeague[i].id === opponent.id) continue;
            if (updatedLeague[i].played < tempState.currentWeek) { 
               updatedLeague[i].played +=1;
               const randomOutcome = Math.random();
               if(randomOutcome < (updatedLeague[i].strength / 150)) { 
                    updatedLeague[i].wins +=1;
                    updatedLeague[i].points +=3;
               } else if (randomOutcome < (updatedLeague[i].strength / 100) + 0.3) { 
                    updatedLeague[i].draws +=1;
                    updatedLeague[i].points +=1;
               } else {
                    updatedLeague[i].losses +=1;
               }
               updatedLeague[i].goalsFor += Math.floor(Math.random() * 3);
               updatedLeague[i].goalsAgainst += Math.floor(Math.random() * 3);
               updatedLeague[i].goalDifference = updatedLeague[i].goalsFor - updatedLeague[i].goalsAgainst;
            }
        }

        const newFinancialHistory: FinanceDataPoint[] = [...tempState.financialHistory, { week: tempState.currentWeek, budget: newBudget }];
        let nextWeek = tempState.currentWeek + 1;
        let nextSeason = tempState.season;

        let isGameOverForBudget = false;
        let gameOverMsgForBudget = "";

        if (newBudget <= 0 && !tempState.isGameOver) {
            isGameOverForBudget = true;
            gameOverMsgForBudget = `자금난으로 인해 ${tempState.club.name}에서 해고되었습니다. 최종 예산: ${newBudget.toLocaleString()}원.`;
            addLog(gameOverMsgForBudget, isDelegatedAction);
        }


        if (nextWeek > WEEKS_PER_SEASON && !isGameOverForBudget) {
            nextWeek = 1;
            nextSeason += 1;
            addLog(`${tempState.season} 시즌 종료! ${nextSeason} 시즌 시작. 리그 순위표 초기화.`, isDelegatedAction);
            newFatigue = INITIAL_FATIGUE; 
            addLog(`새 시즌 시작! 선수단 피로도가 ${newFatigue}(으)로 회복되었습니다.`, isDelegatedAction);
            updatedLeague.forEach(team => {
                team.points = 0; team.played = 0; team.wins = 0; team.draws = 0; team.losses = 0;
                team.goalsFor = 0; team.goalsAgainst = 0; team.goalDifference = 0;
                if(!team.isPlayerTeam) team.strength = Math.max(20, Math.min(95, team.strength + Math.floor(Math.random()*7)-3));
            });
        }
        
        const playerTeamForTable = updatedLeague.find(t => t.isPlayerTeam);
        if(playerTeamForTable) {
            const overallPlayerStr = calculateOverallStrength(tempState.club.teamStrength);
            playerTeamForTable.strength = parseFloat(((overallPlayerStr.attack + overallPlayerStr.midfield + overallPlayerStr.defense) / 3).toFixed(1));
        }

        return {
            ...tempState,
            club: { ...tempState.club, budget: newBudget, morale: newMorale, fanHappiness: newFanHappiness, fatigue: newFatigue },
            league: updatedLeague,
            currentWeek: nextWeek,
            season: nextSeason,
            financialHistory: newFinancialHistory,
            lastMatchInfo: { result: matchResult, eventLogs },
            showMatchResultModal: true,
            isGameOver: tempState.isGameOver || isGameOverForBudget, 
            gameOverMessage: tempState.isGameOver ? tempState.gameOverMessage : gameOverMsgForBudget, 
        };
    });
  }, [simulateMatch, addLog, processWeeklyUpdates]);

  const handleHireCoach = useCallback((coachToHire: Coach, isDelegatedAction: boolean = false) => {
    setGameState(prev => {
      if (!prev || prev.isGameOver) return prev;
      const { club, availableCoaches } = prev;
      if (club.budget < coachToHire.hiringFee) {
        addLog(`${coachToHire.name} 코치 영입 실패: 계약금 부족 (필요: ${coachToHire.hiringFee.toLocaleString()}원, 현재: ${club.budget.toLocaleString()}원).`, isDelegatedAction);
        return prev;
      }
      if (coachToHire.role !== CoachRole.HEAD_COACH && club.coaches.some(c => c.role === coachToHire.role)) {
         addLog(`${coachToHire.name} 코치 영입 실패: 해당 직책(${coachToHire.role})의 코치가 이미 있습니다.`, isDelegatedAction);
         return prev;
      }
      if (coachToHire.role === CoachRole.HEAD_COACH && club.coaches.some(c => c.role === CoachRole.HEAD_COACH)) {
         addLog(`${coachToHire.name} 코치 영입 실패: 감독은 한 명만 임명할 수 있습니다.`, isDelegatedAction);
         return prev;
      }

      const newClubCoaches = [...club.coaches, coachToHire];
      const newAvailableCoaches = availableCoaches.filter(c => c.id !== coachToHire.id);
      const newBudget = club.budget - coachToHire.hiringFee;
      addLog(`${coachToHire.name} (${coachToHire.role}, 스킬 ${coachToHire.skill.toFixed(1)}) 코치 영입 완료! 계약금 ${coachToHire.hiringFee.toLocaleString()}원 지출. 주급 ${coachToHire.weeklySalary.toLocaleString()}원 추가.`, isDelegatedAction);
      
      return {
        ...prev,
        club: { ...club, coaches: newClubCoaches, budget: newBudget },
        availableCoaches: newAvailableCoaches,
      };
    });
  }, [addLog]);

  const handleFireCoach = useCallback((coachId: string) => {
    setGameState(prev => {
      if (!prev || prev.isGameOver) return prev;
      const { club } = prev;
      const coachToFire = club.coaches.find(c => c.id === coachId);
      if (!coachToFire) return prev;

      if (coachToFire.role === CoachRole.HEAD_COACH && club.coaches.filter(c => c.role === CoachRole.HEAD_COACH).length <= 1) {
        addLog(`${coachToFire.name} 감독 해임 불가: 최소 1명의 감독은 유지해야 합니다.`, prev.isDelegated);
        return prev;
      }

      const newClubCoaches = club.coaches.filter(c => c.id !== coachId);
      addLog(`${coachToFire.name} (${coachToFire.role}) 코치 해임 완료.`, prev.isDelegated);
      
      const newMorale = Math.max(MIN_STAT_VALUE, club.morale - 3);
      addLog(`코치 해임으로 팀 사기가 약간 감소했습니다. (현재 사기: ${newMorale})`, prev.isDelegated);

      return {
        ...prev,
        club: { ...club, coaches: newClubCoaches, morale: newMorale },
      };
    });
  }, [addLog]);

  const handleChangeTactic = useCallback((tactic: Tactic, isDelegatedAction: boolean = false) => {
    setGameState(prev => {
      if (!prev || prev.isGameOver) return prev;
      if (prev.club.currentTactic === tactic && isDelegatedAction) return prev; 

      addLog(`팀 전술을 ${tactic}(으)로 변경했습니다. ${TACTIC_EFFECTS[tactic].description}`, isDelegatedAction);
      return {
        ...prev,
        club: { ...prev.club, currentTactic: tactic },
        showTacticsModal: !isDelegatedAction ? false : prev.showTacticsModal, 
      };
    });
  }, [addLog]);

  const handleUpgradeFacility = useCallback((facilityId: string, isDelegatedAction: boolean = false) => {
    setGameState(prev => {
      if (!prev || prev.isGameOver) return prev;
      const { club } = prev;
      const facilityIndex = club.facilities.findIndex(f => f.id === facilityId);
      if (facilityIndex === -1) return prev;

      const facilityToUpgrade = club.facilities[facilityIndex];
      if (!facilityToUpgrade.nextLevelData || !facilityToUpgrade.nextLevelData.upgradeCost) {
        addLog(`${facilityToUpgrade.name}은(는) 더 이상 업그레이드할 수 없습니다.`, isDelegatedAction);
        return prev;
      }

      if (club.budget < facilityToUpgrade.nextLevelData.upgradeCost) {
        addLog(`${facilityToUpgrade.name} 업그레이드 실패: 예산 부족 (필요: ${facilityToUpgrade.nextLevelData.upgradeCost.toLocaleString()}원)`, isDelegatedAction);
        return prev;
      }

      const newBudget = club.budget - facilityToUpgrade.nextLevelData.upgradeCost;
      const facilityTypeData = FACILITY_DATA_MAP[facilityToUpgrade.type];
      const newLevel = facilityToUpgrade.currentLevelData.level + 1;
      
      const newCurrentLevelData = facilityTypeData.levels.find(l => l.level === newLevel);
      if (!newCurrentLevelData) { 
          addLog(`${facilityToUpgrade.name} 업그레이드 중 오류 발생: 다음 레벨 데이터를 찾을 수 없습니다.`, isDelegatedAction);
          return prev;
      }
      
      const newNextLevelData = newLevel < facilityTypeData.maxLevel ? facilityTypeData.levels.find(l => l.level === newLevel + 1) : undefined;

      const updatedFacility: Facility = {
        ...facilityToUpgrade,
        currentLevelData: { ...newCurrentLevelData, upgradeCost: facilityTypeData.levels[newLevel-1].upgradeCost }, 
        nextLevelData: newNextLevelData ? { ...newNextLevelData, upgradeCost: newCurrentLevelData.upgradeCost } : undefined,
      };
      
      const newFacilities = [...club.facilities];
      newFacilities[facilityIndex] = updatedFacility;

      addLog(`${facilityToUpgrade.name}을(를) 레벨 ${newLevel}(으)로 업그레이드했습니다! 비용: ${updatedFacility.currentLevelData.upgradeCost?.toLocaleString()}원. 예산: ${newBudget.toLocaleString()}원`, isDelegatedAction);

      return {
        ...prev,
        club: {
          ...club,
          budget: newBudget,
          facilities: newFacilities,
        },
      };
    });
  }, [addLog]);


  const handleRestartGame = () => {
    localStorage.removeItem(SAVE_GAME_KEY); 
    if (delegationIntervalId.current) {
        clearInterval(delegationIntervalId.current);
        delegationIntervalId.current = null;
    }
    setClubNameInput('유밥FC'); 
    setGameState(null); 
    setIsLoadedFromStorage(false);
    initialLoadProcessed.current = false;
  };

  const handleToggleDelegation = useCallback(() => {
    setGameState(prev => {
        if (!prev) return null;
        return { ...prev, isDelegated: !prev.isDelegated };
    });
  }, []);

  const getNextOpponent = (gs: GameState): LeagueTeam | null => {
    const playerTeamInLeague = gs.league.find(t => t.isPlayerTeam);
    if (!playerTeamInLeague) return null;
    const playerIndex = gs.league.findIndex(t => t.id === playerTeamInLeague.id);
    let opponentIndex = (gs.currentWeek -1 + playerIndex + 1) % gs.league.length;
    if (opponentIndex === playerIndex) {
        opponentIndex = (opponentIndex + 1) % gs.league.length;
    }
    return gs.league[opponentIndex] || null;
  };
  
  const cpuDetermineTactic = (club: Club, opponent: LeagueTeam | null): Tactic => {
    if (!opponent) return club.currentTactic; 

    const overallPlayerStrength = calculateOverallStrength(club.teamStrength);
    const playerAvgStrength = (overallPlayerStrength.attack + overallPlayerStrength.midfield + overallPlayerStrength.defense) / 3;
    const strengthDifference = playerAvgStrength - opponent.strength;

    if (club.fatigue > DELEGATION_HIGH_FATIGUE_FOR_TACTICS) {
        return Math.random() < 0.7 ? Tactic.DEFENSIVE : Tactic.COUNTER_ATTACK; 
    }
    if (strengthDifference > DELEGATION_STRONG_OPPONENT_THRESHOLD_DIFFERENCE) { 
        return Tactic.ATTACKING;
    }
    if (strengthDifference < DELEGATION_WEAK_OPPONENT_THRESHOLD_DIFFERENCE) { 
        return Math.random() < 0.5 ? Tactic.DEFENSIVE : Tactic.COUNTER_ATTACK;
    }
    if (club.fatigue > HIGH_FATIGUE_THRESHOLD) return Tactic.BALANCED; 
    return Math.random() < 0.5 ? Tactic.BALANCED : Tactic.POSSESSION;
  };


  const runDelegatedCycle = useCallback(async () => {
    if (!gameStateRef.current || !gameStateRef.current.isDelegated || gameStateRef.current.isGameOver) {
        if (delegationIntervalId.current) {
            clearInterval(delegationIntervalId.current);
            delegationIntervalId.current = null;
        }
        return;
    }

    const currentGS = gameStateRef.current; 

    const modalsOpen = [
        currentGS.showTrainingModal, currentGS.showLeagueTableModal, currentGS.showMatchResultModal,
        currentGS.showCoachingStaffModal, currentGS.showTacticsModal, currentGS.showFacilitiesModal
    ].some(Boolean);

    if (modalsOpen) {
        addLog("열린 모달 창을 닫고 다음 주기로 넘어갑니다...", true);
        setGameState(prev => { 
            if (!prev || !prev.isDelegated) return prev;
            return {
                ...prev,
                showTrainingModal: false, showLeagueTableModal: false, showMatchResultModal: false,
                showCoachingStaffModal: false, showTacticsModal: false, showFacilitiesModal: false,
            };
        });
        return; 
    }

    if (Math.random() < DELEGATION_HIRE_COACH_CHANCE) {
        const vacantRoles = [CoachRole.ATTACK_COACH, CoachRole.MIDFIELD_COACH, CoachRole.DEFENSE_COACH, CoachRole.FITNESS_COACH]
            .filter(role => !currentGS.club.coaches.some(c => c.role === role));
        
        if (vacantRoles.length > 0) {
            const bestAvailableCoachForHire = currentGS.availableCoaches
                .filter(coach => vacantRoles.includes(coach.role) && currentGS.club.budget >= coach.hiringFee)
                .sort((a, b) => b.skill - a.skill)[0];

            if (bestAvailableCoachForHire) {
                addLog(`AI가 ${bestAvailableCoachForHire.name}(${bestAvailableCoachForHire.role}) 코치 영입 시도.`, true);
                handleHireCoach(bestAvailableCoachForHire, true);
            }
        }
    }
    
    if (Math.random() < DELEGATION_UPGRADE_FACILITY_CHANCE) {
        const affordableUpgrades = currentGS.club.facilities
            .filter(f => f.nextLevelData && f.nextLevelData.upgradeCost && 
                         currentGS.club.budget >= (f.nextLevelData.upgradeCost + DELEGATION_FACILITY_UPGRADE_BUDGET_THRESHOLD))
            .sort((a, b) => (a.nextLevelData?.upgradeCost || Infinity) - (b.nextLevelData?.upgradeCost || Infinity));

        if (affordableUpgrades.length > 0) {
            const facilityToUpgrade = affordableUpgrades[0];
            addLog(`AI가 ${facilityToUpgrade.name} 시설 업그레이드 시도 (비용: ${facilityToUpgrade.nextLevelData?.upgradeCost?.toLocaleString()}원).`, true);
            handleUpgradeFacility(facilityToUpgrade.id, true);
        }
    }
    
    const potentiallyUpdatedGS = gameStateRef.current; 
    if (potentiallyUpdatedGS && potentiallyUpdatedGS.isDelegated && !potentiallyUpdatedGS.isGameOver) {
        const nextOpponent = getNextOpponent(potentiallyUpdatedGS);
        if (nextOpponent) {
            const newTactic = cpuDetermineTactic(potentiallyUpdatedGS.club, nextOpponent);
            if (newTactic !== potentiallyUpdatedGS.club.currentTactic) {
                addLog(`AI가 다음 경기(${nextOpponent.name})를 위해 전술을 ${newTactic}(으)로 변경.`, true);
                handleChangeTactic(newTactic, true);
            }
        }
    }


    let trainingActionsTaken = 0;
    const maxTrainingActions = DELEGATION_MAX_TRAINING_ACTIONS_PER_CYCLE;

    let currentClubStateForTraining = gameStateRef.current?.club;
    if (currentClubStateForTraining && trainingActionsTaken < maxTrainingActions) {
        if (currentClubStateForTraining.morale < DELEGATION_MIN_MORALE_TARGET || currentClubStateForTraining.fatigue > VERY_HIGH_FATIGUE_THRESHOLD) {
            if (currentClubStateForTraining.budget >= REST_COST_PER_WEEK) {
                addLog("AI가 사기/피로도 관리를 위해 휴식 결정.", true);
                handleTrainingSelection(TrainingFocus.REST, true);
                trainingActionsTaken++;
            }
        }
    }

    currentClubStateForTraining = gameStateRef.current?.club; 
    if (currentClubStateForTraining && trainingActionsTaken < maxTrainingActions) {
        const { teamStrength } = currentClubStateForTraining;
        const potentialFocuses: TrainingFocus[] = [];
        // 공격 훈련 조건: 주요 공격 스탯 중 하나라도 낮은 경우
        if (teamStrength.shooting < MAX_STAT_VALUE * 0.9 || teamStrength.dribbling < MAX_STAT_VALUE * 0.9 || teamStrength.pace < MAX_STAT_VALUE * 0.9) {
            potentialFocuses.push(TrainingFocus.ATTACK);
        }
        // 미드필드 훈련 조건
        if (teamStrength.passing < MAX_STAT_VALUE * 0.9 || teamStrength.stamina < MAX_STAT_VALUE * 0.9) {
            potentialFocuses.push(TrainingFocus.MIDFIELD);
        }
        // 수비 훈련 조건
        if (teamStrength.tackling < MAX_STAT_VALUE * 0.9 || teamStrength.heading < MAX_STAT_VALUE * 0.9 || teamStrength.goalkeeping < MAX_STAT_VALUE * 0.9) {
            potentialFocuses.push(TrainingFocus.DEFENSE);
        }


        if (potentialFocuses.length > 0 && currentClubStateForTraining.fatigue < HIGH_FATIGUE_THRESHOLD && currentClubStateForTraining.budget >= TRAINING_COST_PER_WEEK) {
            const chosenFocus = potentialFocuses[Math.floor(Math.random() * potentialFocuses.length)];
            addLog(`AI가 ${chosenFocus} 집중 훈련 결정.`, true);
            handleTrainingSelection(chosenFocus, true);
            trainingActionsTaken++;
        } else if (currentClubStateForTraining.fatigue > LOW_FATIGUE_THRESHOLD && currentClubStateForTraining.budget >= REST_COST_PER_WEEK) {
             addLog("AI가 추가 휴식 결정.", true);
             handleTrainingSelection(TrainingFocus.REST, true);
             trainingActionsTaken++;
        }
    }
    
    if (trainingActionsTaken === 0) {
      addLog("AI가 예산 또는 팀 컨디션으로 인해 이번 주 특별 훈련/휴식 활동을 건너뜁니다.", true);
    }

    setTimeout(() => {
        if (gameStateRef.current && gameStateRef.current.isDelegated && !gameStateRef.current.isGameOver) {
            addLog("다음 경기 자동 진행...", true);
            handlePlayNextMatch(true);
        }
    }, DELEGATION_ACTION_DELAY_MS);

  }, [handleTrainingSelection, handlePlayNextMatch, addLog, handleHireCoach, handleChangeTactic, handleUpgradeFacility]);

  useEffect(() => {
    if (gameState && gameState.isDelegated && !gameState.isGameOver) {
        if (delegationIntervalId.current) clearInterval(delegationIntervalId.current); 
        delegationIntervalId.current = setInterval(runDelegatedCycle, DELEGATION_INTERVAL_MS);
        if (!gameState.gameLog.some(log => log.startsWith("위임 모드가 활성화되었습니다.") || log.startsWith("[위임] 위임 모드가 활성화되었습니다."))) {
             addLog("위임 모드가 활성화되었습니다. CPU가 클럽을 관리합니다.", true);
        }
    } else {
        if (delegationIntervalId.current) {
            clearInterval(delegationIntervalId.current);
            delegationIntervalId.current = null;
            if (gameState && !gameState.isGameOver && !gameState.isDelegated) { 
                 if (!gameState.gameLog.some(log => log.startsWith("위임 모드가 비활성화되었습니다.") || log.startsWith("[위임] 위임 모드가 비활성화되었습니다."))) {
                    addLog("위임 모드가 비활성화되었습니다. 수동으로 관리합니다."); 
                 }
            }
        }
    }
    return () => { 
        if (delegationIntervalId.current) {
            clearInterval(delegationIntervalId.current);
            delegationIntervalId.current = null;
        }
    };
  }, [gameState?.isDelegated, gameState?.isGameOver, runDelegatedCycle, addLog, gameState?.gameLog]);


  if (!gameState || !gameState.isInitialized) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md text-center">
          <h1 className="text-4xl font-bold text-teal-400 mb-6">축구 클럽 매니저</h1>
          <p className="text-gray-300 mb-8">감독 경력을 시작하려면 원하는 클럽 이름을 입력하세요!</p>
          <input
            type="text"
            value={clubNameInput}
            onChange={(e) => setClubNameInput(e.target.value)}
            placeholder="예: 은하계 FC"
            className="w-full p-3 mb-6 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
          />
          <button
            onClick={() => clubNameInput.trim() && initializeGame(clubNameInput.trim())}
            disabled={!clubNameInput.trim()}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-md transition-colors duration-150 text-lg disabled:bg-gray-500 disabled:cursor-not-allowed"
          >
            감독 시작하기
          </button>
        </div>
         <footer className="text-center text-gray-500 mt-8 text-sm">
            간단한 시뮬레이션 게임입니다. 현명하게 관리하세요!
        </footer>
      </div>
    );
  }
  
  if (gameState.isGameOver) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-lg">
          <FireIcon className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h1 className="text-3xl font-bold text-red-500 mb-3">게임 오버</h1>
          <p className="text-gray-300 text-lg mb-2">{gameState.club.name} 감독님,</p>
          <p className="text-gray-300 text-lg mb-6">{gameState.gameOverMessage}</p>
          <div className="text-left bg-gray-700 p-4 rounded-md mb-6">
            <p className="text-gray-400 text-sm">최종 클럽 상태:</p>
            <p className="text-teal-400">예산: <span className="font-semibold">{gameState.club.budget.toLocaleString()}원</span></p>
            <p className="text-gray-300">시즌: {gameState.season}, 주차: {gameState.currentWeek}</p>
            <p className="text-gray-300">코칭 스태프: {gameState.club.coaches.map(c=>`${c.name}(${c.role})`).join(', ') || '없음'}</p>
            <p className="text-gray-300">전술: {gameState.club.currentTactic}</p>
            <p className="text-gray-300">시설:</p>
            <ul className="list-disc list-inside ml-4">
              {gameState.club.facilities.map(f => (
                <li key={f.id} className="text-xs">{f.name} (레벨 {f.currentLevelData.level})</li>
              ))}
            </ul>
          </div>
          <button
            onClick={handleRestartGame}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-md transition-colors duration-150 text-lg"
          >
            새 게임 시작
          </button>
        </div>
        <footer className="text-center text-gray-500 mt-8 text-sm">
          축구 클럽 매니저 &copy; {new Date().getFullYear()}
        </footer>
      </div>
    );
  }


  const { club, league, currentWeek, season, financialHistory, gameLog, showTrainingModal, showLeagueTableModal, showMatchResultModal, lastMatchInfo, availableCoaches, showCoachingStaffModal, showTacticsModal, showFacilitiesModal, isDelegated } = gameState;
  const playerTeamId = league.find(t => t.isPlayerTeam)?.id || '';
  const overallStrength = calculateOverallStrength(club.teamStrength); // StatsPanel에 전달하기 위함

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 md:p-8">
      <header className="mb-4 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-teal-400">{club.name}</h1>
        <p className="text-lg text-gray-400">감독 대시보드 - 현재 피로도: {club.fatigue.toFixed(1)}</p>
      </header>
      
      {isDelegated && (
        <p className="text-center text-yellow-400 font-semibold mb-6 animate-pulse text-lg border border-yellow-500 bg-yellow-900 bg-opacity-30 p-3 rounded-md">
            위임 모드 활성 중... CPU가 자동으로 게임을 진행합니다.
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <StatsPanel club={club} overallStrength={overallStrength} currentWeek={currentWeek} season={season} />
          <FinanceChart data={financialHistory} />
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-gray-800 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold text-teal-400 mb-4">활동</h3>
            <div className="space-y-3">
              <button
                onClick={handleToggleDelegation}
                className={`w-full flex items-center justify-center font-semibold py-3 px-4 rounded-md transition-colors text-white
                            ${isDelegated ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-500 hover:bg-yellow-600'}`}
              >
                <DelegateIcon className="w-5 h-5 mr-2"/> {isDelegated ? '위임 모드 비활성화' : '위임 모드 활성화'}
              </button>
              <button
                onClick={() => setGameState(prev => prev ? { ...prev, showTrainingModal: true } : null)}
                className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isDelegated}
              >
                <BoltIcon className="w-5 h-5 mr-2" /> 팀 훈련
              </button>
               <button
                onClick={() => setGameState(prev => prev ? { ...prev, showCoachingStaffModal: true } : null)}
                className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isDelegated}
              >
                <UserGroupIcon className="w-5 h-5 mr-2" /> 코칭 스태프 관리
              </button>
               <button
                onClick={() => setGameState(prev => prev ? { ...prev, showTacticsModal: true } : null)}
                className="w-full flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isDelegated}
              >
                <ClipboardDocumentListIcon className="w-5 h-5 mr-2" /> 팀 전술 설정
              </button>
               <button
                onClick={() => setGameState(prev => prev ? { ...prev, showFacilitiesModal: true } : null)}
                className="w-full flex items-center justify-center bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isDelegated}
              >
                <FacilitiesIcon className="w-5 h-5 mr-2" /> 클럽 시설 관리
              </button>
              <button
                onClick={() => handlePlayNextMatch(false)}
                className="w-full flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isDelegated || (currentWeek > WEEKS_PER_SEASON && gameState.league.every(t => t.played >= WEEKS_PER_SEASON))}
              >
                <CalendarDaysIcon className="w-5 h-5 mr-2" /> 다음 경기 진행
              </button>
               {currentWeek > WEEKS_PER_SEASON && <p className="text-yellow-400 text-sm text-center">시즌 종료! 새 시즌을 시작하려면 "다음 경기 진행"을 클릭하세요.</p>}
              <button
                onClick={() => setGameState(prev => prev ? { ...prev, showLeagueTableModal: true } : null)}
                className="w-full flex items-center justify-center bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isDelegated}
              >
                <ListBulletIcon className="w-5 h-5 mr-2" /> 리그 순위 보기
              </button>
            </div>
          </div>
          <GameLog logs={gameLog} />
        </div>
      </div>

      <TrainingModal
        isOpen={showTrainingModal}
        onClose={() => setGameState(prev => prev ? { ...prev, showTrainingModal: false } : null)}
        onSelectTraining={(focus) => handleTrainingSelection(focus, false)}
        currentBudget={club.budget}
        trainingCost={TRAINING_COST_PER_WEEK}
      />
      <LeagueTable
        isOpen={showLeagueTableModal}
        onClose={() => setGameState(prev => prev ? { ...prev, showLeagueTableModal: false } : null)}
        league={league}
        playerTeamId={playerTeamId}
      />
      <MatchResultModal
        isOpen={showMatchResultModal}
        onClose={() => setGameState(prev => prev ? { ...prev, showMatchResultModal: false } : null)}
        matchInfo={lastMatchInfo}
      />
      <CoachingStaffModal
        isOpen={showCoachingStaffModal}
        onClose={() => setGameState(prev => prev ? { ...prev, showCoachingStaffModal: false } : null)}
        clubCoaches={club.coaches}
        availableCoaches={availableCoaches}
        onHireCoach={(coach) => handleHireCoach(coach, false)}
        onFireCoach={handleFireCoach}
        clubBudget={club.budget}
      />
      <TacticsModal
        isOpen={showTacticsModal}
        onClose={() => setGameState(prev => prev ? { ...prev, showTacticsModal: false } : null)}
        currentTactic={club.currentTactic}
        onSelectTactic={(tactic) => handleChangeTactic(tactic, false)}
      />
      <FacilitiesModal
        isOpen={showFacilitiesModal}
        onClose={() => setGameState(prev => prev ? { ...prev, showFacilitiesModal: false } : null)}
        clubFacilities={club.facilities}
        clubBudget={club.budget}
        onUpgradeFacility={(id) => handleUpgradeFacility(id, false)}
      />
       <footer className="text-center text-gray-500 mt-12 py-4 border-t border-gray-700">
        축구 클럽 매니저 &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default App;
