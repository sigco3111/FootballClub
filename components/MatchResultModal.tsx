
import React, { useState, useEffect, useRef } from 'react';
import { MatchResult } from '../types';
import Modal from './Modal';
import { TrophyIcon } from './IconComponents';

interface MatchResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  matchInfo: { result: MatchResult, eventLogs: string[] } | null;
}

interface GoalEvent {
  team: 'home' | 'away';
  logIndex: number;
  description: string; 
  time: string; // Extracted time string like "전반 10분"
}

const MatchResultModal: React.FC<MatchResultModalProps> = ({ isOpen, onClose, matchInfo }) => {
  const [displayedLogs, setDisplayedLogs] = useState<string[]>([]);
  const [currentLogIndex, setCurrentLogIndex] = useState(0);
  const [animationComplete, setAnimationComplete] = useState(false);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const timerIdRef = useRef<number | null>(null);
  const [goalEvents, setGoalEvents] = useState<GoalEvent[]>([]);

  useEffect(() => {
    if (isOpen && matchInfo && matchInfo.eventLogs) {
      setDisplayedLogs([]);
      setCurrentLogIndex(0);
      setAnimationComplete(false);
      setGoalEvents([]);

      const parsedGoals: GoalEvent[] = [];
      const homeTeamName = matchInfo.result.homeTeam;
      const awayTeamName = matchInfo.result.awayTeam;

      matchInfo.eventLogs.forEach((log, index) => {
        const lowerLog = log.toLowerCase();
        const timeMatch = log.match(/^(전반|후반) \d{1,2}분/);
        const eventTime = timeMatch ? timeMatch[0] : `이벤트 ${index + 1}`;

        let isHomeGoal = false;
        if (log.includes(homeTeamName)) {
            // "골! ", "골! (선수이름)", "득점!", "골인!"
            if (lowerLog.match(new RegExp(`골!\\s|골!$|골!\\s[가-힣\\s]+\\s*\\(${homeTeamName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\)|득점!|골인!`))) {
                 // Explicitly check it's not a miss like "골대를", "골문", "골키퍼" unless it's a clear goal call
                if (lowerLog.includes("골!") && (lowerLog.includes("골대를") || lowerLog.includes("골문이") || lowerLog.includes("골키퍼가"))) {
                    // It's a miss, not a goal, unless it's a very specific goal pattern not caught by the above regex check
                    // This path means the regex matched something that might be ambiguous with a miss.
                    // If regex is strong, this block might be less needed. For safety, keeping a check.
                    if (!lowerLog.match(/골!\s(?!골대를|골문이|골키퍼가)/)) { // Ensure "골! " is not followed by miss indicators
                       // Potentially still a miss, do nothing
                    } else {
                        isHomeGoal = true;
                    }
                } else {
                    isHomeGoal = true;
                }
            }
        }

        if (isHomeGoal) {
          parsedGoals.push({ team: 'home', logIndex: index, description: log, time: eventTime });
          return; // Log processed as home goal, skip further checks for this log
        }

        let isAwayGoal = false;
        if (log.includes(awayTeamName)) {
            if (lowerLog.includes('실점.')) {
                isAwayGoal = true;
            } else {
                // Check for opponent scoring with "골!", "득점!" but ensure it's not player's own goal
                // e.g. "{opponentName}의 {playerName} 선수, 기회를 놓치지 않고 득점합니다."
                if (lowerLog.match(new RegExp(`골!\\s|골!$|득점!|골인!`)) && !log.includes(homeTeamName)) {
                     if (lowerLog.includes("골!") && (lowerLog.includes("골대를") || lowerLog.includes("골문이") || lowerLog.includes("골키퍼가"))) {
                        // Miss by opponent, do nothing
                     } else {
                        isAwayGoal = true;
                     }
                } else if (lowerLog.includes("득점합니다") && log.includes(awayTeamName) && !log.includes(homeTeamName)) {
                    // Specific case for "{opponentName}의 {playerName} 선수, 기회를 놓치지 않고 득점합니다."
                    isAwayGoal = true;
                }
            }
        }
        
        if (isAwayGoal) {
          parsedGoals.push({ team: 'away', logIndex: index, description: log, time: eventTime });
        }
      });
      setGoalEvents(parsedGoals);
      
      if (timerIdRef.current) {
        clearInterval(timerIdRef.current);
      }

      timerIdRef.current = window.setInterval(() => {
        setCurrentLogIndex(prevIndex => {
          if (matchInfo && prevIndex < matchInfo.eventLogs.length) {
            setDisplayedLogs(prevLogs => [...prevLogs, matchInfo.eventLogs[prevIndex]]);
            if (logContainerRef.current) {
              logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
            }
            return prevIndex + 1;
          } else {
            if (timerIdRef.current) clearInterval(timerIdRef.current);
            setAnimationComplete(true);
            return prevIndex;
          }
        });
      }, 700);

    } else {
      if (timerIdRef.current) {
        clearInterval(timerIdRef.current);
      }
      if (!isOpen) {
        setDisplayedLogs([]);
        setCurrentLogIndex(0);
        setAnimationComplete(false);
        setGoalEvents([]);
      }
    }
    return () => {
      if (timerIdRef.current) {
        clearInterval(timerIdRef.current);
      }
    };
  }, [isOpen, matchInfo]);


  const handleModalButtonClick = () => {
    if (!animationComplete && matchInfo && matchInfo.eventLogs) {
      if (timerIdRef.current) {
        clearInterval(timerIdRef.current);
      }
      setDisplayedLogs(matchInfo.eventLogs);
      setCurrentLogIndex(matchInfo.eventLogs.length);
      setAnimationComplete(true);
      if (logContainerRef.current) {
        logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
      }
    } else {
      onClose();
    }
  };

  if (!isOpen || !matchInfo) return null;

  const renderGoalTimeline = () => {
    if (!matchInfo.eventLogs || !matchInfo.eventLogs.length) return null;
    const totalLogs = matchInfo.eventLogs.length;

    const homeGoalMarkers = goalEvents
      .filter(g => g.team === 'home')
      .map(goal => ({ ...goal, position: (goal.logIndex / Math.max(1, totalLogs - 1)) * 100 }));
    const awayGoalMarkers = goalEvents
      .filter(g => g.team === 'away')
      .map(goal => ({ ...goal, position: (goal.logIndex / Math.max(1, totalLogs - 1)) * 100 }));

    return (
      <div className="my-4 p-3 bg-gray-700 rounded-md shadow">
        <h4 className="text-md font-semibold text-teal-300 mb-3">골 기록 타임라인:</h4>
        <div className="space-y-2">
          <div>
            <div className="flex items-center mb-1">
              <span className="text-xs text-green-300 font-medium w-24 truncate" title={matchInfo.result.homeTeam}>{matchInfo.result.homeTeam}</span>
              <div className="relative w-full h-5 bg-gray-600 rounded">
                {homeGoalMarkers.map((goal, idx) => (
                  <div
                    key={`home-goal-${idx}`}
                    title={`${goal.time}: ${goal.description}`}
                    className="absolute top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-gray-800 cursor-pointer group shadow"
                    style={{ left: `${goal.position}%`, marginLeft: '-7px' }} 
                  >
                    <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1.5 w-max max-w-xs px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap shadow-lg">
                      {goal.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div>
            <div className="flex items-center mb-1">
              <span className="text-xs text-red-300 font-medium w-24 truncate" title={matchInfo.result.awayTeam}>{matchInfo.result.awayTeam}</span>
              <div className="relative w-full h-5 bg-gray-600 rounded">
                {awayGoalMarkers.map((goal, idx) => (
                  <div
                    key={`away-goal-${idx}`}
                    title={`${goal.time}: ${goal.description}`}
                    className="absolute top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 bg-red-400 rounded-full border-2 border-gray-800 cursor-pointer group shadow"
                    style={{ left: `${goal.position}%`, marginLeft: '-7px' }}
                  >
                    <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1.5 w-max max-w-xs px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap shadow-lg">
                      {goal.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
         <div className="flex justify-between text-xs text-gray-400 mt-2 px-1">
            <span>경기 시작</span>
            <span>경기 종료</span>
        </div>
      </div>
    );
  };

  let outcomeMessage = "";
  let outcomeColor = "text-yellow-400";
  if (matchInfo.result.playerTeamWon === true) {
    outcomeMessage = "승리!";
    outcomeColor = "text-green-400";
  } else if (matchInfo.result.playerTeamWon === false) {
    outcomeMessage = "패배!";
    outcomeColor = "text-red-400";
  } else {
    outcomeMessage = "무승부!";
  }

  const showFullResult = animationComplete || (matchInfo.eventLogs && currentLogIndex >= matchInfo.eventLogs.length);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="경기 하이라이트 및 결과" size="lg">
      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold text-teal-400 mb-2">실시간 중계:</h3>
          <div ref={logContainerRef} className="h-48 overflow-y-auto bg-gray-750 p-3 rounded-md border border-gray-600 space-y-1.5 text-sm shadow-inner">
            {displayedLogs.map((log, index) => (
              <p key={index} className="text-gray-300 leading-relaxed animate-fadeInLogItem"> {/* Changed animation class */}
                <span className="text-teal-500 mr-1.5">&gt;</span> {log}
              </p>
            ))}
            {!animationComplete && displayedLogs.length > 0 && displayedLogs.length < matchInfo.eventLogs.length && (
                 <div className="flex justify-center items-center pt-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-400"></div>
                    <span className="ml-2 text-xs text-gray-400">경기 진행 중...</span>
                 </div>
            )}
            {animationComplete && displayedLogs.length === matchInfo.eventLogs.length && <p className="text-center text-gray-500 italic pt-2">모든 기록이 표시되었습니다.</p>}
            {displayedLogs.length === 0 && !animationComplete && (
                <div className="flex justify-center items-center h-full">
                    <span className="text-gray-400 italic">잠시 후 경기 중계가 시작됩니다...</span>
                </div>
            )}
          </div>
        </div>

        { (showFullResult || displayedLogs.length > 3) && renderGoalTimeline() }

        {showFullResult && (
          <div className="mt-4 pt-4 border-t border-gray-700 text-center animate-fadeInElement"> {/* Changed animation class */}
            <TrophyIcon className={`w-12 h-12 mx-auto mb-2 ${outcomeColor}`} />
            <h3 className={`text-2xl font-bold mb-1 ${outcomeColor}`}>{outcomeMessage}</h3>
            <p className="text-xl text-gray-200 mb-2">
              {matchInfo.result.homeTeam} <span className="font-bold text-2xl">{matchInfo.result.homeScore}</span> - <span className="font-bold text-2xl">{matchInfo.result.awayScore}</span> {matchInfo.result.awayTeam}
            </p>
            <p className="text-gray-300 mb-3 italic">"{matchInfo.result.summary}"</p>
          </div>
        )}
        
        <button
          onClick={handleModalButtonClick}
          className="w-full mt-4 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-md transition-colors text-lg"
          aria-live="polite"
        >
          {!showFullResult && currentLogIndex < (matchInfo?.eventLogs?.length || 0) ? "결과 바로 보기" : "계속하기"}
        </button>
      </div>
    </Modal>
  );
};

export default MatchResultModal;
