
import React from 'react';
import Modal from './Modal';
import { Facility, FacilityType, Club } from '../types'; // Club 제거, GameState 제거
// FACILITY_DATA_MAP 제거 (App.tsx에서 관리)
import { CurrencyDollarIcon, ArrowUpCircleIcon, HomeModernIcon, BuildingOfficeIcon, StarIcon, CogIcon } from './IconComponents'; 

interface FacilitiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  clubFacilities: Facility[];
  clubBudget: number;
  onUpgradeFacility: (facilityId: string) => void;
}

// 아이콘 컴포넌트 직접 사용 또는 새로운 아이콘 컴포넌트 정의 필요
const MedicalIcon: React.FC<{className?: string}> = ({className}) => <span className={className} role="img" aria-label="Medical">⚕️</span>; // 예시 아이콘
const YouthIcon: React.FC<{className?: string}> = ({className}) => <span className={className} role="img" aria-label="Youth">🧑‍🎓</span>; // 예시 아이콘
const ScoutIcon: React.FC<{className?: string}> = ({className}) => <span className={className} role="img" aria-label="Scouting">📡</span>; // 예시 아이콘
const FanShopIcon: React.FC<{className?: string}> = ({className}) => <span className={className} role="img" aria-label="Fan Shop">🛍️</span>; // 예시 아이콘


const FacilityIconDisplay: React.FC<{ type: FacilityType, className?: string }> = ({ type, className = "w-10 h-10" }) => {
  switch (type) {
    case FacilityType.STADIUM:
      return <HomeModernIcon className={`${className} text-blue-400`} />;
    case FacilityType.TRAINING_GROUND:
      return <BuildingOfficeIcon className={`${className} text-orange-400`} />;
    case FacilityType.MEDICAL_CENTER:
      return <MedicalIcon className={`${className} text-red-400`} />;
    case FacilityType.YOUTH_ACADEMY:
      return <YouthIcon className={`${className} text-green-400`} />;
    case FacilityType.SCOUTING_CENTER:
      return <ScoutIcon className={`${className} text-indigo-400`} />;
    case FacilityType.FAN_SHOP:
      return <FanShopIcon className={`${className} text-pink-400`} />;
    default:
      return <CogIcon className={`${className} text-gray-400`} />;
  }
};

const renderFacilityEffects = (facility: Facility) => {
  const effects = facility.currentLevelData.effects;
  const effectEntries = [];

  if (effects.capacity !== undefined) effectEntries.push(`수용 인원: ${effects.capacity.toLocaleString()}명`);
  if (effects.ticketIncomePerSeat !== undefined) effectEntries.push(`좌석당 수입: ${effects.ticketIncomePerSeat.toLocaleString()}원`);
  
  if (effects.trainingStrengthBonusPercent !== undefined && effects.trainingStrengthBonusPercent > 0) effectEntries.push(`훈련 효과: +${(effects.trainingStrengthBonusPercent * 100).toFixed(0)}%`);
  if (effects.trainingFatigueReductionPercent !== undefined && effects.trainingFatigueReductionPercent > 0) effectEntries.push(`훈련 피로 감소: +${(effects.trainingFatigueReductionPercent * 100).toFixed(0)}%`);

  if (effects.matchFatigueReductionPercent !== undefined && effects.matchFatigueReductionPercent > 0) effectEntries.push(`경기 피로 감소: +${(effects.matchFatigueReductionPercent * 100).toFixed(0)}%`);
  if (effects.trainingInjuryRiskReductionPercent !== undefined && effects.trainingInjuryRiskReductionPercent > 0) effectEntries.push(`훈련 부상 위험 감소: +${(effects.trainingInjuryRiskReductionPercent * 100).toFixed(0)}%`);
  if (effects.restEffectivenessBoostPercent !== undefined && effects.restEffectivenessBoostPercent > 0) effectEntries.push(`휴식 효율 증가: +${(effects.restEffectivenessBoostPercent * 100).toFixed(0)}%`);
  
  if (effects.youthProspectDiscoveryChance !== undefined && effects.youthProspectDiscoveryChance > 0) effectEntries.push(`유망주 발굴 확률: +${(effects.youthProspectDiscoveryChance * 100).toFixed(0)}%`);
  if (effects.youthProspectQualityBonus !== undefined && effects.youthProspectQualityBonus > 0) effectEntries.push(`유망주 질 보너스: +${effects.youthProspectQualityBonus.toFixed(1)}`);

  if (effects.scoutingAccuracyBonus !== undefined && effects.scoutingAccuracyBonus > 0) effectEntries.push(`스카우팅 정확도: +${(effects.scoutingAccuracyBonus * 100).toFixed(0)}%`);
  if (effects.coachPoolQualityBonus !== undefined && effects.coachPoolQualityBonus > 0) effectEntries.push(`코치풀 질 보너스: +${effects.coachPoolQualityBonus.toFixed(1)}`);
  
  if (effects.merchandiseIncomePerWeek !== undefined && effects.merchandiseIncomePerWeek > 0) effectEntries.push(`주간 상품 수입: ${effects.merchandiseIncomePerWeek.toLocaleString()}원`);

  if (effectEntries.length === 0 && facility.currentLevelData.level === 1) {
      effectEntries.push("기본 수준의 효과입니다.");
  }

  return effectEntries.map((desc, index) => (
    <li key={index} className="text-xs text-gray-300">{desc}</li>
  ));
};


