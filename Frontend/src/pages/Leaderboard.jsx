import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../auth/useAuth';
import axios from 'axios';

const Leaderboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [weeklyRanking, setWeeklyRanking] = useState([]);
  const [globalRanking, setGlobalRanking] = useState([]);
  const [userRank, setUserRank] = useState({ globalRank: 0, weeklyRank: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('global'); // 'global' or 'weekly'

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (currentUser) {
      fetchRankings();
    }
  }, [currentUser]);

  const fetchRankings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const userId = currentUser.id || currentUser._id;
      const [weeklyRes, globalRes, rankRes] = await Promise.all([
        axios.get(`${API_URL}/leaderboard/weekly`),
        axios.get(`${API_URL}/leaderboard/global`),
        axios.get(`${API_URL}/leaderboard/rank/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (weeklyRes.data.success) setWeeklyRanking(weeklyRes.data.data || []);
      if (globalRes.data.success) setGlobalRanking(globalRes.data.data || []);
      if (rankRes.data.success) setUserRank(rankRes.data.data || { globalRank: 0, weeklyRank: 0 });
    } catch (error) {
      console.error('Error fetching rankings:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentRanking = activeTab === 'global' ? globalRanking : weeklyRanking;
  const currentUserRank = activeTab === 'global' ? userRank.globalRank : userRank.weeklyRank;

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'linear-gradient(135deg, #FFD700, #FFA500)';
    if (rank === 2) return 'linear-gradient(135deg, #C0C0C0, #808080)';
    if (rank === 3) return 'linear-gradient(135deg, #CD7F32, #8B4513)';
    return 'rgba(102, 126, 234, 0.1)';
  };

  return (
    <div className="fullscreen-page leaderboard-page">
      <div className="fullscreen-container-leaderboard">
        <button 
          className="back-button"
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </button>

        <div className="page-header-leaderboard">
          <h1 className="page-title-leaderboard">🏆 Leaderboard</h1>
          <p className="page-subtitle-leaderboard">Compete and climb the ranks!</p>
        </div>

        <div className="user-rank-banner">
          <div className="rank-banner-content">
            <div className="rank-banner-label">Your Rank</div>
            <div className="rank-banner-value">
              #{currentUserRank || 'N/A'}
            </div>
            <div className="rank-banner-type">
              {activeTab === 'global' ? 'Global' : 'Weekly'}
            </div>
          </div>
        </div>

        <div className="tabs-container">
          <button
            className={`tab-button ${activeTab === 'global' ? 'active' : ''}`}
            onClick={() => setActiveTab('global')}
          >
            🌍 Global Ranking
          </button>
          <button
            className={`tab-button ${activeTab === 'weekly' ? 'active' : ''}`}
            onClick={() => setActiveTab('weekly')}
          >
            📅 Weekly Ranking
          </button>
        </div>

        <div className="leaderboard-content">
          {loading ? (
            <div className="loading-container-leaderboard">
              <div className="spinner-leaderboard"></div>
              <p>Loading rankings...</p>
            </div>
          ) : currentRanking.length > 0 ? (
            <div className="leaderboard-list">
              {currentRanking.slice(0, 50).map((user, index) => {
                const rank = index + 1;
                const isCurrentUser = (user._id || user.id) === (currentUser?._id || currentUser?.id);
                
                return (
                  <div
                    key={user._id || index}
                    className={`leaderboard-item-fullscreen ${isCurrentUser ? 'current-user' : ''} ${rank <= 3 ? 'top-three' : ''}`}
                    style={{
                      background: rank <= 3 ? getRankColor(rank) : undefined
                    }}
                  >
                    <div className="rank-display">
                      <span className="rank-icon">{getRankIcon(rank)}</span>
                      <span className="rank-number-fullscreen">#{rank}</span>
                    </div>
                    <div className="user-info-fullscreen">
                      <div className="user-avatar-fullscreen">
                        {user.username?.charAt(0)?.toUpperCase() || '👤'}
                      </div>
                      <div className="user-details-fullscreen">
                        <div className="username-fullscreen">{user.username || `User ${rank}`}</div>
                        {isCurrentUser && (
                          <div className="you-badge">You</div>
                        )}
                      </div>
                    </div>
                    <div className="score-display-fullscreen">
                      <div className="score-label-fullscreen">{activeTab === 'global' ? 'Total XP' : 'Weekly XP'}</div>
                      <div className="score-value-fullscreen">
                        {activeTab === 'global' ? (user.xp || 0) : (user.weeklyXp || 0)} XP
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-data-leaderboard">
              <p>No rankings available yet</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .leaderboard-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem;
          display: flex;
          align-items: flex-start;
          justify-content: center;
        }

        .fullscreen-container-leaderboard {
          max-width: 1000px;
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

        .page-header-leaderboard {
          text-align: center;
          margin-bottom: 2rem;
        }

        .page-title-leaderboard {
          font-size: clamp(2.5rem, 6vw, 4rem);
          font-weight: 900;
          background: linear-gradient(90deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }

        .page-subtitle-leaderboard {
          font-size: 1.25rem;
          color: #64748b;
          font-weight: 500;
        }

        .user-rank-banner {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.15), rgba(118, 75, 162, 0.15));
          border: 3px solid rgba(102, 126, 234, 0.3);
          border-radius: 16px;
          padding: 2rem;
          margin-bottom: 2rem;
          text-align: center;
        }

        .rank-banner-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
        }

        .rank-banner-label {
          font-size: 1rem;
          color: #64748b;
          font-weight: 600;
        }

        .rank-banner-value {
          font-size: 3rem;
          font-weight: 900;
          background: linear-gradient(90deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .rank-banner-type {
          font-size: 0.9rem;
          color: #667eea;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1rem;
        }

        .tabs-container {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          border-bottom: 2px solid rgba(102, 126, 234, 0.1);
        }

        .tab-button {
          flex: 1;
          padding: 1rem 2rem;
          background: transparent;
          border: none;
          border-bottom: 3px solid transparent;
          font-size: 1.1rem;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .tab-button:hover {
          color: #667eea;
          background: rgba(102, 126, 234, 0.05);
        }

        .tab-button.active {
          color: #667eea;
          border-bottom-color: #667eea;
          background: rgba(102, 126, 234, 0.05);
        }

        .leaderboard-content {
          min-height: 400px;
        }

        .loading-container-leaderboard {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding: 4rem;
          color: #64748b;
        }

        .spinner-leaderboard {
          width: 50px;
          height: 50px;
          border: 5px solid rgba(102, 126, 234, 0.2);
          border-top-color: #667eea;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .leaderboard-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .leaderboard-item-fullscreen {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          padding: 1.5rem;
          background: rgba(255, 255, 255, 0.8);
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 16px;
          transition: all 0.3s ease;
          animation: slideInLeft 0.5s ease-out;
          animation-fill-mode: both;
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .leaderboard-item-fullscreen:nth-child(1) { animation-delay: 0.1s; }
        .leaderboard-item-fullscreen:nth-child(2) { animation-delay: 0.2s; }
        .leaderboard-item-fullscreen:nth-child(3) { animation-delay: 0.3s; }
        .leaderboard-item-fullscreen:nth-child(4) { animation-delay: 0.4s; }
        .leaderboard-item-fullscreen:nth-child(5) { animation-delay: 0.5s; }

        .leaderboard-item-fullscreen:hover {
          transform: translateX(8px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
          border-color: #667eea;
        }

        .leaderboard-item-fullscreen.current-user {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2));
          border-color: #667eea;
          border-width: 3px;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .leaderboard-item-fullscreen.top-three {
          border-width: 3px;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
        }

        .rank-display {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          min-width: 80px;
        }

        .rank-icon {
          font-size: 2rem;
        }

        .rank-number-fullscreen {
          font-size: 1.1rem;
          font-weight: 700;
          color: #667eea;
        }

        .user-info-fullscreen {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex: 1;
        }

        .user-avatar-fullscreen {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea, #764ba2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
          color: white;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .user-details-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .username-fullscreen {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
        }

        .you-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05rem;
        }

        .score-display-fullscreen {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.25rem;
        }

        .score-label-fullscreen {
          font-size: 0.85rem;
          color: #64748b;
          font-weight: 500;
        }

        .score-value-fullscreen {
          font-size: 1.5rem;
          font-weight: 900;
          background: linear-gradient(90deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .no-data-leaderboard {
          text-align: center;
          padding: 4rem;
          color: #64748b;
          font-size: 1.25rem;
        }

        @media (max-width: 768px) {
          .fullscreen-container-leaderboard {
            padding: 2rem 1.5rem;
          }

          .leaderboard-item-fullscreen {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }

          .user-info-fullscreen {
            flex-direction: column;
            text-align: center;
          }

          .score-display-fullscreen {
            align-items: center;
          }

          .rank-display {
            flex-direction: row;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Leaderboard;
