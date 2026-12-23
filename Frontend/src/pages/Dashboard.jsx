import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../auth/useAuth';
import StatCard from '../components/StatCard';
import ActionCard from '../components/ActionCard';
import axios from 'axios';

// Import badge images from assets
import NoviceBadge from '../assets/Novice.png';
import BronzeBadge from '../assets/Bronze.png';
import SilverBadge from '../assets/Silver.png';
import GoldBadge from '../assets/Gold.png';
import PlatinumBadge from '../assets/Platinum.png';
import DiamondBadge from '../assets/Diamond.png';
import MasterBadge from '../assets/Master.png';
import GrandmasterBadge from '../assets/Grandmaster.png';

const Dashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [weeklyRanking, setWeeklyRanking] = useState([]);
  const [globalRanking, setGlobalRanking] = useState([]);
  const [userRank, setUserRank] = useState({ globalRank: 0, weeklyRank: 0 });
  const [loading, setLoading] = useState(true);
const dashboardStyle = {
  background: 'linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)',
  minHeight: '100vh',
  padding: '24px',
  color: '#fff',
  fontFamily: 'Inter, sans-serif',
};

const headerStyle = {
  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
  borderRadius: '16px',
  padding: '32px',
  marginBottom: '32px',
  borderLeft: '4px solid #3b82f6',
  backdropFilter: 'blur(5px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
};

const statGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: '20px',
  marginTop: '24px',
};

const statCardStyle = {
  background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.6) 0%, rgba(15, 23, 42, 0.4) 100%)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '16px',
  padding: '24px',
  transition: 'all 0.3s ease',
  transform: 'translateY(0)',
};

const actionGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '24px',
  marginTop: '24px',
};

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

  if (!currentUser) {
    return <div className="loading-spinner">Loading...</div>;
  }

  const level = Math.floor((currentUser.xp || 0) / 500) + 1;
  const progressPercentage = ((currentUser.xp || 0) % 500) / 5;
  
  // Badge mapping: badge name -> image import
  const badgeImages = useMemo(() => ({
    'Novice': NoviceBadge,
    'Bronze': BronzeBadge,
    'Silver': SilverBadge,
    'Gold': GoldBadge,
    'Platinum': PlatinumBadge,
    'Diamond': DiamondBadge,
    'Master': MasterBadge,
    'Grandmaster': GrandmasterBadge,
  }), []);

  // Calculate badge name and image based on XP
  const badgeInfo = useMemo(() => {
    const xp = currentUser?.xp || 0;
    let badgeName = 'Novice';
    
    if (xp >= 20000) badgeName = 'Grandmaster';
    else if (xp >= 10000) badgeName = 'Master';
    else if (xp >= 5000) badgeName = 'Diamond';
    else if (xp >= 2500) badgeName = 'Platinum';
    else if (xp >= 1000) badgeName = 'Gold';
    else if (xp >= 500) badgeName = 'Silver';
    else if (xp >= 100) badgeName = 'Bronze';
    
    return {
      name: badgeName,
      displayName: `${badgeName} Batch`,
      image: badgeImages[badgeName] || NoviceBadge,
    };
  }, [currentUser?.xp, badgeImages]);

  // Calculate batch display name (with "Batch" suffix for display)
  const getBatch = () => {
    return badgeInfo.displayName;
  };

  return (
    <div className="dashboard-layout">
      {/* Side Navbar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-title-animated">Menu</h2>
        </div>
        <nav className="sidebar-nav">
          <button
            className={`sidebar-item ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            <span>Dashboard</span>
          </button>
          {!currentUser?.isAdmin && (
            <>
              <button
                className={`sidebar-item ${activeView === 'create-quiz' ? 'active' : ''}`}
                onClick={() => {
                  navigate('/create-match');
                }}
              >
                <span>Create Quiz</span>
              </button>
              <button
                className={`sidebar-item ${activeView === 'join-quiz' ? 'active' : ''}`}
                onClick={() => {
                  navigate('/join-match');
                }}
              >
                <span>Join Quiz</span>
              </button>
              <button
                className={`sidebar-item ${activeView === 'leaderboard' ? 'active' : ''}`}
                onClick={() => {
                  navigate('/leaderboard');
                }}
              >
                <span>Leaderboard</span>
              </button>
            </>
          )}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {activeView === 'dashboard' ? (
          <div className="dashboard">
            <div className="welcome-section">
              <h1 className="welcome-header">
                Welcome back, <span>{currentUser.username}</span>!
              </h1>
              <p className="welcome-subtitle">Ready to test your skills and climb the leaderboards?</p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
              <StatCard
                label="Total XP"
                value={currentUser.xp || 0}
                unit="points"
                progress={progressPercentage}
                color="blue"
              />
              <StatCard
                label="Current Rank"
                value={currentUser.rank || 'Novice'}
                color="purple"
              />
              <StatCard
                label="Weekly XP"
                value={currentUser.weeklyXp || 0}
                unit="this week"
                progress={50}
                color="green"
              />
              <StatCard
                label="Level"
                value={level}
                color="orange"
              />
            </div>

            {/* Rankings Section */}
            <div className="rankings-section">
              <div className="ranking-card">
                <h3 className="ranking-title">🏆 Global Ranking</h3>
                <div className="user-rank-badge">
                  <span className="rank-label">Your Rank</span>
                  <span className="rank-value">#{userRank.globalRank || 'N/A'}</span>
                </div>
                <div className="ranking-list">
                  {loading ? (
                    <div className="loading-text">Loading...</div>
                  ) : globalRanking.length > 0 ? (
                    globalRanking.slice(0, 10).map((user, index) => (
                      <div key={user._id || index} className="ranking-item">
                        <span className="rank-number">#{index + 1}</span>
                        <span className="rank-username">{user.username}</span>
                        <span className="rank-xp">{user.xp} XP</span>
                      </div>
                    ))
                  ) : (
                    <div className="no-data">No rankings available</div>
                  )}
                </div>
              </div>

              <div className="ranking-card">
                <h3 className="ranking-title">📅 Weekly Ranking</h3>
                <div className="user-rank-badge">
                  <span className="rank-label">Your Rank</span>
                  <span className="rank-value">#{userRank.weeklyRank || 'N/A'}</span>
                </div>
                <div className="ranking-list">
                  {loading ? (
                    <div className="loading-text">Loading...</div>
                  ) : weeklyRanking.length > 0 ? (
                    weeklyRanking.slice(0, 10).map((user, index) => (
                      <div key={user._id || index} className="ranking-item">
                        <span className="rank-number">#{index + 1}</span>
                        <span className="rank-username">{user.username}</span>
                        <span className="rank-xp">{user.weeklyXp} XP</span>
                      </div>
                    ))
                  ) : (
                    <div className="no-data">No rankings available</div>
                  )}
                </div>
              </div>
            </div>

            {/* Batch Card - New Enhanced Version */}
            <div className="batch-card-enhanced">
              <div className="batch-card-header-enhanced">
                <h3 className="batch-title-enhanced">Your Achievement Batch</h3>
                <div className="batch-xp-indicator">Current XP: {currentUser.xp || 0}</div>
              </div>
              <div className="batch-image-container-enhanced">
                <div className="batch-image-wrapper">
                  <img 
                    src={badgeInfo.image} 
                    alt={badgeInfo.displayName}
                    className="batch-image-enhanced"
                    onError={(e) => {
                      console.error('Badge image failed to load:', badgeInfo.image);
                      e.target.style.display = 'none';
                      if (e.target.nextSibling) {
                        e.target.nextSibling.style.display = 'flex';
                      }
                    }}
                  />
                  <div className="batch-fallback-enhanced" style={{ display: 'none' }}>
                    <div className="batch-badge-enhanced">{badgeInfo.displayName}</div>
                  </div>
                </div>
                <div className="batch-glow-effect"></div>
              </div>
              <div className="batch-info-enhanced">
                <div className="batch-name-enhanced">{getBatch()}</div>
                <div className="batch-progress-enhanced">
                  <div className="batch-progress-bar">
                    <div 
                      className="batch-progress-fill" 
                      style={{ width: `${Math.min(100, ((currentUser.xp || 0) % 2500) / 25)}%` }}
                    ></div>
                  </div>
                  <p className="batch-description-enhanced">
                    Keep earning XP to unlock the next batch!
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions - Only for regular users */}
            {!currentUser?.isAdmin && (
              <div className="action-section">
                <ActionCard
                  icon="🎯"
                  title="Create a Quiz Match"
                  description="Start a new quiz and challenge players in real-time multiplayer battles"
                  buttonText="Create Match"
                  onClick={() => navigate('/create-match')}
                />
                <ActionCard
                  icon="🔗"
                  title="Join Existing Match"
                  description="Join an ongoing match and compete with other players right now"
                  buttonText="Join Match"
                  onClick={() => navigate('/join-match')}
                />
                <ActionCard
                  icon="🏆"
                  title="View Leaderboard"
                  description="See top players and compete for the highest ranks"
                  buttonText="View Leaderboard"
                  onClick={() => navigate('/leaderboard')}
                />
              </div>
            )}
          </div>
        ) : null}
      </main>

      <style>{`
        /* ===== DASHBOARD LAYOUT ===== */
        .dashboard-layout {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 2rem;
          min-height: calc(100vh - 60px);
          padding: 2rem;
          background: linear-gradient(135deg, #f8f9fa 0%, #f0f4f8 50%, #e8f2f7 100%);
          position: relative;
        }

        /* ===== SIDEBAR ===== */
        .sidebar {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9));
          backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 1.5rem;
          border: 2px solid rgba(59, 130, 246, 0.1);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.1);
          height: fit-content;
          position: sticky;
          top: 80px;
        }

        .sidebar-header {
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid rgba(59, 130, 246, 0.1);
        }

        .sidebar-title-animated {
          font-size: 1.5rem;
          font-weight: 900;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .sidebar-item {
          padding: 0.875rem 1.25rem;
          background: transparent;
          border: 2px solid transparent;
          border-radius: 12px;
          color: #475569;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          text-align: left;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .sidebar-item:hover {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
          transform: translateX(4px);
        }

        .sidebar-item.active {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(139, 92, 246, 0.1));
          border-color: rgba(59, 130, 246, 0.3);
          color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }

        /* ===== MAIN CONTENT ===== */
        .dashboard-main {
          background: transparent;
          border-radius: 16px;
        }

        .dashboard {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        /* ===== WELCOME SECTION ===== */
        .welcome-section {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9));
          backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 2.5rem;
          border: 2px solid rgba(59, 130, 246, 0.1);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.1);
          animation: fadeInUp 0.6s ease-out;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .welcome-header {
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 900;
          color: #1e293b;
          margin-bottom: 1rem;
          line-height: 1.2;
        }

        .welcome-header span {
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .welcome-subtitle {
          color: #64748b;
          font-size: 1.2rem;
          font-weight: 500;
          margin: 0;
        }

        /* ===== STATS GRID ===== */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        /* ===== RANKINGS SECTION ===== */
        .rankings-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 2rem;
        }

        .ranking-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9));
          backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 2rem;
          border: 2px solid rgba(59, 130, 246, 0.1);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.1);
          transition: all 0.3s ease;
          animation: scaleIn 0.6s ease-out;
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }

        .ranking-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 35px rgba(59, 130, 246, 0.15);
        }

        .ranking-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .user-rank-badge {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(139, 92, 246, 0.1));
          border: 2px solid rgba(59, 130, 246, 0.2);
          border-radius: 12px;
          padding: 1rem 1.5rem;
          margin-bottom: 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .rank-label {
          font-size: 0.9rem;
          color: #64748b;
          font-weight: 600;
        }

        .rank-value {
          font-size: 1.5rem;
          font-weight: 900;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .ranking-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .ranking-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.875rem 1rem;
          background: rgba(59, 130, 246, 0.05);
          border-radius: 10px;
          border: 1px solid rgba(59, 130, 246, 0.1);
          transition: all 0.2s ease;
        }

        .ranking-item:hover {
          background: rgba(59, 130, 246, 0.1);
          transform: translateX(4px);
        }

        .rank-number {
          font-weight: 700;
          color: #3b82f6;
          min-width: 50px;
        }

        .rank-username {
          flex: 1;
          color: #1e293b;
          font-weight: 600;
        }

        .rank-xp {
          color: #64748b;
          font-weight: 600;
        }

        .loading-text, .no-data {
          text-align: center;
          color: #64748b;
          padding: 2rem;
          font-weight: 500;
        }

        /* ===== BATCH CARD ===== */
        .batch-card-enhanced {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9));
          backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 2.5rem;
          border: 2px solid rgba(59, 130, 246, 0.1);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.1);
          animation: scaleIn 0.6s ease-out 0.2s both;
        }

        .batch-card-header-enhanced {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 2px solid rgba(59, 130, 246, 0.1);
        }

        .batch-title-enhanced {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
        }

        .batch-xp-indicator {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(139, 92, 246, 0.1));
          border: 2px solid rgba(59, 130, 246, 0.2);
          border-radius: 12px;
          padding: 0.75rem 1.25rem;
          font-weight: 700;
          color: #3b82f6;
          font-size: 0.9rem;
        }

        .batch-image-container-enhanced {
          display: flex;
          justify-content: center;
          margin: 2rem 0;
          position: relative;
        }

        .batch-image-wrapper {
          position: relative;
          z-index: 1;
        }

        .batch-image-enhanced {
          width: 200px;
          height: 200px;
          object-fit: contain;
          filter: drop-shadow(0 10px 30px rgba(59, 130, 246, 0.3));
        }

        .batch-glow-effect {
          position: absolute;
          inset: -20px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.2), transparent);
          border-radius: 50%;
          animation: pulse 3s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }

        .batch-info-enhanced {
          text-align: center;
        }

        .batch-name-enhanced {
          font-size: 1.75rem;
          font-weight: 900;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 1rem;
        }

        .batch-progress-enhanced {
          margin-top: 1.5rem;
        }

        .batch-progress-bar {
          width: 100%;
          height: 12px;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 1rem;
        }

        .batch-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          border-radius: 12px;
          transition: width 0.5s ease;
        }

        .batch-description-enhanced {
          color: #64748b;
          font-size: 0.95rem;
          margin: 0;
        }

        /* ===== ACTION SECTION ===== */
        .action-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        /* ===== CREATE/JOIN QUIZ VIEWS ===== */
        .create-quiz-view, .join-quiz-view {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9));
          backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 3rem;
          border: 2px solid rgba(59, 130, 246, 0.1);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.1);
        }

        .create-quiz-view h2, .join-quiz-view h2 {
          font-size: 2rem;
          font-weight: 900;
          color: #1e293b;
          margin-bottom: 1rem;
        }

        .create-quiz-view p, .join-quiz-view p {
          color: #64748b;
          font-size: 1.1rem;
          margin-bottom: 2rem;
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 1024px) {
          .dashboard-layout {
            grid-template-columns: 1fr;
          }

          .sidebar {
            position: relative;
            top: 0;
          }

          .rankings-section {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .dashboard-layout {
            padding: 1rem;
            gap: 1.5rem;
          }

          .welcome-section, .ranking-card, .batch-card-enhanced {
            padding: 1.5rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .action-section {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
