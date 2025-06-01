
import React from 'react';
import { Club, Tactic, DetailedTeamStrength, CalculatedOverallStrength } from '../types';
import { ArrowTrendingUpIcon, BoltIcon, CurrencyDollarIcon, FireIcon, ShieldCheckIcon, UsersIcon, PresentationChartLineIcon } from './IconComponents';
import { TACTIC_EFFECTS } from '../constants';

interface StatsPanelProps {
  club: Club;
  overallStrength: CalculatedOverallStrength; // 계산된 종합 능력치
  currentWeek: number;
  season: number;
}

const StatItem: React.FC<{ icon: React.ReactNode, label: string, value: string | number, colorClass?: string, title?: string }> = ({ icon, label, value, colorClass = "text-teal-400", title }) => (
  <div className="bg-gray-700 p-4 rounded-lg shadow flex items-center space-x-3" title={title}>
    <div className={`p-2 bg-gray-600 rounded-md ${colorClass}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-400">{label}</p>
      <p className={`text-xl font-semibold ${colorClass}`}>{value}</p>
    </div>
  </div>
);

const StrengthBar: React.FC<{ label: string, value: number, icon?: React.ReactNode, maxValue?: number, barColorOverride?: string }> = ({ label, value, icon, maxValue = 100, barColorOverride }) => {
  const percentage = Math.max(0, Math.min(100, (value / maxValue) * 100));
  let barColor = barColorOverride;
  if (!barColor) {
    if (percentage > 66) barColor = 'bg-green-500';
    else if (percentage > 33) barColor = 'bg-yellow-500';
    else barColor = 'bg-red-500';
  }

  return (
    <div className="mb-2">
      <div className="flex items-center justify-between text-xs text-gray-300 mb-0.5">
        <span className="flex items-center">{icon}{icon && <span className="ml-1.5">{label}</span>}{!icon && label}</span>
        <span>{value.toFixed(1)}/{maxValue}</span>
      </div>
      <div className="w-full bg-gray-600 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full ${barColor} transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

const DetailedStatDisplay: React.FC<{ label: string, value: number }> = ({ label, value}) => (
    <div className="flex justify-between items-center text-xs py-0.5 px-1 bg-gray-750 rounded">
        <span className="text-gray-300">{label}:</span>
        <span className="font-medium text-teal-300">{value.toFixed(1)}</span>
    </div>
);


const StatsPanel: React.FC<StatsPanelProps> = ({ club, overallStrength, currentWeek, season }) => {
  const tacticDescription = TACTIC_EFFECTS[club.currentTactic]?.description || "전술 효과 정보 없음";
  const { teamStrength: detailedStrength } = club;

  // 세부 능력치 한글 레이블 매핑
  const detailedStatLabels: Record<keyof DetailedTeamStrength, string> = {
    shooting: "슈팅",
    passing: "패스",
    dribbling: "드리블",
    tackling: "태클",
    heading: "헤딩",
    pace: "속도",
    stamina: "지구력",
    goalkeeping: "골키핑",
  };

  return (
    <div className="p-6 bg-gray-800 rounded-lg shadow-lg">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatItem icon={<CurrencyDollarIcon className="w-6 h-6"/>} label="예산" value={`${club.budget.toLocaleString()}원`} colorClass="text-green-400" />
        <StatItem 
          icon={<FireIcon className="w-6 h-6"/>} 
          label="사기" 
          value={`${club.morale < 100 ? Math.floor(club.morale) : club.morale}/100`} 
          colorClass={club.morale > 70 ? "text-green-400" : club.morale > 40 ? "text-yellow-400" : "text-red-400"} 
        />
        <StatItem icon={<UsersIcon className="w-6 h-6"/>} label="팬 만족도" value={`${club.fanHappiness}/100`} colorClass={club.fanHappiness > 70 ? "text-green-400" : club.fanHappiness > 40 ? "text-yellow-400" : "text-red-400"} />
        <StatItem 
          icon={<PresentationChartLineIcon className="w-6 h-6"/>} 
          label="현재 전술" 
          value={club.currentTactic} 
          colorClass="text-indigo-400"
          title={tacticDescription}
          />
      </div>
      
      <div className="bg-gray-700 p-4 rounded-lg shadow mb-6">
        <h3 className="text-lg font-semibold text-teal-400 mb-3">종합 능력치</h3>
        <StrengthBar label="공격" value={overallStrength.attack} icon={<BoltIcon className="w-5 h-5 text-red-400"/>} barColorOverride="bg-red-500" />
        <StrengthBar label="미드필드" value={overallStrength.midfield} icon={<ArrowTrendingUpIcon className="w-5 h-5 text-yellow-400"/>} barColorOverride="bg-yellow-500" />
        <StrengthBar label="수비" value={overallStrength.defense} icon={<ShieldCheckIcon className="w-5 h-5 text-blue-400"/>} barColorOverride="bg-blue-500" />
      </div>

      <div className="bg-gray-700 p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-teal-400 mb-3">세부 능력치</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-2">
          {Object.entries(detailedStrength).map(([key, value]) => (
            <DetailedStatDisplay key={key} label={detailedStatLabels[key as keyof DetailedTeamStrength]} value={value} />
          ))}
        </div>
      </div>


      <div className="flex justify-between items-center text-sm text-gray-400 mt-6">
        <span>시즌: {season}</span>
        <span>주차: {currentWeek}</span>
      </div>
    </div>
  );
};

export default StatsPanel;
