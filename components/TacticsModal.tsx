
import React from 'react';
import Modal from './Modal';
import { Tactic } from '../types';
import { TACTIC_EFFECTS } from '../constants';
import { PresentationChartLineIcon, ShieldCheckIcon, BoltIcon, ArrowTrendingUpIcon, LightBulbIcon } from './IconComponents'; // Assuming LightBulbIcon for Balanced/Counter

interface TacticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTactic: Tactic;
  onSelectTactic: (tactic: Tactic) => void;
}

const TacticIcon: React.FC<{ tactic: Tactic, className?: string }> = ({ tactic, className="w-8 h-8" }) => {
  switch (tactic) {
    case Tactic.ATTACKING: return <BoltIcon className={`${className} text-red-400`} />;
    case Tactic.DEFENSIVE: return <ShieldCheckIcon className={`${className} text-blue-400`} />;
    case Tactic.POSSESSION: return <ArrowTrendingUpIcon className={`${className} text-yellow-400`} />;
    case Tactic.COUNTER_ATTACK: return <LightBulbIcon className={`${className} text-orange-400`} />; // Placeholder
    case Tactic.BALANCED:
    default:
      return <PresentationChartLineIcon className={`${className} text-gray-400`} />;
  }
};

const TacticsModal: React.FC<TacticsModalProps> = ({ isOpen, onClose, currentTactic, onSelectTactic }) => {
  const tactics = Object.values(Tactic);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="팀 전술 설정">
      <div className="space-y-3">
        <p className="text-sm text-gray-400 mb-4">팀의 주요 경기 운영 방식을 선택하세요. 각 전술은 경기 중 팀의 특정 능력치에 영향을 줍니다.</p>
        {tactics.map(tactic => {
          const isActive = tactic === currentTactic;
          const effect = TACTIC_EFFECTS[tactic];
          return (
            <button
              key={tactic}
              onClick={() => onSelectTactic(tactic)}
              className={`w-full flex flex-col sm:flex-row items-center p-4 rounded-lg transition-all duration-200 ease-in-out text-left
                          ${isActive 
                            ? 'bg-teal-700 ring-2 ring-teal-500' 
                            : 'bg-gray-700 hover:bg-gray-600 focus:ring-2 focus:ring-teal-500 focus:outline-none'}
                         `}
            >
              <div className={`mr-0 sm:mr-4 mb-2 sm:mb-0 p-2 bg-gray-800 rounded-md flex-shrink-0`}>
                <TacticIcon tactic={tactic} />
              </div>
              <div className="flex-grow">
                <p className={`font-semibold ${isActive ? 'text-white' : 'text-gray-100'}`}>{tactic}</p>
                <p className={`text-xs ${isActive ? 'text-teal-200' : 'text-gray-400'}`}>
                  {effect.description}
                </p>
              </div>
              {isActive && <span className="text-xs text-teal-300 font-semibold mt-2 sm:mt-0 sm:ml-4">현재 전술</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-md transition-colors"
        >
          확인 및 닫기
        </button>
      </div>
    </Modal>
  );
};

export default TacticsModal;
