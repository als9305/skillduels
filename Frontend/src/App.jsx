import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import useAuth from './auth/useAuth';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import QuizBattle from './pages/QuizBattle';
import QuizCongratulations from './pages/QuizCongratulations';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import CreateMatch from './pages/CreateMatch';
import JoinMatch from './pages/JoinMatch';
import Leaderboard from './pages/Leaderboard';
import ProfileModal from './components/ProfileModal';
import './styles/index.css';
import './styles/global.css';




function AppContent() {
  const { isAuthenticated } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);

  const handleScrollToAbout = () => {
    if (window.scrollToAbout) {
      window.scrollToAbout();
    }
  };

  return (
    <>
      <Navbar
        onShowProfileModal={() => setShowProfileModal(true)}
        onScrollToAbout={handleScrollToAbout}
      />

      <Routes>
        <Route 
          path="/" 
          element={<LandingPage />}
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route 
          path="/dashboard" 
          element={
            isAuthenticated ? (
              <Dashboard />
            ) : (
              <LoginPage />
            )
          } 
        />
        <Route 
          path="/create-match" 
          element={
            isAuthenticated ? (
              <CreateMatch />
            ) : (
              <LoginPage />
            )
          } 
        />
        <Route 
          path="/join-match" 
          element={
            isAuthenticated ? (
              <JoinMatch />
            ) : (
              <LoginPage />
            )
          } 
        />
        <Route 
          path="/leaderboard" 
          element={
            isAuthenticated ? (
              <Leaderboard />
            ) : (
              <LoginPage />
            )
          } 
        />
        <Route path="/quiz-battle/:matchId" element={<QuizBattle />} />
        <Route path="/quiz-congratulations" element={<QuizCongratulations />} />
        <Route 
          path="/admin" 
          element={
            isAuthenticated ? (
              <AdminDashboard />
            ) : (
              <LoginPage />
            )
          } 
        />
      </Routes>

      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
    </>
  );
}


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}


export default App;