const FacilitiesModal: React.FC<FacilitiesModalProps> = ({
  isOpen,
  onClose,
  clubFacilities,
  clubBudget,
  onUpgradeFacility,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="클럽 시설 관리" size="xl">
      <p className="text-sm text-gray-400 mb-6">
        클럽 시설을 업그레이드하여 재정을 늘리고 팀 성과를 향상시키세요. 현재 예산: <span className="font-semibold text-green-400">{clubBudget.toLocaleString()}원</span>
      </p>
      <div className="space-y-6">
        {clubFacilities.map((facility) => {
          const { currentLevelData, nextLevelData, maxLevel } = facility;
          const isMaxLevel = currentLevelData.level >= maxLevel;
          const canAffordUpgrade = !isMaxLevel && nextLevelData && nextLevelData.upgradeCost && clubBudget >= nextLevelData.upgradeCost;

          return (
            <div key={facility.id} className="bg-gray-700 p-5 rounded-lg shadow-md">
              <div className="flex items-center mb-3">
                <FacilityIconDisplay type={facility.type} className="w-8 h-8 mr-3" />
                <div>
                  <h3 className="text-xl font-semibold text-teal-300">{facility.name}</h3>
                  <p className="text-sm text-gray-400">
                    현재 레벨: {currentLevelData.level} / {maxLevel}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Current Level Effects */}
                <div className="bg-gray-600 p-3 rounded-md">
                  <h4 className="text-md font-semibold text-gray-200 mb-2">현재 효과 (레벨 {currentLevelData.level})</h4>
                  <ul className="list-disc list-inside space-y-1 pl-1">
                    {renderFacilityEffects(facility)}
                  </ul>
                   <p className="text-xs text-gray-400 mt-2 italic">{currentLevelData.description}</p>
                </div>

                {/* Upgrade Section or Max Level Info */}
                <div className="bg-gray-600 p-3 rounded-md flex flex-col justify-between">
                  <div>
                    {isMaxLevel ? (
                      <div className="text-center">
                        <StarIcon className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
                        <p className="text-md font-semibold text-yellow-300">최고 레벨 도달!</p>
                        <p className="text-xs text-gray-400 mt-1">{currentLevelData.description}</p>
                      </div>
                    ) : nextLevelData && nextLevelData.upgradeCost ? (
                      <>
                        <h4 className="text-md font-semibold text-gray-200 mb-2">다음 업그레이드 (레벨 {nextLevelData.level})</h4>
                        {/* 다음 레벨 효과를 표시하기 위해 임시 Facility 객체 생성 */}
                        <ul className="list-disc list-inside space-y-1 pl-1 mb-2">
                          {renderFacilityEffects({ ...facility, currentLevelData: nextLevelData})}
                        </ul>
                        <p className="text-xs text-gray-400 mt-1 italic mb-3">{nextLevelData.description}</p>
                        <p className="text-sm text-yellow-400 font-semibold flex items-center mb-3">
                          <CurrencyDollarIcon className="w-5 h-5 mr-1 text-yellow-500" />
                          업그레이드 비용: {nextLevelData.upgradeCost.toLocaleString()}원
                        </p>
                      </>
                    ) : (
                       <p className="text-gray-400">업그레이드 정보 없음.</p>
                    )}
                  </div>
                  {!isMaxLevel && nextLevelData && nextLevelData.upgradeCost && (
                    <button
                      onClick={() => onUpgradeFacility(facility.id)}
                      disabled={!canAffordUpgrade}
                      title={!canAffordUpgrade && clubBudget < nextLevelData.upgradeCost ? "예산 부족" : ""}
                      className="w-full mt-auto flex items-center justify-center px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                      <ArrowUpCircleIcon className="w-5 h-5 mr-2" /> 업그레이드
                      {!canAffordUpgrade && clubBudget < nextLevelData.upgradeCost && <span className="ml-1 text-xs">(예산 부족)</span>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-8 flex justify-end">
        <button
          onClick={onClose}
          className="px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-md transition-colors"
        >
          닫기
        </button>
      </div>
    </Modal>
  );
};

export default FacilitiesModal;
