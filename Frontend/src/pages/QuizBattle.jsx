import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSocket } from '../services/socket';
import useAuth from '../auth/useAuth';
import toast from 'react-hot-toast';
import '../styles/QuizBattle.css';

const QuizBattle = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { currentUser: user } = useAuth();
  const socket = getSocket();
// Add these styling constants

const containerStyle = {
  background: 'linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)',
  minHeight: '100vh',
  padding: '24px',
  color: '#fff',
  fontFamily: 'Inter, sans-serif',
};

const questionCardStyle = {
  background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(15, 23, 42, 0.6) 100%)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  borderRadius: '16px',
  padding: '32px',
  marginBottom: '24px',
  boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
};

const questionTextStyle = {
  color: '#fff',
  fontSize: '18px',
  fontWeight: '600',
  marginBottom: '24px',
  lineHeight: '1.6',
};

const answerButtonStyle = (isSelected, isCorrect, isAnswered) => ({
  background: isSelected
    ? isCorrect
      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
      : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
    : 'rgba(255, 255, 255, 0.08)',
  border: isSelected
    ? 'none'
    : '1px solid rgba(255, 255, 255, 0.15)',
  borderRadius: '12px',
  padding: '16px 20px',
  color: '#fff',
  cursor: isAnswered ? 'default' : 'pointer',
  transition: 'all 0.3s ease',
  transform: isSelected ? 'scale(1.02)' : 'scale(1)',
  fontSize: '14px',
  fontWeight: '500',
  boxShadow: isSelected
    ? `0 10px 25px ${isCorrect ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
    : 'none',
});

const scoreDisplayStyle = {
  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
  border: '1px solid rgba(59, 130, 246, 0.3)',
  borderRadius: '12px',
  padding: '16px 24px',
  display: 'flex',
  justifyContent: 'space-around',
  alignItems: 'center',
  marginBottom: '24px',
};

const scoreItemStyle = {
  textAlign: 'center',
};

const scoreValueStyle = {
  fontSize: '28px',
  fontWeight: '700',
  color: '#3b82f6',
};

const scoreLabelStyle = {
  fontSize: '12px',
  color: '#cbd5e0',
  marginTop: '4px',
};

const timerStyle = (timeRemaining, timeLimit) => ({
  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)',
  borderRadius: '8px',
  padding: '8px 16px',
  color: timeRemaining <= 5 ? '#ef4444' : '#3b82f6',
  fontSize: '14px',
  fontWeight: '600',
  transition: 'color 0.3s ease',
});

  // Game state
  const [matchState, setMatchState] = useState('initializing'); // initializing, waiting, ready, in-progress, finished
  const [questions, setQuestions] = useState([]);
  const [totalQuestions, setTotalQuestions] = useState(5); // Default, will be updated from backend
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [error, setError] = useState('');
  
  // Timer state
  const [timeRemaining, setTimeRemaining] = useState(30); // seconds
  const [timeLimit, setTimeLimit] = useState(30); // seconds per question
  const timerIntervalRef = useRef(null);

  // Player scores
  const [myScore, setMyScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [players, setPlayers] = useState([]);
  const [matchCode, setMatchCode] = useState('');
  const [matchResult, setMatchResult] = useState(null);

  const initializedRef = useRef(false);

  // Main initialization - runs once when component mounts
  useEffect(() => {
    // Validate matchId first
    if (!matchId || matchId === 'undefined' || matchId === null) {
      console.error('❌ Invalid matchId:', matchId, 'URL:', window.location.pathname);
      setError('Invalid match ID. Please join a match with a valid code.');
      setMatchState('error');
      return;
    }

    if (!socket || !user || initializedRef.current) return;

    const userId = user._id || user.id;
    const username = user.username || user.email?.split('@')[0];

    console.log('🎮 QuizBattle initializing:', { matchId, userId, socketId: socket.id });

    // Step 1: Ensure socket is connected and user is joined
    const ensureConnection = () => {
      return new Promise((resolve) => {
        if (socket.connected && socket.userId) {
          console.log('✅ Socket ready:', { userId: socket.userId });
          resolve(true);
          return;
        }

        // Wait for connection
        const checkConnection = () => {
          if (socket.connected) {
            if (!socket.userId) {
              console.log('⏳ Emitting user-join...');
              socket.emit('user-join', { userId, username });
              
              const handleJoined = (data) => {
                socket.userId = data.userId || userId;
                console.log('✅ User joined, userId:', socket.userId);
                socket.off('user-joined-success', handleJoined);
                resolve(true);
              };

              socket.on('user-joined-success', handleJoined);

              // Timeout after 5 seconds
              setTimeout(() => {
                if (!socket.userId) {
                  socket.off('user-joined-success', handleJoined);
                  console.error('❌ User join timeout');
                  setError('Failed to connect. Please refresh the page.');
                  setMatchState('error');
                  resolve(false);
                }
              }, 5000);
            } else {
              resolve(true);
            }
          } else {
            console.log('⏳ Waiting for socket connection...');
            setTimeout(checkConnection, 500);
          }
        };

        checkConnection();
      });
    };

    // Step 2: Join match room after connection is ready
    const joinMatchRoom = async () => {
      const connected = await ensureConnection();
      if (!connected || !socket.userId) {
        return;
      }

      console.log('🎮 Joining match room:', { matchId, userId: socket.userId });
      socket.emit('join-match-room', { matchId, userId: socket.userId });

      setMatchState('waiting');
      initializedRef.current = true;
    };

    joinMatchRoom();

    // Socket event listeners
    const onMatchReady = (data) => {
      console.log('✅ [MATCH-READY]', data);
      setQuestions(data.questions || []);
      setMatchCode(data.code || matchId);
      setMatchState('ready');
      toast.success('Match is ready! Starting in 3 seconds...');
      
      setTimeout(() => {
        setMatchState('in-progress');
      }, 3000);
    };

    const onMatchStarted = (data) => {
      console.log('🚀 [MATCH-STARTED]', data);
      setMatchState('in-progress');
      if (data.questions) setQuestions(data.questions);
    };

    const onStartBattle = (data) => {
      console.log('🚀 [START-BATTLE]', data);
      setMatchState('in-progress');
      // Initialize questions array with proper length
      if (data.totalQuestions) {
        setTotalQuestions(data.totalQuestions);
        setQuestions(new Array(data.totalQuestions).fill(null));
      }
      // Set time limit if provided
      if (data.questionDuration) {
        setTimeLimit(data.questionDuration);
        setTimeRemaining(data.questionDuration);
      }
      // Don't set questions here - wait for question-display
    };

    const onQuestionDisplay = (data) => {
      console.log('📋 [QUESTION-DISPLAY]', data);
      // Update current question index
      const qIndex = data.questionIndex || 0;
      setCurrentQIndex(qIndex);
      setMatchState('in-progress');
      
      // Update total questions if provided
      if (data.totalQuestions) {
        setTotalQuestions(data.totalQuestions);
      }
      
        // Store the current question in questions array
      if (data.questionText && data.options) {
        const questionData = {
          text: data.questionText,
          question: data.questionText, // Alias for compatibility
          options: data.options,
          correctOptionId: data.correctOptionId, // Store correct answer ID
          difficulty: data.difficulty,
          timeLimit: data.timeLimit || timeLimit,
          questionNumber: data.questionNumber,
          totalQuestions: data.totalQuestions || totalQuestions
        };
        
        // Update questions array at the current index
        setQuestions(prev => {
          const newQuestions = [...prev];
          // Initialize array if needed
          const totalQ = data.totalQuestions || totalQuestions || 5;
          if (newQuestions.length < totalQ) {
            // Fill with null to match total length
            while (newQuestions.length < totalQ) {
              newQuestions.push(null);
            }
          }
          newQuestions[qIndex] = questionData;
          return newQuestions;
        });
        
        // Set timer for this question
        const questionTimeLimit = data.timeLimit || timeLimit;
        setTimeLimit(questionTimeLimit);
        setTimeRemaining(questionTimeLimit);
        
        // Start countdown timer
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
        }
        timerIntervalRef.current = setInterval(() => {
          setTimeRemaining(prev => {
            if (prev <= 1) {
              clearInterval(timerIntervalRef.current);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
      
      // Reset answer state for new question
      setSelectedAnswer(null);
      setAnswered(false);
      setIsCorrect(null);
    };

    const onQuestionTimeout = (data) => {
      console.log('⏰ [QUESTION-TIMEOUT]', data);
      setTimeRemaining(0);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      setAnswered(true);
    };

    const onQuestionResults = (data) => {
      console.log('📊 [QUESTION-RESULTS]', data);
      // Update scores
      if (data.scores) {
        const userId = user._id || user.id;
        setMyScore(data.scores[userId] || 0);
        // Find opponent score
        const opponentScore = Object.entries(data.scores)
          .find(([id]) => id !== userId)?.[1] || 0;
        setOpponentScore(opponentScore);
      }
      
      // Update correctOptionId in current question if provided
      if (data.correctOptionId && questions[currentQIndex]) {
        setQuestions(prev => {
          const newQuestions = [...prev];
          if (newQuestions[currentQIndex]) {
            newQuestions[currentQIndex] = {
              ...newQuestions[currentQIndex],
              correctOptionId: data.correctOptionId
            };
          }
          return newQuestions;
        });
      }
      
      // Move to next question or wait
      setAnswered(true);
    };

    const onQuestionSync = (data) => {
      if (data.questionIndex !== undefined) {
        setCurrentQIndex(data.questionIndex);
      }
    };

    const onAnswerSubmitted = (data) => {
      console.log('✅ [ANSWER-VALIDATED]', data);
      setIsCorrect(data.isCorrect || false);
      if (data.totalScore !== undefined) {
        setMyScore(data.totalScore);
      } else if (data.myScore !== undefined) {
        setMyScore(data.myScore);
      }
      setAnswered(true);
      
      // Update correctOptionId in question if provided
      if (data.correctOptionId && questions[currentQIndex]) {
        setQuestions(prev => {
          const newQuestions = [...prev];
          if (newQuestions[currentQIndex]) {
            newQuestions[currentQIndex] = {
              ...newQuestions[currentQIndex],
              correctOptionId: data.correctOptionId
            };
          }
          return newQuestions;
        });
      }
    };

    const onOpponentAnswer = (data) => {
      setOpponentScore(data.opponentScore || opponentScore);
    };

    const onScoreUpdate = (data) => {
      setMyScore(data.myScore || myScore);
      setOpponentScore(data.opponentScore || opponentScore);
      if (data.players) setPlayers(data.players);
    };

    const onMatchFinished = (data) => {
      console.log('🏁 [MATCH-FINISHED]', data);
      setMatchState('finished');
      setMatchResult(data);
      
      // Update scores from finalScores if available
      if (data.finalScores) {
        const userId = user._id || user.id;
        if (data.finalScores[userId] !== undefined) {
          setMyScore(data.finalScores[userId]);
        }
        // Set opponent score (the other player's score)
        const opponentId = Object.keys(data.finalScores).find(id => id !== userId);
        if (opponentId && data.finalScores[opponentId] !== undefined) {
          setOpponentScore(data.finalScores[opponentId]);
        }
      }
      
      // Redirect to congratulations page automatically after showing results briefly (1.5 seconds)
      setTimeout(() => {
        navigate('/quiz-congratulations', { state: { matchResult: data } });
      }, 1500);
    };

    const onMatchError = (data) => {
      console.error('❌ [MATCH-ERROR]', data);
      setError(data.message || 'Match error occurred');
      setMatchState('error');
      toast.error(data.message || 'Match error occurred');
    };

    const onPlayerJoined = (data) => {
      console.log('👥 [PLAYER-JOINED]', data);
      if (data.players) setPlayers(data.players);
      if (data.code) setMatchCode(data.code);
    };

    // Register listeners
    socket.on('match-ready', onMatchReady);
    socket.on('match-started', onMatchStarted);
    socket.on('start-battle', onStartBattle);
    socket.on('question-display', onQuestionDisplay);
    socket.on('question-timeout', onQuestionTimeout);
    socket.on('question-results', onQuestionResults);
    socket.on('question-sync', onQuestionSync);
    socket.on('answer-submitted', onAnswerSubmitted);
    socket.on('answer-validated', onAnswerSubmitted);
    socket.on('opponent-answered', onOpponentAnswer);
    socket.on('opponent-answer', onOpponentAnswer);
    socket.on('score-update', onScoreUpdate);
    socket.on('match-ended', onMatchFinished);
    socket.on('match-finished', onMatchFinished);
    socket.on('match-error', onMatchError);
    socket.on('player-joined', onPlayerJoined);

    // Request match data
    if (matchId && matchId !== 'undefined') {
      socket.emit('get-match-data', { matchId });
    }

    return () => {
      socket.off('match-ready', onMatchReady);
      socket.off('match-started', onMatchStarted);
      socket.off('start-battle', onStartBattle);
      socket.off('question-display', onQuestionDisplay);
      socket.off('question-timeout', onQuestionTimeout);
      socket.off('question-results', onQuestionResults);
      socket.off('question-sync', onQuestionSync);
      socket.off('answer-submitted', onAnswerSubmitted);
      socket.off('answer-validated', onAnswerSubmitted);
      socket.off('opponent-answered', onOpponentAnswer);
      socket.off('opponent-answer', onOpponentAnswer);
      socket.off('score-update', onScoreUpdate);
      socket.off('match-ended', onMatchFinished);
      socket.off('match-finished', onMatchFinished);
      socket.off('match-error', onMatchError);
      socket.off('player-joined', onPlayerJoined);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      initializedRef.current = false;
    };
  }, [socket, user, matchId, navigate]); // Only depend on essential values

  // Copy match code handler
  const copyMatchCode = () => {
    const codeToCopy = matchCode || matchId;
    if (codeToCopy && codeToCopy !== 'undefined') {
      navigator.clipboard.writeText(codeToCopy).then(() => {
        toast.success('Match code copied!');
      }).catch(() => {
        const textArea = document.createElement('textarea');
        textArea.value = codeToCopy;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        toast.success('Match code copied!');
      });
    }
  };

  // Handle answer selection
  const handleAnswerSelect = (optionIndex) => {
    if (!answered && matchState === 'in-progress') {
      setSelectedAnswer(optionIndex);
    }
  };

  // Handle answer submission
  const handleSubmitAnswer = () => {
    if (selectedAnswer === null && selectedAnswer !== 0) return;
    if (answered || matchState !== 'in-progress') return;

    const currentQuestion = questions[currentQIndex];
    if (!currentQuestion || !currentQuestion.options) {
      console.error('❌ No current question or options found');
      return;
    }

    // Get the selected option - backend expects option.id (1-4), not array index (0-3)
    const selectedOption = currentQuestion.options[selectedAnswer];
    const selectedOptionId = selectedOption?.id || (selectedAnswer + 1); // Fallback to index+1 if no id

    console.log('📤 [SUBMIT-ANSWER]', {
      matchId,
      questionIndex: currentQIndex,
      selectedOptionId,
      selectedAnswer,
      option: selectedOption
    });

    // Stop timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    socket.emit('submit-answer', {
      matchId,
      questionIndex: currentQIndex,
      selectedOptionId
    });
  };

  // Handle next question
  const handleNextQuestion = () => {
    if (matchState !== 'in-progress') return;
    
    socket.emit('next-question', { matchId });
    
    // Reset answer state
    setSelectedAnswer(null);
    setAnswered(false);
    setIsCorrect(null);
    setTimeRemaining(timeLimit);
  };

  // Initializing state
  if (matchState === 'initializing') {
    return (
      <div className="quiz-battle-container">
        <div className="waiting-screen">
          <div className="loading-dots">
            <div className="loading-dot"></div>
            <div className="loading-dot"></div>
            <div className="loading-dot"></div>
          </div>
          <h1>Connecting to Match...</h1>
          <p>Please wait while we connect you to the game server</p>
        </div>
      </div>
    );
  }

  // Error state
  if (matchState === 'error' || error) {
    return (
      <div className="quiz-battle-container">
        <div className="error-screen">
          <h1>❌ Error</h1>
          <p>{error || 'An error occurred'}</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Waiting state
  if (matchState === 'waiting') {
    return (
      <div className="quiz-battle-container">
        <div className="waiting-screen">
          <div className="match-code-display-card">
            <div className="match-code-title">
              <span className="code-icon">🎮</span>
              <h2>Match Room</h2>
            </div>
            <div className="match-code-large">
              <div className="code-label-small">Share this code with your opponent</div>
              <div className="code-value-large">{matchCode || matchId || 'Loading...'}</div>
              <button onClick={copyMatchCode} className="copy-code-btn">
                <span className="copy-icon">📋</span>
                Copy Code
              </button>
            </div>
            <div className="match-code-instructions">
              <p>💡 Your opponent can join by entering this code in the "Join Match" section</p>
            </div>
          </div>
          
          <div className="waiting-status">
            <div className="loading-spinner"></div>
            <h1>Waiting for Opponent...</h1>
            <p className="waiting-text">Match will start when another player joins</p>
          </div>

          {players.length > 0 && (
            <div className="players-list">
              <h3>Players Joined ({players.length}/2)</h3>
              <div className="players-grid">
                {players.map((p, idx) => (
                  <div key={idx} className="player-badge">
                    <span className="player-avatar">👤</span>
                    <span className="player-name">{p.username || `Player ${idx + 1}`}</span>
                  </div>
                ))}
              </div>
              {players.length < 2 && (
                <div className="waiting-indicator">
                  <span className="pulse-dot"></span>
                  Waiting for {2 - players.length} more player...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Ready state (countdown)
  if (matchState === 'ready') {
    return (
      <div className="quiz-battle-container">
        <div className="ready-screen">
          <div className="match-code-display-card">
            <div className="match-code-title">
              <span className="code-icon">🎮</span>
              <h2>Match Room: {matchCode || matchId}</h2>
            </div>
          </div>
          <div className="countdown-circle">
            <span className="countdown-number">3</span>
          </div>
          <h1>Match Starting Soon!</h1>
          <p>Get ready to battle!</p>
          {players.length > 0 && (
            <div className="ready-players">
              <p className="players-ready-text">Players Ready: {players.length}/2</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Finished state
  if (matchState === 'finished' && matchResult) {
    const isWinner = matchResult.winnerId === (user._id || user.id);
    const isDraw = matchResult.winnerId === null;
    const winnerName = matchResult.leaderboard?.find(p => p.userId === matchResult.winnerId)?.username || 'Unknown';

    return (
      <div className="quiz-battle-container">
        <div className="finished-screen">
          <div className="match-review-header">
            <h1 className="review-title">Match Review</h1>
          </div>
          
          <div className="winner-announcement">
            <div className={`winner-text ${isWinner ? 'winner' : isDraw ? 'draw' : 'loser'}`}>
              {isWinner ? (
                <>
                  <h1 className="winner-title-large">🏆 YOU WON!</h1>
                  <p className="winner-subtitle">Congratulations! You dominated this match!</p>
                </>
              ) : isDraw ? (
                <>
                  <h1 className="winner-title-large">🤝 IT'S A DRAW!</h1>
                  <p className="winner-subtitle">Both players performed equally well!</p>
                </>
              ) : (
                <>
                  <h1 className="winner-title-large">😔 YOU LOST</h1>
                  <p className="winner-subtitle">{winnerName} won this match!</p>
                </>
              )}
            </div>
          </div>

          <div className="final-scores-detailed">
            <div className="score-card-detailed">
              <div className="score-label-detailed">Your Score</div>
              <div className="score-value-large">{myScore}</div>
              <div className="score-xp">+{myScore} XP</div>
            </div>
            <div className="vs-divider-large">VS</div>
            <div className="score-card-detailed">
              <div className="score-label-detailed">Opponent Score</div>
              <div className="score-value-large">{opponentScore}</div>
              <div className="score-xp">+{opponentScore} XP</div>
            </div>
          </div>

          {matchResult.leaderboard && matchResult.leaderboard.length > 0 && (
            <div className="leaderboard-final-detailed">
              <h2 className="leaderboard-title">Final Standings</h2>
              <div className="leaderboard-items">
                {matchResult.leaderboard.map((player, idx) => (
                  <div key={idx} className={`leaderboard-item-detailed ${player.userId === (user._id || user.id) ? 'you' : ''} ${idx === 0 ? 'winner' : ''}`}>
                    <span className="rank-detailed">#{idx + 1}</span>
                    <span className="name-detailed">{player.username}</span>
                    <span className="score-detailed">{player.score} XP</span>
                    {idx === 0 && <span className="winner-badge">🏆</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="review-stats">
            <div className="stat-item">
              <div className="stat-label">Total Questions</div>
              <div className="stat-value-stat">{totalQuestions || questions.length}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Your Correct</div>
              <div className="stat-value-stat">{Math.floor(myScore / 10)}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Accuracy</div>
              <div className="stat-value-stat">{totalQuestions ? Math.round((Math.floor(myScore / 10) / totalQuestions) * 100) : 0}%</div>
            </div>
          </div>

          <p className="redirect-message">Redirecting to congratulations page...</p>
        </div>
      </div>
    );
  }

  // In-progress state (main game)
  if (matchState === 'in-progress' && (questions.length > 0 || totalQuestions > 0)) {
    const currentQuestion = questions[currentQIndex] || null;
    const questionsCount = Math.max(questions.length, totalQuestions, 1);
    const progress = currentQuestion ? ((currentQIndex + 1) / questionsCount) * 100 : 0;

    const getOptionText = (option) => {
      if (typeof option === 'string') return option;
      if (typeof option === 'object' && option !== null) {
        return option.text || option.title || JSON.stringify(option);
      }
      return String(option);
    };

    return (
      <div className="quiz-battle-container">
        {/* Back to Dashboard Button */}
        <div className="quiz-battle-header">
          <button 
            onClick={() => {
              if (window.confirm('Are you sure you want to leave the match? Your progress will be lost.')) {
                navigate('/dashboard');
              }
            }}
            className="back-to-dashboard-btn"
            title="Back to Dashboard"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Match Code Banner */}
        {matchCode && (
          <div className="match-code-banner">
            <div className="banner-content">
              <div className="banner-info">
                <span className="banner-icon">🎮</span>
                <div className="banner-text">
                  <span className="banner-label">Room Code:</span>
                  <span className="banner-code">{matchCode}</span>
                </div>
              </div>
              <button onClick={copyMatchCode} className="banner-copy-btn" title="Copy match code">
                <span className="copy-icon">📋</span>
                Copy
              </button>
            </div>
          </div>
        )}

        {/* Header with scores */}
        <div className="quiz-header">
          <div className="scores-display">
            <div className="player-score you">
              <div className="score-label">You</div>
              <div className="score-number">{myScore}</div>
            </div>
            <div className="vs-indicator">VS</div>
            <div className="player-score opponent">
              <div className="score-label">Opponent</div>
              <div className="score-number">{opponentScore}</div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="progress-container">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-text">
            Question {currentQIndex + 1} of {questionsCount}
          </div>
        </div>

        {/* Timer */}
        <div className="timer-container">
          <div className="timer-circle">
            <svg className="timer-svg" viewBox="0 0 100 100">
              <circle
                className="timer-track"
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(56, 81, 112, 0.2)"
                strokeWidth="8"
              />
              <circle
                className="timer-progress"
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#385170"
                strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - timeRemaining / timeLimit)}`}
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="timer-text">{timeRemaining}s</div>
          </div>
        </div>

        {/* Real-time leaderboard */}
        {players.length > 1 && (
          <div className="realtime-leaderboard">
            <h4>🏆 Live Rankings</h4>
            {players
              .sort((a, b) => (b.score || 0) - (a.score || 0))
              .map((player, idx) => (
                <div
                  key={idx}
                  className={`leaderboard-item ${
                    player.userId === (user._id || user.id) ? 'you' : ''
                  }`}
                >
                  <span className="rank-badge">#{idx + 1}</span>
                  <span className="player-name">{player.username || `Player ${idx + 1}`}</span>
                  <span className="player-score-badge">{player.score || 0}</span>
                </div>
              ))}
          </div>
        )}

        {/* Question card */}
        {currentQuestion && (
        <div className="question-card">
          <div className="question-content">
            <h2 className="question-text">{currentQuestion.question || currentQuestion.text}</h2>

            <div className="options-grid">
              {currentQuestion.options &&
                currentQuestion.options.map((option, idx) => {
                  // Find correct answer index by comparing option.id with correctOptionId
                  const isCorrectOption = option.id === (currentQuestion.correctOptionId);
                  const isSelected = selectedAnswer === idx;
                  const isCorrectAnswerIndex = isCorrectOption;
                  
                  return (
                    <button
                      key={idx}
                      className={`option-button ${
                        isSelected && !answered ? 'selected' : ''
                      } ${answered ? 'disabled' : ''} ${
                        answered && isCorrectAnswerIndex ? 'correct' : ''
                      } ${
                        answered && isSelected && !isCorrectAnswerIndex
                          ? 'incorrect'
                          : ''
                      }`}
                      onClick={() => {
                        if (!answered && matchState === 'in-progress') {
                          setSelectedAnswer(idx);
                        }
                      }}
                      disabled={answered}
                    >
                      <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                      <span className="option-text">{getOptionText(option)}</span>
                    </button>
                  );
                })}
            </div>

            {answered && (
              <div className={`feedback-message ${isCorrect ? 'correct' : 'incorrect'}`}>
                {isCorrect ? (
                  <span>✅ Correct! +10 XP</span>
                ) : (
                  <span>❌ Wrong! The correct answer was {
                    currentQuestion.correctOptionId
                      ? String.fromCharCode(65 + currentQuestion.options.findIndex(opt => opt.id === currentQuestion.correctOptionId))
                      : 'A'
                  }</span>
                )}
              </div>
            )}

            <div className="question-actions">
              <button
                className={`submit-answer-btn ${answered ? 'answered' : ''}`}
                onClick={handleSubmitAnswer}
                disabled={(selectedAnswer === null && selectedAnswer !== 0) || answered}
              >
                {answered ? '✅ Submitted' : 'Submit Answer'}
              </button>
              
              {answered && currentQIndex < questionsCount - 1 && (
                <button
                  className="next-question-btn"
                  onClick={handleNextQuestion}
                >
                  Next Question →
                </button>
              )}
              
              {/* Finish Quiz button - show on last question after both answered */}
              {answered && currentQIndex === questionsCount - 1 && (
                <button
                  className="finish-quiz-btn"
                  onClick={() => {
                    socket.emit('finish-quiz', { matchId, userId: user._id || user.id });
                  }}
                >
                  🏁 Finish Quiz
                </button>
              )}
            </div>
          </div>
        </div>
        )}
      </div>
    );
  }

  return (
    <div className="quiz-battle-container">
      <div className="waiting-screen">
        <div className="loading-dots">
          <div className="loading-dot"></div>
          <div className="loading-dot"></div>
          <div className="loading-dot"></div>
        </div>
        <h1>Loading Match...</h1>
        <p>Preparing questions...</p>
      </div>
    </div>
  );
};

export default QuizBattle;
