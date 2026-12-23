import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSocket } from '../services/socket';
import useAuth from '../auth/useAuth';
import useCategories from '../hooks/useCategories';
import toast from 'react-hot-toast';
import ErrorMessage from './ErrorMessage';

const CreateMatchModal = ({ isOpen, onClose }) => {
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
    if (!isOpen || !socket || !user) return;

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
  }, [isOpen, socket, user]);

  useEffect(() => {
    if (!isOpen || !socket) return;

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
          onClose();
          navigate(`/quiz-battle/${matchId}`);
        }
      }, 2000);
    };

    const onSocketError = (data) => {
      if (loading && isOpen) {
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
  }, [socket, isOpen, loading, navigate, onClose]);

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
    
    // Ensure categoryId is a string (MongoDB ObjectId string)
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

  useEffect(() => {
    if (!isOpen) {
      setMatchCode(null);
      setCreatedMatchId(null);
      setLoading(false);
      setSelectedCategory(null);
      setNumberOfQuestions(5);
      setTimePerQuestion(30);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content modal-match" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose} disabled={loading}>
          &times;
        </button>

        {matchCode ? (
          <div className="match-success">
            <div className="success-icon">✅</div>
            <h2 className="modal-title">Match Created!</h2>
            <p className="modal-subtitle">Share this code with your opponent</p>
            <div className="match-code-display">
              <span className="match-code">{matchCode}</span>
            </div>
            <p className="redirect-text">Redirecting to match in 2 seconds...</p>
          </div>
        ) : (
          <>
            <h2 className="modal-title">🎯 Create Quiz Match</h2>
            <p className="modal-subtitle">Configure your quiz battle settings</p>

            <div className="category-selection">
              <label className="category-label">Select Quiz Category</label>
              
              {categoriesLoading ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <span>Loading categories...</span>
                </div>
              ) : categoriesError ? (
                <ErrorMessage message={`Error loading categories: ${categoriesError}`} />
              ) : categories?.length > 0 ? (
                <div className="category-grid">
                  {categories.map((cat) => (
                    <button
                      key={cat._id || cat.id}
                      onClick={() => setSelectedCategory(cat)}
                      className={`category-card-btn ${
                        selectedCategory?._id === cat._id || selectedCategory?.id === cat.id
                          ? 'selected'
                          : ''
                      }`}
                      disabled={loading}
                    >
                      <div className="category-card-icon">📚</div>
                      <div className="category-card-name">{cat.name}</div>
                      <div className="category-card-count">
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

            <div className="match-settings">
              <div className="setting-group">
                <label className="setting-label">
                  Number of Questions
                  <span className="setting-hint">(Min: {MIN_QUESTIONS}, Max: {MAX_QUESTIONS})</span>
                </label>
                <div className="number-input-group">
                  <button
                    type="button"
                    className="number-btn"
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
                    className="number-input"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="number-btn"
                    onClick={() => setNumberOfQuestions(Math.min(MAX_QUESTIONS, numberOfQuestions + 1))}
                    disabled={loading || numberOfQuestions >= MAX_QUESTIONS}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="setting-group">
                <label className="setting-label">Time Per Question (seconds)</label>
                <div className="time-options-grid">
                  {TIME_OPTIONS.map((time) => (
                    <button
                      key={time}
                      type="button"
                      className={`time-option-btn ${timePerQuestion === time ? 'selected' : ''}`}
                      onClick={() => setTimePerQuestion(time)}
                      disabled={loading}
                    >
                      {time}s
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="connection-status">
              <div className="status-item">
                <span className={`status-dot ${socket?.connected ? 'connected' : 'disconnected'}`}></span>
                <span>{socket?.connected ? '✅ Connected' : '❌ Disconnected'}</span>
              </div>
              <div className="status-item">
                <span className={`status-dot ${socket?.userId ? 'connected' : 'connecting'}`}></span>
                <span>{socket?.userId ? `✅ Ready (${user?.username || 'User'})` : '⏳ Connecting...'}</span>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="btn-cancel"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className="btn-primary btn-create"
                onClick={handleCreateMatch}
                disabled={loading || !selectedCategory || !socket?.connected || !socket?.userId || categoriesLoading}
              >
                {loading ? (
                  <span className="btn-loading">
                    <div className="spinner-small"></div>
                    Creating...
                  </span>
                ) : (
                  '🎮 Create Match'
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CreateMatchModal;
