
import React from 'react';
import { LeagueTeam } from '../types';
import Modal from './Modal';

interface LeagueTableProps {
  league: LeagueTeam[];
  playerTeamId: string;
  isOpen: boolean;
  onClose: () => void;
}

const LeagueTable: React.FC<LeagueTableProps> = ({ league, playerTeamId, isOpen, onClose }) => {
  const sortedLeague = [...league].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.name.localeCompare(b.name);
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="리그 순위" size="xl">
      {/* Modal의 children wrapper div가 p-6를 가지므로, 이 div는 추가적인 padding이 필요 없음 */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-750 sticky top-0 z-10"> {/* Added sticky top-0 for header */}
            <tr>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">순위</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">클럽</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">경기</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">승</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">무</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">패</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">득점</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">실점</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">득실차</th>
              <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">승점</th>
            </tr>
          </thead>
          <tbody className="bg-gray-800 divide-y divide-gray-700">
            {sortedLeague.map((team, index) => (
              <tr key={team.id} className={`${team.id === playerTeamId ? 'bg-teal-900' : (index < 4 ? 'bg-green-900 bg-opacity-30' : index > sortedLeague.length - 4 ? 'bg-red-900 bg-opacity-30' : '')}`}>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-300">{index + 1}</td>
                <td className={`px-3 py-3 whitespace-nowrap text-sm font-medium ${team.id === playerTeamId ? 'text-teal-300' : 'text-gray-200'}`}>{team.name}</td>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-300">{team.played}</td>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-300">{team.wins}</td>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-300">{team.draws}</td>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-300">{team.losses}</td>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-300">{team.goalsFor}</td>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-300">{team.goalsAgainst}</td>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-300">{team.goalDifference}</td>
                <td className="px-3 py-3 whitespace-nowrap text-sm font-semibold text-gray-100">{team.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
       <div className="mt-6 flex justify-end"> {/* Increased margin-top for better spacing */}
        <button
          onClick={onClose}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-md transition-colors"
        >
          닫기
        </button>
      </div>
    </Modal>
  );
};

export default LeagueTable;
