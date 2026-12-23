import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../auth/useAuth';
import '../styles/QuizCongratulations.css';

const QuizCongratulations = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const [matchResult, setMatchResult] = useState(null);

  useEffect(() => {
    // Get match result from location state or URL params
    const result = location.state?.matchResult || location.state?.result;
    if (result) {
      setMatchResult(result);
    } else {
      // If no result data, redirect to dashboard
      navigate('/dashboard');
    }
  }, [location.state, navigate]);

  if (!matchResult) {
    return (
      <div className="quiz-congratulations-container">
        <div className="loading-congratulations">Loading results...</div>
      </div>
    );
  }

  const userId = currentUser?._id || currentUser?.id;
  const isWinner = matchResult.winnerId === userId;
  const isDraw = matchResult.winnerId === null;
  const winnerName = matchResult.leaderboard?.find(p => p.userId === matchResult.winnerId)?.username || 'Unknown';
  
  const myScore = matchResult.finalScores?.[userId] || matchResult.leaderboard?.find(p => p.userId === userId)?.score || 0;
  const opponentScore = Object.entries(matchResult.finalScores || {})
    .find(([id]) => id !== userId)?.[1] || 
    matchResult.leaderboard?.find(p => p.userId !== userId)?.score || 0;
  
  const totalQuestions = matchResult.questionsCount || matchResult.leaderboard?.length || 0;

  return (
    <div className="quiz-congratulations-container">
      <div className="congratulations-content">
        <div className="congratulations-header">
          {isWinner ? (
            <>
              <div className="winner-icon-large">🏆</div>
              <h1 className="congratulations-title winner-text">Congratulations!</h1>
              <h2 className="congratulations-subtitle">You Won The Match!</h2>
            </>
          ) : isDraw ? (
            <>
              <div className="winner-icon-large">🤝</div>
              <h1 className="congratulations-title draw-text">It's A Draw!</h1>
              <h2 className="congratulations-subtitle">Both Players Performed Equally Well</h2>
            </>
          ) : (
            <>
              <div className="winner-icon-large">😔</div>
              <h1 className="congratulations-title loser-text">Match Completed</h1>
              <h2 className="congratulations-subtitle">{winnerName} Won This Match</h2>
            </>
          )}
        </div>

        <div className="congratulations-scores">
          <div className="score-card-congrats">
            <div className="score-label-congrats">Your Score</div>
            <div className="score-value-congrats">{myScore}</div>
            <div className="score-xp-congrats">+{myScore} XP Earned</div>
          </div>
          
          <div className="vs-divider-congrats">VS</div>
          
          <div className="score-card-congrats">
            <div className="score-label-congrats">Opponent Score</div>
            <div className="score-value-congrats">{opponentScore}</div>
            <div className="score-xp-congrats">+{opponentScore} XP Earned</div>
          </div>
        </div>

        {matchResult.leaderboard && matchResult.leaderboard.length > 0 && (
          <div className="congratulations-leaderboard">
            <h3 className="leaderboard-title-congrats">Final Standings</h3>
            <div className="leaderboard-items-congrats">
              {matchResult.leaderboard.map((player, idx) => (
                <div 
                  key={idx} 
                  className={`leaderboard-item-congrats ${player.userId === userId ? 'you' : ''} ${idx === 0 ? 'winner' : ''}`}
                >
                  <span className="rank-congrats">#{idx + 1}</span>
                  <span className="name-congrats">{player.username}</span>
                  <span className="score-congrats">{player.score} XP</span>
                  {idx === 0 && <span className="winner-badge-congrats">🏆</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="congratulations-actions">
          <button 
            onClick={() => navigate('/dashboard')}
            className="btn-dashboard-congrats"
          >
            Go to Dashboard
          </button>
          <button 
            onClick={() => navigate('/')}
            className="btn-home-congrats"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizCongratulations;
