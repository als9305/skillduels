import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSocket } from '../services/socket';
import useAuth from '../auth/useAuth';
import toast from 'react-hot-toast';
import ErrorMessage from './ErrorMessage';

const JoinMatchModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [matchCode, setMatchCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSocketReady, setIsSocketReady] = useState(false);
  const { currentUser: user } = useAuth();
  const socket = getSocket();
  const timeoutRef = useRef(null);
  const isJoiningRef = useRef(false);
  const listenersAttachedRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);

  // Ensure socket connection and user-join when modal opens
  useEffect(() => {
    if (!isOpen || !socket || !user) return;

    const ensureConnection = async () => {
      setIsSocketReady(false);
      
      // Wait for socket connection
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

      // If socket.userId is not set, emit user-join
      if (!socket.userId) {
        console.log('🔌 Emitting user-join:', { userId, username });
        socket.emit('user-join', { userId, username });

        // Wait for user-joined-success event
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

        // Set timeout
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
  }, [isOpen, socket, user]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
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
    }
  }, [isOpen]);

  // Match joined event listener
  useEffect(() => {
    if (!socket || !isOpen) return;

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
      
      onClose();
      setTimeout(() => {
        navigate(`/quiz-battle/${matchId}`);
      }, 200);
    };

    const onMatchReady = (data) => {
      console.log('✅ [MATCH-READY] Event received:', data);
      // This event is also valid for joining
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
  }, [socket, isOpen, navigate, onClose]);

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

  if (!isOpen) return null;

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content modal-match modal-join" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose} disabled={loading}>
          &times;
        </button>

        <div className="modal-header-join">
          <div className="join-icon">🎮</div>
          <h2 className="modal-title">Join Quiz Battle</h2>
          <p className="modal-subtitle">Enter the match code shared by the host</p>
        </div>

        <ErrorMessage message={error} />

        <form onSubmit={handleJoin} className="join-form">
          <div className="match-code-input-section">
            <label className="match-code-label">Match Code</label>
            <div className="code-input-wrapper">
              <input
                type="text"
                placeholder="Enter 12-character code (e.g., ABC123XYZ456)"
                maxLength="24"
                value={matchCode}
                onChange={(e) => setMatchCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                className="match-code-input"
                disabled={loading || !isSocketReady}
                autoFocus
              />
              {matchCode && (
                <span className="code-length-indicator">
                  {matchCode.length} / 12
                </span>
              )}
            </div>
            <p className="code-hint">Match codes are 12 characters long, usually letters and numbers</p>
          </div>

          <div className="connection-status-join">
            <div className="status-card">
              <div className="status-header">Connection Status</div>
              <div className="status-items">
                <div className="status-item-join">
                  <span className={`status-indicator ${socket?.connected ? 'connected' : 'disconnected'}`}></span>
                  <div className="status-text">
                    <div className="status-label">Socket</div>
                    <div className="status-value">{socket?.connected ? 'Connected' : 'Disconnected'}</div>
                  </div>
                </div>
                <div className="status-item-join">
                  <span className={`status-indicator ${isSocketReady && socket?.userId ? 'connected' : 'connecting'}`}></span>
                  <div className="status-text">
                    <div className="status-label">User Session</div>
                    <div className="status-value">
                      {isSocketReady && socket?.userId 
                        ? `Ready (${user?.username || 'User'})` 
                        : 'Connecting...'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions modal-actions-join">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary btn-join"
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
          <div className="connecting-overlay">
            <div className="connecting-spinner"></div>
            <p>Initializing connection...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JoinMatchModal;
