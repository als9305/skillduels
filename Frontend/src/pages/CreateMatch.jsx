import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSocket } from '../services/socket';
import useAuth from '../auth/useAuth';
import useCategories from '../hooks/useCategories';
import toast from 'react-hot-toast';
import ErrorMessage from '../components/ErrorMessage';

const CreateMatch = () => {
  const navigate = useNavigate();
  const { currentUser: user } = useAuth();
  const socket = getSocket();
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [timePerQuestion, setTimePerQuestion] = useState(30);
  const [loading, setLoading] = useState(false);
  const [matchCode, setMatchCode] = useState(null);
  const [createdMatchId, setCreatedMatchId] = useState(null);
  const timeoutRef = useRef(null);

  const MAX_QUESTIONS = 20;
  const MIN_QUESTIONS = 3;
  const TIME_OPTIONS = [15, 30, 45, 60, 90, 120];

  useEffect(() => {
    if (!socket || !user) return;

    const userId = user._id || user.id;
    const username = user.username || user.email?.split('@')[0];

    if (!socket.userId && socket.connected) {
      console.log('🔌 Joining socket as user:', userId, username);
      socket.emit('user-join', { userId, username });

      const handleUserJoined = (data) => {
        socket.userId = data.userId || userId;
        console.log('✅ User joined socket, userId:', socket.userId);
      };

      socket.on('user-joined-success', handleUserJoined);
      return () => {
        socket.off('user-joined-success', handleUserJoined);
      };
    }
  }, [socket, user]);

  useEffect(() => {
    if (!socket) return;

    const onMatchCreated = (data) => {
      console.log('✅ [MATCH-CREATED] Full data:', data);
      
      const matchId = data.matchId || data._id || data.id || data.match?._id || data.match?.id;
      const code = data.code || data.matchCode || matchId?.toString().substring(0, 12).toUpperCase();

      if (!matchId) {
        console.error('❌ No matchId in match-created event:', data);
        setLoading(false);
        toast.error('Match created but ID not received. Please check console.');
        return;
      }

      console.log('✅ Match created successfully:', { matchId, code });
      setCreatedMatchId(matchId);
      setMatchCode(code);
      setLoading(false);
      toast.success(`Match created! Code: ${code}`);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setTimeout(() => {
        if (matchId && matchId !== 'undefined') {
          console.log('🚀 Navigating to QuizBattle:', matchId);
          navigate(`/quiz-battle/${matchId}`);
        }
      }, 2000);
    };

    const onSocketError = (data) => {
      if (loading) {
        const isCreationError = 
          data.code === 'MATCH_CREATION_FAILED' ||
          data.code === 'CATEGORY_NOT_FOUND' ||
          data.code === 'INSUFFICIENT_QUESTIONS' ||
          data.code === 'INVALID_QUESTION_COUNT' ||
          data.code === 'INVALID_TIME_LIMIT' ||
          data.message?.toLowerCase().includes('create') ||
          data.message?.toLowerCase().includes('match');

        if (isCreationError) {
          console.error('❌ Match creation error:', JSON.stringify(data, null, 2));
          setLoading(false);
          const errorMsg = data.message || data.code || 'Failed to create match';
          toast.error(errorMsg);
          
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }
        }
      }
    };

    socket.on('match-created', onMatchCreated);
    socket.on('error', onSocketError);

    return () => {
      socket.off('match-created', onMatchCreated);
      socket.off('error', onSocketError);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [socket, loading, navigate]);

  const handleCreateMatch = () => {
    if (!selectedCategory) {
      toast.error('Please select a category');
      return;
    }

    if (numberOfQuestions < MIN_QUESTIONS || numberOfQuestions > MAX_QUESTIONS) {
      toast.error(`Number of questions must be between ${MIN_QUESTIONS} and ${MAX_QUESTIONS}`);
      return;
    }

    if (!user) {
      toast.error('Please login first');
      return;
    }

    if (!socket?.connected) {
      toast.error('Not connected to server. Please wait...');
      return;
    }

    if (!socket.userId) {
      toast.error('Connecting to server... Please try again in a moment.');
      return;
    }

    setMatchCode(null);
    setCreatedMatchId(null);
    setLoading(true);

    const userId = user._id || user.id;
    const categoryId = selectedCategory._id || selectedCategory.id;
    const categoryIdStr = categoryId?.toString();

    console.log('🎮 Creating match:', { 
      userId, 
      categoryId, 
      numberOfQuestions,
      timePerQuestion,
      socketUserId: socket.userId 
    });

    socket.emit('create-match', {
      categoryId: categoryIdStr,
      userId,
      numberOfQuestions,
      timePerQuestion
    });

    timeoutRef.current = setTimeout(() => {
      if (loading) {
        setLoading(false);
        toast.error('Match creation timeout. Please try again.');
      }
    }, 15000);
  };

  return (
    <div className="fullscreen-page create-match-page">
      <div className="fullscreen-container">
        <button 
          className="back-button"
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </button>

        {matchCode ? (
          <div className="match-success-container">
            <div className="success-icon-large">✅</div>
            <h1 className="page-title">Match Created!</h1>
            <p className="page-subtitle">Share this code with your opponent</p>
            <div className="match-code-display-large">
              <span className="match-code-text">{matchCode}</span>
            </div>
            <p className="redirect-text">Redirecting to match in 2 seconds...</p>
          </div>
        ) : (
          <>
            <div className="page-header">
              <h1 className="page-title">🎯 Create Quiz Match</h1>
              <p className="page-subtitle">Configure your quiz battle settings</p>
            </div>

            <div className="content-section">
              <div className="category-selection-section">
                <label className="section-label">Select Quiz Category</label>
                
                {categoriesLoading ? (
                  <div className="loading-container">
                    <div className="spinner"></div>
                    <span>Loading categories...</span>
                  </div>
                ) : categoriesError ? (
                  <ErrorMessage message={`Error loading categories: ${categoriesError}`} />
                ) : categories?.length > 0 ? (
                  <div className="category-grid-fullscreen">
                    {categories.map((cat) => (
                      <button
                        key={cat._id || cat.id}
                        onClick={() => setSelectedCategory(cat)}
                        className={`category-card-fullscreen ${
                          selectedCategory?._id === cat._id || selectedCategory?.id === cat.id
                            ? 'selected'
                            : ''
                        }`}
                        disabled={loading}
                      >
                        <div className="category-icon">📚</div>
                        <div className="category-name">{cat.name}</div>
                        <div className="category-count">
                          {cat.questionsCount || cat.questionCount || '?'} questions
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="no-categories">
                    <p>No categories available</p>
                  </div>
                )}
              </div>

              <div className="match-settings-section">
                <div className="setting-group-fullscreen">
                  <label className="setting-label-fullscreen">
                    Number of Questions
                    <span className="setting-hint">(Min: {MIN_QUESTIONS}, Max: {MAX_QUESTIONS})</span>
                  </label>
                  <div className="number-input-group-fullscreen">
                    <button
                      type="button"
                      className="number-btn-fullscreen"
                      onClick={() => setNumberOfQuestions(Math.max(MIN_QUESTIONS, numberOfQuestions - 1))}
                      disabled={loading || numberOfQuestions <= MIN_QUESTIONS}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={MIN_QUESTIONS}
                      max={MAX_QUESTIONS}
                      value={numberOfQuestions}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || MIN_QUESTIONS;
                        setNumberOfQuestions(Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, val)));
                      }}
                      className="number-input-fullscreen"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      className="number-btn-fullscreen"
                      onClick={() => setNumberOfQuestions(Math.min(MAX_QUESTIONS, numberOfQuestions + 1))}
                      disabled={loading || numberOfQuestions >= MAX_QUESTIONS}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="setting-group-fullscreen">
                  <label className="setting-label-fullscreen">Time Per Question (seconds)</label>
                  <div className="time-options-grid-fullscreen">
                    {TIME_OPTIONS.map((time) => (
                      <button
                        key={time}
                        type="button"
                        className={`time-option-btn-fullscreen ${timePerQuestion === time ? 'selected' : ''}`}
                        onClick={() => setTimePerQuestion(time)}
                        disabled={loading}
                      >
                        {time}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="connection-status-section">
                <div className="status-item-fullscreen">
                  <span className={`status-dot-fullscreen ${socket?.connected ? 'connected' : 'disconnected'}`}></span>
                  <span>{socket?.connected ? '✅ Connected' : '❌ Disconnected'}</span>
                </div>
                <div className="status-item-fullscreen">
                  <span className={`status-dot-fullscreen ${socket?.userId ? 'connected' : 'connecting'}`}></span>
                  <span>{socket?.userId ? `✅ Ready (${user?.username || 'User'})` : '⏳ Connecting...'}</span>
                </div>
              </div>

              <div className="action-buttons-fullscreen">
                <button
                  className="btn-cancel-fullscreen"
                  onClick={() => navigate('/dashboard')}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  className="btn-create-fullscreen"
                  onClick={handleCreateMatch}
                  disabled={loading || !selectedCategory || !socket?.connected || !socket?.userId || categoriesLoading}
                >
                  {loading ? (
                    <span className="btn-loading">
                      <div className="spinner-small"></div>
                      Creating...
                    </span>
                  ) : (
                    <>
                      <span>🎮</span>
                      Create Match
                    </>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <style>{`
        .create-match-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .fullscreen-container {
          max-width: 900px;
          width: 100%;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 3rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          animation: fadeInUp 0.6s ease-out;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .back-button {
          background: rgba(102, 126, 234, 0.1);
          border: 2px solid rgba(102, 126, 234, 0.3);
          color: #667eea;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 2rem;
          transition: all 0.3s ease;
        }

        .back-button:hover {
          background: rgba(102, 126, 234, 0.2);
          transform: translateX(-4px);
        }

        .page-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .page-title {
          font-size: clamp(2rem, 5vw, 3.5rem);
          font-weight: 900;
          background: linear-gradient(90deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 1rem;
        }

        .page-subtitle {
          font-size: 1.25rem;
          color: #64748b;
          font-weight: 500;
        }

        .content-section {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }

        .section-label {
          display: block;
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
        }

        .category-grid-fullscreen {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .category-card-fullscreen {
          background: rgba(255, 255, 255, 0.8);
          border: 3px solid rgba(102, 126, 234, 0.2);
          border-radius: 16px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;
        }

        .category-card-fullscreen:hover {
          border-color: #667eea;
          transform: translateY(-4px);
          box-shadow: 0 10px 25px rgba(102, 126, 234, 0.2);
        }

        .category-card-fullscreen.selected {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.15), rgba(118, 75, 162, 0.15));
          border-color: #667eea;
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
        }

        .category-icon {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }

        .category-name {
          font-size: 1.1rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.5rem;
        }

        .category-count {
          font-size: 0.9rem;
          color: #64748b;
        }

        .match-settings-section {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .setting-group-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .setting-label-fullscreen {
          font-size: 1.1rem;
          font-weight: 600;
          color: #1e293b;
        }

        .setting-hint {
          font-size: 0.9rem;
          color: #64748b;
          font-weight: 400;
          margin-left: 0.5rem;
        }

        .number-input-group-fullscreen {
          display: flex;
          align-items: center;
          gap: 1rem;
          max-width: 300px;
        }

        .number-btn-fullscreen {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 1.5rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .number-btn-fullscreen:hover:not(:disabled) {
          transform: scale(1.1);
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .number-btn-fullscreen:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .number-input-fullscreen {
          flex: 1;
          height: 50px;
          text-align: center;
          font-size: 1.5rem;
          font-weight: 700;
          border: 2px solid rgba(102, 126, 234, 0.3);
          border-radius: 12px;
          background: white;
        }

        .time-options-grid-fullscreen {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 1rem;
        }

        .time-option-btn-fullscreen {
          padding: 1rem;
          background: rgba(102, 126, 234, 0.1);
          border: 2px solid rgba(102, 126, 234, 0.3);
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 600;
          color: #667eea;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .time-option-btn-fullscreen:hover:not(:disabled) {
          background: rgba(102, 126, 234, 0.2);
          transform: translateY(-2px);
        }

        .time-option-btn-fullscreen.selected {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border-color: transparent;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .connection-status-section {
          display: flex;
          gap: 2rem;
          padding: 1.5rem;
          background: rgba(102, 126, 234, 0.05);
          border-radius: 12px;
          border: 2px solid rgba(102, 126, 234, 0.1);
        }

        .status-item-fullscreen {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-weight: 600;
          color: #1e293b;
        }

        .status-dot-fullscreen {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          display: inline-block;
        }

        .status-dot-fullscreen.connected {
          background: #10b981;
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
        }

        .status-dot-fullscreen.disconnected {
          background: #ef4444;
        }

        .status-dot-fullscreen.connecting {
          background: #f59e0b;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .action-buttons-fullscreen {
          display: flex;
          gap: 1.5rem;
          justify-content: center;
          margin-top: 2rem;
        }

        .btn-cancel-fullscreen {
          padding: 1rem 2.5rem;
          background: white;
          border: 2px solid rgba(102, 126, 234, 0.3);
          border-radius: 12px;
          color: #64748b;
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-cancel-fullscreen:hover:not(:disabled) {
          background: rgba(102, 126, 234, 0.05);
          border-color: #667eea;
        }

        .btn-create-fullscreen {
          padding: 1rem 2.5rem;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border: none;
          border-radius: 12px;
          color: white;
          font-weight: 700;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .btn-create-fullscreen:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
        }

        .btn-create-fullscreen:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-loading {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .spinner-small {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .match-success-container {
          text-align: center;
          padding: 3rem 0;
        }

        .success-icon-large {
          font-size: 5rem;
          margin-bottom: 1.5rem;
        }

        .match-code-display-large {
          background: linear-gradient(135deg, #667eea, #764ba2);
          border-radius: 16px;
          padding: 2rem;
          margin: 2rem 0;
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
        }

        .match-code-text {
          font-size: 2.5rem;
          font-weight: 900;
          color: white;
          letter-spacing: 0.2rem;
        }

        .redirect-text {
          color: #64748b;
          font-size: 1.1rem;
          margin-top: 1rem;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding: 3rem;
          color: #64748b;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(102, 126, 234, 0.2);
          border-top-color: #667eea;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @media (max-width: 768px) {
          .fullscreen-container {
            padding: 2rem 1.5rem;
          }

          .category-grid-fullscreen {
            grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
            gap: 1rem;
          }

          .time-options-grid-fullscreen {
            grid-template-columns: repeat(3, 1fr);
          }

          .action-buttons-fullscreen {
            flex-direction: column;
          }

          .btn-cancel-fullscreen,
          .btn-create-fullscreen {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default CreateMatch;
