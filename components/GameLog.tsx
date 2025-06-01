import React, { useEffect, useRef } from 'react';

interface GameLogProps {
  logs: string[];
}

const GameLog: React.FC<GameLogProps> = ({ logs }) => {
  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="p-4 bg-gray-800 rounded-lg shadow-lg h-48 overflow-y-auto">
      <h3 className="text-lg font-semibold text-teal-400 mb-2">게임 기록</h3>
      {logs.length === 0 ? (
        <p className="text-gray-500 italic">아직 이벤트가 없습니다. 여정을 시작하세요!</p>
      ) : (
        <ul className="space-y-1">
          {logs.map((log, index) => (
            <li key={index} className="text-sm text-gray-300 leading-relaxed">
              <span className="text-teal-500 mr-1">&gt;</span> {log}
            </li>
          ))}
          <div ref={logEndRef} />
        </ul>
      )}
    </div>
  );
};

export default GameLog;