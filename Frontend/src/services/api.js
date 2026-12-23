import axios from 'axios';

// Get API URL from environment variable
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

console.log('🌐 API Client initialized with base URL:', API_URL);

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ============================================================
// INTERCEPTORS - Automatic token injection
// ============================================================

// Request interceptor - Add token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`🌐 ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and token expiry
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response ${response.status}: ${JSON.stringify(response.data).substring(0, 100)}...`);
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      console.warn('[API] Token expired, redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    console.error('[API Error]', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ============================================================
// AUTH SERVICE
// ============================================================

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  register: async (username, email, password) => {
    const response = await api.post('/auth/register', { 
      username, 
      email, 
      password 
    });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

// ============================================================
// CATEGORY SERVICE - FIXED TO UNWRAP RESPONSE
// ============================================================

export const categoryService = {
  getCategories: async () => {
    const response = await api.get('/categories');
    
    // Your API returns: { success: true, count: 6, data: [...] }
    // Unwrap it to return just the array
    if (response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;  // ← Return unwrapped array
    }
    
    // Fallback for different response formats
    return response.data;
  },

  getCategoryById: async (categoryId) => {
    const response = await api.get(`/categories/${categoryId}`);
    return response.data.data || response.data;
  },

  createCategory: async (categoryData) => {
    const response = await api.post('/categories', categoryData);
    return response.data.data || response.data;
  }
};

// ============================================================
// QUESTION SERVICE
// ============================================================

export const questionService = {
  getQuestions: async (filters = {}) => {
    const response = await api.get('/questions', { params: filters });
    return response.data.data || response.data;
  },

  getQuestionsByCategory: async (categoryId) => {
    const response = await api.get(`/questions/category/${categoryId}`);
    return response.data.data || response.data;
  },

  getQuestionById: async (questionId) => {
    const response = await api.get(`/questions/${questionId}`);
    return response.data.data || response.data;
  },

  createQuestion: async (questionData) => {
    const response = await api.post('/questions', questionData);
    return response.data.data || response.data;
  }
};

// ============================================================
// MATCH SERVICE
// ============================================================

export const matchService = {
  createMatch: async (categoryId) => {
    const response = await api.post('/matches', { categoryId });
    return response.data.data || response.data;
  },

  joinMatch: async (matchCode) => {
    const response = await api.post('/matches/join', { code: matchCode });
    return response.data.data || response.data;
  },

  getMatch: async (matchId) => {
    const response = await api.get(`/matches/${matchId}`);
    return response.data.data || response.data;
  },

  getMatchStatus: async (matchId) => {
    const response = await api.get(`/matches/${matchId}/status`);
    return response.data.data || response.data;
  },

  getMatchQuestions: async (matchId) => {
    const response = await api.get(`/matches/${matchId}/questions`);
    return response.data.data || response.data;
  },

  submitAnswer: async (matchId, questionId, answerId) => {
    const response = await api.post(`/matches/${matchId}/answer`, {
      questionId,
      answerId,
      timestamp: new Date().toISOString()
    });
    return response.data.data || response.data;
  },

  nextQuestion: async (matchId) => {
    const response = await api.post(`/matches/${matchId}/next-question`);
    return response.data.data || response.data;
  },

  endMatch: async (matchId) => {
    const response = await api.post(`/matches/${matchId}/end`);
    return response.data.data || response.data;
  },

  forfeitMatch: async (matchId) => {
    const response = await api.post(`/matches/${matchId}/forfeit`);
    return response.data.data || response.data;
  },

  getMatchHistory: async (page = 1, limit = 10) => {
    const response = await api.get('/matches/history', {
      params: { page, limit }
    });
    return response.data.data || response.data;
  },

  getMatchResults: async (matchId) => {
    const response = await api.get(`/matches/${matchId}/results`);
    return response.data.data || response.data;
  }
};

// ============================================================
// LEADERBOARD SERVICE
// ============================================================

export const leaderboardService = {
  getGlobal: async (limit = 10) => {
    const response = await api.get('/leaderboard/global', {
      params: { limit }
    });
    return response.data.data || response.data;
  },

  getWeekly: async (limit = 10) => {
    const response = await api.get('/leaderboard/weekly', {
      params: { limit }
    });
    return response.data.data || response.data;
  },

  getCategory: async (categoryId, limit = 10) => {
    const response = await api.get(`/leaderboard/category/${categoryId}`, {
      params: { limit }
    });
    return response.data.data || response.data;
  },

  getUserStats: async (userId) => {
    const response = await api.get(`/leaderboard/user/${userId}`);
    return response.data.data || response.data;
  },

  getPersonalPosition: async () => {
    const response = await api.get('/leaderboard/me');
    return response.data.data || response.data;
  }
};

// ============================================================
// USER SERVICE
// ============================================================

export const userService = {
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data.data || response.data;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/auth/profile', userData);
    return response.data.data || response.data;
  },

  getStats: async () => {
    const response = await api.get('/auth/stats');
    return response.data.data || response.data;
  },

  changePassword: async (oldPassword, newPassword) => {
    const response = await api.post('/auth/change-password', {
      oldPassword,
      newPassword
    });
    return response.data.data || response.data;
  }
};

// ============================================================
// ERROR HANDLING UTILITY
// ============================================================

export const handleApiError = (error) => {
  if (error.response) {
    return {
      message: error.response.data?.message || 'An error occurred',
      status: error.response.status,
      data: error.response.data
    };
  } else if (error.request) {
    return {
      message: 'No response from server. Check your connection.',
      status: 0,
      data: null
    };
  } else {
    return {
      message: error.message || 'An unexpected error occurred',
      status: -1,
      data: null
    };
  }
};

// ============================================================
// EXPORT DEFAULT INSTANCE
// ============================================================

export default api;
