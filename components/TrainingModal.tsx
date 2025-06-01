import React from 'react';
import { TrainingFocus } from '../types';
import Modal from './Modal';
import { BoltIcon, ShieldCheckIcon, ArrowTrendingUpIcon, FireIcon } from './IconComponents'; // Assuming FireIcon for Rest/Morale
import { REST_COST_PER_WEEK } from '../constants';

interface TrainingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTraining: (focus: TrainingFocus) => void;
  currentBudget: number;
  trainingCost: number;
}

const TrainingModal: React.FC<TrainingModalProps> = ({ isOpen, onClose, onSelectTraining, currentBudget, trainingCost }) => {
  const canAffordTraining = currentBudget >= trainingCost;
  const canAffordRest = currentBudget >= REST_COST_PER_WEEK;

  const trainingOptions = [
    { focus: TrainingFocus.ATTACK, label: "공격 집중", icon: <BoltIcon className="w-6 h-6 text-red-400" />, description: `공격력 향상. 비용: ${trainingCost.toLocaleString()}원.` },
    { focus: TrainingFocus.MIDFIELD, label: "미드필드 집중", icon: <ArrowTrendingUpIcon className="w-6 h-6 text-yellow-400" />, description: `미드필드 향상. 비용: ${trainingCost.toLocaleString()}원.` },
    { focus: TrainingFocus.DEFENSE, label: "수비 집중", icon: <ShieldCheckIcon className="w-6 h-6 text-blue-400" />, description: `수비력 향상. 비용: ${trainingCost.toLocaleString()}원.` },
    { focus: TrainingFocus.REST, label: "팀 휴식", icon: <FireIcon className="w-6 h-6 text-green-400" />, description: `팀 사기 향상, 피로도 회복. 비용: ${REST_COST_PER_WEEK.toLocaleString()}원.` },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="주간 훈련">
      <div className="space-y-4">
        {trainingOptions.map(option => {
          const isRest = option.focus === TrainingFocus.REST;
          let isDisabled = false;
          if (isRest) {
            isDisabled = !canAffordRest;
          } else {
            isDisabled = !canAffordTraining;
          }
          
          return (
            <button
              key={option.focus}
              onClick={() => onSelectTraining(option.focus)}
              disabled={isDisabled}
              className={`w-full flex items-center p-4 rounded-lg transition-all duration-200 ease-in-out
                          ${isDisabled 
                            ? 'bg-gray-600 cursor-not-allowed' 
                            : 'bg-gray-700 hover:bg-gray-600 focus:ring-2 focus:ring-teal-500 focus:outline-none'}
                         `}
            >
              <span className="mr-4 p-2 bg-gray-800 rounded-md">{option.icon}</span>
              <div className="text-left">
                <p className={`font-semibold ${isDisabled ? 'text-gray-500' : 'text-gray-100'}`}>{option.label}</p>
                <p className={`text-sm ${isDisabled ? 'text-gray-500' : 'text-gray-400'}`}>{option.description}</p>
              </div>
            </button>
          );
        })}
        {(!canAffordTraining || !canAffordRest) && (
          <p className="text-sm text-red-400 text-center mt-2">
            {!canAffordTraining && !canAffordRest 
              ? "훈련 및 휴식을 위한 예산이 부족합니다."
              : !canAffordTraining 
                ? "전문 훈련을 위한 예산이 부족합니다. '팀 휴식'은 가능할 수 있습니다."
                : "휴식을 위한 예산이 부족합니다."}
          </p>
        )}
      </div>
      <div className="mt-6 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white font-semibold rounded-md transition-colors"
        >
          취소
        </button>
      </div>
    </Modal>
  );
};

export default TrainingModal;