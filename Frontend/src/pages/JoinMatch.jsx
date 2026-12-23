import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSocket } from '../services/socket';
import useAuth from '../auth/useAuth';
import toast from 'react-hot-toast';
import ErrorMessage from '../components/ErrorMessage';

const JoinMatch = () => {
  const navigate = useNavigate();
  const [matchCode, setMatchCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSocketReady, setIsSocketReady] = useState(false);
  const { currentUser: user } = useAuth();
  const socket = getSocket();
  const timeoutRef = useRef(null);
  const isJoiningRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);

  useEffect(() => {
    if (!socket || !user) return;

    const ensureConnection = async () => {
      setIsSocketReady(false);
      
      if (!socket.connected) {
        console.log('⏳ Waiting for socket connection...');
        const checkConnection = setInterval(() => {
          if (socket.connected) {
            clearInterval(checkConnection);
            ensureUserJoin();
          }
        }, 100);
        
        setTimeout(() => {
          clearInterval(checkConnection);
          if (!socket.connected) {
            setError('Unable to connect to server. Please refresh the page.');
          }
        }, 5000);
        return;
      }

      ensureUserJoin();
    };

    const ensureUserJoin = () => {
      const userId = user._id || user.id;
      const username = user.username || user.email?.split('@')[0];

      if (!socket.userId) {
        console.log('🔌 Emitting user-join:', { userId, username });
        socket.emit('user-join', { userId, username });

        const onUserJoined = (data) => {
          console.log('✅ User joined socket:', data);
          socket.userId = data.userId || userId;
          socket.username = data.username || username;
          setIsSocketReady(true);
          socket.off('user-joined-success', onUserJoined);
          socket.off('error', onUserJoinError);
        };

        const onUserJoinError = (errorData) => {
          if (errorData.code === 'USER_NOT_FOUND' || errorData.code === 'JOIN_FAILED') {
            console.error('❌ User join failed:', errorData);
            setError('Failed to connect. Please try again.');
          }
          socket.off('user-joined-success', onUserJoined);
          socket.off('error', onUserJoinError);
        };

        socket.on('user-joined-success', onUserJoined);
        socket.on('error', onUserJoinError);

        setTimeout(() => {
          socket.off('user-joined-success', onUserJoined);
          socket.off('error', onUserJoinError);
          if (!socket.userId) {
            console.warn('⚠️ User join timeout');
            reconnectAttemptsRef.current++;
            if (reconnectAttemptsRef.current < 3) {
              ensureUserJoin();
            } else {
              setError('Connection timeout. Please refresh the page.');
            }
          }
        }, 3000);
      } else {
        setIsSocketReady(true);
      }
    };

    ensureConnection();

    return () => {
      setIsSocketReady(false);
      reconnectAttemptsRef.current = 0;
    };
  }, [socket, user]);

  useEffect(() => {
    setMatchCode('');
    setError('');
    setLoading(false);
    isJoiningRef.current = false;
    setIsSocketReady(false);
    reconnectAttemptsRef.current = 0;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!socket) return;

    const onMatchJoined = (data) => {
      console.log('✅ [MATCH-JOINED] Event received:', data);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      const matchId = data.matchId || data._id || data.id;
      
      if (!matchId) {
        console.error('❌ No matchId in match-joined event');
        setError('Match joined but ID not received');
        setLoading(false);
        isJoiningRef.current = false;
        return;
      }

      isJoiningRef.current = false;
      setLoading(false);
      setError('');

      toast.success('Match joined successfully!');
      
      setTimeout(() => {
        navigate(`/quiz-battle/${matchId}`);
      }, 200);
    };

    const onMatchReady = (data) => {
      console.log('✅ [MATCH-READY] Event received:', data);
      if (data.matchId) {
        onMatchJoined(data);
      }
    };

    const onJoinError = (data) => {
      console.error('❌ [JOIN-ERROR]', data);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      isJoiningRef.current = false;
      setLoading(false);
      const errorMsg = data.message || 'Failed to join match';
      setError(errorMsg);
      toast.error(errorMsg);
    };

    const onSocketError = (data) => {
      if (!isJoiningRef.current) return;

      const isJoinError = 
        data.code === 'MATCH_NOT_FOUND' ||
        data.code === 'JOIN_ERROR' ||
        data.code === 'JOIN_MATCH_FAILED' ||
        data.code === 'MATCH_FULL' ||
        data.code === 'MATCH_UNAVAILABLE' ||
        data.code === 'MATCH_ID_REQUIRED' ||
        data.message?.toLowerCase().includes('join') ||
        data.message?.toLowerCase().includes('match');

      if (isJoinError) {
        console.error('❌ [SOCKET-ERROR] Join error:', data);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        isJoiningRef.current = false;
        setLoading(false);
        const errorMsg = data.message || 'Failed to join match';
        setError(errorMsg);
        toast.error(errorMsg);
      }
    };

    socket.on('match-joined', onMatchJoined);
    socket.on('match-ready', onMatchReady);
    socket.on('join-error', onJoinError);
    socket.on('error', onSocketError);

    return () => {
      socket.off('match-joined', onMatchJoined);
      socket.off('match-ready', onMatchReady);
      socket.off('join-error', onJoinError);
      socket.off('error', onSocketError);
    };
  }, [socket, navigate]);

  const handleJoin = (e) => {
    e?.preventDefault();
    
    if (isJoiningRef.current || loading) {
      return;
    }

    const code = matchCode.trim().toUpperCase();
    
    if (!code) {
      setError('Please enter a valid match code');
      return;
    }

    if (!socket?.connected) {
      setError('Not connected to server. Please wait...');
      return;
    }

    if (!user) {
      setError('Please login first');
      return;
    }

    if (!socket.userId || !isSocketReady) {
      setError('Connecting to server... Please wait a moment.');
      return;
    }

    setError('');
    setLoading(true);
    isJoiningRef.current = true;

    const userId = user._id || user.id;

    console.log('🎮 [JOIN-MATCH] Emitting:', { 
      code, 
      userId, 
      socketUserId: socket.userId,
      socketConnected: socket.connected 
    });

    socket.emit('join-match', {
      code,
      userId
    });

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      if (isJoiningRef.current) {
        console.error('⏰ Join timeout');
        isJoiningRef.current = false;
        setLoading(false);
        setError('Join timeout. Please verify the match code is correct and try again.');
        toast.error('Join timeout. Please verify the match code.');
      }
    }, 15000);
  };

  return (
    <div className="fullscreen-page join-match-page">
      <div className="fullscreen-container">
        <button 
          className="back-button"
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </button>

        <div className="page-header">
          <div className="join-icon-large">🎮</div>
          <h1 className="page-title">Join Quiz Battle</h1>
          <p className="page-subtitle">Enter the match code shared by the host</p>
        </div>

        <div className="content-section">
          <ErrorMessage message={error} />

          <form onSubmit={handleJoin} className="join-form-fullscreen">
            <div className="match-code-input-section-fullscreen">
              <label className="match-code-label-fullscreen">Match Code</label>
              <div className="code-input-wrapper-fullscreen">
                <input
                  type="text"
                  placeholder="Enter 12-character code (e.g., ABC123XYZ456)"
                  maxLength="24"
                  value={matchCode}
                  onChange={(e) => setMatchCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  className="match-code-input-fullscreen"
                  disabled={loading || !isSocketReady}
                  autoFocus
                />
                {matchCode && (
                  <span className="code-length-indicator-fullscreen">
                    {matchCode.length} / 12
                  </span>
                )}
              </div>
              <p className="code-hint-fullscreen">Match codes are 12 characters long, usually letters and numbers</p>
            </div>

            <div className="connection-status-section-fullscreen">
              <div className="status-card-fullscreen">
                <div className="status-header-fullscreen">Connection Status</div>
                <div className="status-items-fullscreen">
                  <div className="status-item-fullscreen-card">
                    <span className={`status-indicator-fullscreen ${socket?.connected ? 'connected' : 'disconnected'}`}></span>
                    <div className="status-text-fullscreen">
                      <div className="status-label-fullscreen">Socket</div>
                      <div className="status-value-fullscreen">{socket?.connected ? 'Connected' : 'Disconnected'}</div>
                    </div>
                  </div>
                  <div className="status-item-fullscreen-card">
                    <span className={`status-indicator-fullscreen ${isSocketReady && socket?.userId ? 'connected' : 'connecting'}`}></span>
                    <div className="status-text-fullscreen">
                      <div className="status-label-fullscreen">User Session</div>
                      <div className="status-value-fullscreen">
                        {isSocketReady && socket?.userId 
                          ? `Ready (${user?.username || 'User'})` 
                          : 'Connecting...'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="action-buttons-fullscreen">
              <button
                type="button"
                className="btn-cancel-fullscreen"
                onClick={() => navigate('/dashboard')}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-join-fullscreen"
                disabled={loading || !socket?.connected || !isSocketReady || !socket?.userId || !matchCode.trim() || matchCode.length < 8}
              >
                {loading ? (
                  <span className="btn-loading">
                    <div className="spinner-small"></div>
                    Joining Match...
                  </span>
                ) : (
                  <>
                    <span>🔗</span>
                    Join Match
                  </>
                )}
              </button>
            </div>
          </form>

          {!isSocketReady && (
            <div className="connecting-overlay-fullscreen">
              <div className="connecting-spinner-fullscreen"></div>
              <p>Initializing connection...</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .join-match-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .fullscreen-container {
          max-width: 700px;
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

        .join-icon-large {
          font-size: 4rem;
          margin-bottom: 1rem;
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
          gap: 2rem;
        }

        .join-form-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .match-code-input-section-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .match-code-label-fullscreen {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
        }

        .code-input-wrapper-fullscreen {
          position: relative;
        }

        .match-code-input-fullscreen {
          width: 100%;
          padding: 1.25rem 1.5rem;
          font-size: 1.5rem;
          font-weight: 700;
          letter-spacing: 0.2rem;
          text-align: center;
          border: 3px solid rgba(102, 126, 234, 0.3);
          border-radius: 16px;
          background: white;
          color: #1e293b;
          transition: all 0.3s ease;
        }

        .match-code-input-fullscreen:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
        }

        .match-code-input-fullscreen:disabled {
          background: #f1f5f9;
          cursor: not-allowed;
        }

        .code-length-indicator-fullscreen {
          position: absolute;
          top: 50%;
          right: 1rem;
          transform: translateY(-50%);
          font-size: 0.9rem;
          color: #64748b;
          font-weight: 600;
        }

        .code-hint-fullscreen {
          font-size: 0.95rem;
          color: #64748b;
          margin: 0;
        }

        .connection-status-section-fullscreen {
          padding: 1.5rem;
          background: rgba(102, 126, 234, 0.05);
          border-radius: 16px;
          border: 2px solid rgba(102, 126, 234, 0.1);
        }

        .status-card-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .status-header-fullscreen {
          font-size: 1.1rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.5rem;
        }

        .status-items-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .status-item-fullscreen-card {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .status-indicator-fullscreen {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: inline-block;
          flex-shrink: 0;
        }

        .status-indicator-fullscreen.connected {
          background: #10b981;
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
        }

        .status-indicator-fullscreen.disconnected {
          background: #ef4444;
        }

        .status-indicator-fullscreen.connecting {
          background: #f59e0b;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .status-text-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .status-label-fullscreen {
          font-size: 0.9rem;
          color: #64748b;
          font-weight: 500;
        }

        .status-value-fullscreen {
          font-size: 1rem;
          color: #1e293b;
          font-weight: 600;
        }

        .action-buttons-fullscreen {
          display: flex;
          gap: 1.5rem;
          justify-content: center;
          margin-top: 1rem;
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

        .btn-join-fullscreen {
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

        .btn-join-fullscreen:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
        }

        .btn-join-fullscreen:disabled {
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

        .connecting-overlay-fullscreen {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding: 2rem;
          background: rgba(102, 126, 234, 0.05);
          border-radius: 12px;
          margin-top: 1rem;
        }

        .connecting-spinner-fullscreen {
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

          .match-code-input-fullscreen {
            font-size: 1.25rem;
            padding: 1rem 1.25rem;
          }

          .action-buttons-fullscreen {
            flex-direction: column;
          }

          .btn-cancel-fullscreen,
          .btn-join-fullscreen {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default JoinMatch;
