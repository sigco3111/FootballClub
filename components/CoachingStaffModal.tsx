
import React, { useState } from 'react';
import Modal from './Modal';
import { Coach, CoachRole, GameState } from '../types';
import { MAX_COACHES_PER_ROLE } from '../constants';
import { StarIcon, UserMinusIcon, UserPlusIcon, CurrencyDollarIcon, ShieldCheckIcon, BoltIcon, ArrowTrendingUpIcon, FireIcon as FitnessIcon } from './IconComponents'; // Assuming FireIcon can be repurposed or a new HeartIcon for Fitness

interface CoachingStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  clubCoaches: Coach[];
  availableCoaches: Coach[];
  onHireCoach: (coach: Coach) => void;
  onFireCoach: (coachId: string) => void;
  clubBudget: number;
}

const CoachRoleDisplay: React.FC<{role: CoachRole}> = ({ role }) => {
  let icon = null;
  let color = "text-gray-400";
  switch(role) {
    case CoachRole.HEAD_COACH: icon = <span title="Head Coach">🧠</span>; color="text-purple-400"; break;
    case CoachRole.ATTACK_COACH: icon = <BoltIcon className="w-5 h-5 text-red-400 inline-block" />; color="text-red-400"; break;
    case CoachRole.MIDFIELD_COACH: icon = <ArrowTrendingUpIcon className="w-5 h-5 text-yellow-400 inline-block" />; color="text-yellow-400"; break;
    case CoachRole.DEFENSE_COACH: icon = <ShieldCheckIcon className="w-5 h-5 text-blue-400 inline-block" />; color="text-blue-400"; break;
    case CoachRole.FITNESS_COACH: icon = <FitnessIcon className="w-5 h-5 text-green-400 inline-block" />; color="text-green-400"; break; // Using FireIcon for fitness
    // default: icon = <span title={role}>❓</span>; break;
  }
  return <span className={`font-semibold ${color}`}>{icon} {role}</span>;
};

const SkillRating: React.FC<{ skill: number }> = ({ skill }) => (
  <div className="flex">
    {[...Array(5)].map((_, i) => (
      <StarIcon key={i} filled={i < skill} className={`w-4 h-4 ${i < skill ? 'text-yellow-400' : 'text-gray-600'}`} />
    ))}
  </div>
);


const CoachingStaffModal: React.FC<CoachingStaffModalProps> = ({
  isOpen,
  onClose,
  clubCoaches,
  availableCoaches,
  onHireCoach,
  onFireCoach,
  clubBudget
}) => {
  const [activeTab, setActiveTab] = useState<'staff' | 'hire'>('staff');

  const renderCoachCard = (coach: Coach, isHired: boolean) => {
    const canAffordHiring = clubBudget >= coach.hiringFee;
    const roleFilled = clubCoaches.some(c => c.role === coach.role && c.role !== CoachRole.HEAD_COACH); // Head coach is special
    const isHeadCoachAndOneExists = coach.role === CoachRole.HEAD_COACH && clubCoaches.some(c => c.role === CoachRole.HEAD_COACH);


    let hireDisabledReason = "";
    if (!canAffordHiring) hireDisabledReason = "예산 부족";
    else if (roleFilled && coach.role !== CoachRole.HEAD_COACH) hireDisabledReason = "동일 직책 코치 이미 존재";
    else if (isHeadCoachAndOneExists && isHired === false) hireDisabledReason = "감독은 한 명만 가능";


    return (
      <div key={coach.id} className="bg-gray-700 p-4 rounded-lg shadow-md flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-lg font-semibold text-teal-300">{coach.name}</h3>
              <CoachRoleDisplay role={coach.role} />
            </div>
            <SkillRating skill={coach.skill} />
          </div>
          <p className="text-sm text-gray-400 flex items-center">
            <CurrencyDollarIcon className="w-4 h-4 mr-1 text-green-400"/> 주급: {coach.weeklySalary.toLocaleString()}원
          </p>
          {!isHired && (
            <p className="text-sm text-gray-400 flex items-center">
              <CurrencyDollarIcon className="w-4 h-4 mr-1 text-yellow-400"/> 계약금: {coach.hiringFee.toLocaleString()}원
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">효율성: +{coach.specialtyEffectiveness.toFixed(1)}</p>
        </div>
        <div className="mt-3">
          {isHired ? (
            <button
              onClick={() => onFireCoach(coach.id)}
              disabled={coach.role === CoachRole.HEAD_COACH && clubCoaches.filter(c => c.role === CoachRole.HEAD_COACH).length <= 1} // Can't fire last head coach
              className="w-full flex items-center justify-center px-3 py-2 text-sm bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
              <UserMinusIcon className="w-4 h-4 mr-2" /> 해고하기
            </button>
          ) : (
            <button
              onClick={() => onHireCoach(coach)}
              disabled={!canAffordHiring || (roleFilled && coach.role !== CoachRole.HEAD_COACH) || (isHeadCoachAndOneExists)}
              title={hireDisabledReason}
              className="w-full flex items-center justify-center px-3 py-2 text-sm bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
              <UserPlusIcon className="w-4 h-4 mr-2" /> 영입하기
              {hireDisabledReason && <span className="ml-1 text-xs">({hireDisabledReason})</span>}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="코칭 스태프 관리" size="xl">
      <div className="mb-4 border-b border-gray-700">
        <nav className="flex space-x-4" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('staff')}
            className={`px-3 py-2 font-medium text-sm rounded-t-md transition-colors
                        ${activeTab === 'staff' ? 'bg-teal-600 text-white' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'}`}
          >
            현재 스태프 ({clubCoaches.length})
          </button>
          <button
            onClick={() => setActiveTab('hire')}
            className={`px-3 py-2 font-medium text-sm rounded-t-md transition-colors
                        ${activeTab === 'hire' ? 'bg-teal-600 text-white' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'}`}
          >
            코치 영입 ({availableCoaches.length})
          </button>
        </nav>
      </div>

      {activeTab === 'staff' && (
        <div>
          <h3 className="text-xl font-semibold text-gray-100 mb-3">현재 스태프</h3>
          {clubCoaches.length === 0 ? (
            <p className="text-gray-400 italic">현재 고용된 코치가 없습니다.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clubCoaches.map(coach => renderCoachCard(coach, true))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'hire' && (
        <div>
          <h3 className="text-xl font-semibold text-gray-100 mb-3">영입 가능 코치</h3>
           <p className="text-sm text-gray-400 mb-3">현재 예산: {clubBudget.toLocaleString()}원</p>
          {availableCoaches.length === 0 ? (
            <p className="text-gray-400 italic">현재 영입 가능한 코치가 없습니다.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableCoaches.map(coach => renderCoachCard(coach, false))}
            </div>
          )}
        </div>
      )}
       <div className="mt-6 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white font-semibold rounded-md transition-colors"
        >
          닫기
        </button>
      </div>
    </Modal>
  );
};

export default CoachingStaffModal;
