import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Get auth token from localStorage
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const matchService = {
  // Create a new match
  createMatch: async (categoryId) => {
    try {
      console.log('🌐 Calling API: POST /api/match/create');
      console.log('📦 Payload:', { categoryId });
      
      const response = await axios.post(
        `${API_URL}/match/create`,
        { categoryId },
        { headers: getAuthHeader() }
      );
      
      console.log('✅ API Response:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ API Error:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to create match'
      };
    }
  },

  // Get match questions ← NEW
  getMatchQuestions: async (matchId) => {
    try {
      console.log('🌐 Calling API: GET /api/match/:matchId/questions');
      
      const response = await axios.get(
        `${API_URL}/match/${matchId}/questions`,
        { headers: getAuthHeader() }
      );
      
      console.log('✅ Questions loaded:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Error fetching questions:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to load questions'
      };
    }
  },

  // Join an existing match
  joinMatch: async (matchCode) => {
    try {
      console.log('🌐 Calling API: POST /api/match/join');
      console.log('📦 Code:', matchCode);
      
      const response = await axios.post(
        `${API_URL}/match/join`,
        { code: matchCode.trim().toUpperCase() },
        { headers: getAuthHeader() }
      );
      
      console.log('✅ API Response:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ API Error:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to join match'
      };
    }
  },

  // Get match status
  getMatchStatus: async (matchId) => {
    try {
      const response = await axios.get(
        `${API_URL}/match/${matchId}/status`,
        { headers: getAuthHeader() }
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to get match status'
      };
    }
  },

  // Submit answer
  submitAnswer: async (matchId, questionId, answerId) => {
    try {
      const response = await axios.post(
        `${API_URL}/match/${matchId}/answer`,
        { questionId, answerId },
        { headers: getAuthHeader() }
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to submit answer'
      };
    }
  },

  // End match
  endMatch: async (matchId) => {
    try {
      const response = await axios.post(
        `${API_URL}/match/${matchId}/end`,
        {},
        { headers: getAuthHeader() }
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to end match'
      };
    }
  }
};

export default matchService;
