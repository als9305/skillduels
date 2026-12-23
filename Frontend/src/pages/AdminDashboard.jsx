import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../auth/useAuth';
import axios from 'axios';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';

const AdminDashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard', 'categories', 'questions', 'users', 'leaderboards'
  
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [jsonFile, setJsonFile] = useState(null);
  const [showJsonFormat, setShowJsonFormat] = useState(false);
  
  const [weeklyLeaderboard, setWeeklyLeaderboard] = useState([]);
  const [globalLeaderboard, setGlobalLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCategories: 0,
    totalQuestions: 0,
    totalMatches: 0
  });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (currentUser && !currentUser.isAdmin) {
      navigate('/dashboard');
    } else if (currentUser && currentUser.isAdmin) {
      fetchDashboardData();
    }
  }, [currentUser, navigate, activeView]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch based on active view
      if (activeView === 'categories' || activeView === 'dashboard') {
        await fetchCategories();
      }
      if (activeView === 'questions' || activeView === 'dashboard') {
        await fetchQuestions();
      }
      if (activeView === 'users' || activeView === 'dashboard') {
        await fetchUsers();
      }
      if (activeView === 'leaderboards' || activeView === 'dashboard') {
        await fetchLeaderboards();
      }
      if (activeView === 'dashboard') {
        await fetchStats();
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [categoriesRes, questionsRes, usersRes] = await Promise.all([
        axios.get(`${API_URL}/categories`, { headers }),
        axios.get(`${API_URL}/questions/all`, { headers }),
        axios.get(`${API_URL}/auth/users`, { headers }).catch(() => ({ data: { success: false } }))
      ]);

      setStats({
        totalCategories: categoriesRes.data.count || 0,
        totalQuestions: questionsRes.data.count || 0,
        totalUsers: usersRes.data?.count || 0,
        totalMatches: 0 // Would need a matches endpoint
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      if (response.data.success) {
        setCategories(response.data.data || []);
      }
    } catch (error) {
      setError('Failed to fetch categories');
    }
  };

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/questions/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setQuestions(response.data.data || []);
      }
    } catch (error) {
      setError('Failed to fetch questions');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      // Try to fetch users - if endpoint doesn't exist, we'll handle it
      const response = await axios.get(`${API_URL}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {
        // If endpoint doesn't exist, return empty array
        return { data: { success: true, data: [] } };
      });
      if (response.data.success) {
        setUsers(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboards = async () => {
    setLeaderboardLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      const [weeklyRes, globalRes] = await Promise.all([
        axios.get(`${API_URL}/leaderboard/weekly`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/leaderboard/global`, {
          headers: { Authorization: `Bearer ${token}` },
        })
      ]);

      if (weeklyRes.data.success) {
        setWeeklyLeaderboard(weeklyRes.data.data || []);
      }
      if (globalRes.data.success) {
        setGlobalLeaderboard(globalRes.data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboards:', error);
      setError('Failed to load leaderboards');
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    
    if (!categoryName.trim()) {
      setError('Please enter a category name');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      if (jsonFile) {
        const fileContent = await jsonFile.text();
        let questionsData;
        try {
          questionsData = JSON.parse(fileContent);
        } catch (parseError) {
          setError('Invalid JSON file format. Please check the file structure.');
          setLoading(false);
          return;
        }

        const categoryResponse = await axios.post(
          `${API_URL}/categories`,
          {
            name: categoryName.trim(),
            description: categoryDescription.trim() || `Quiz questions for ${categoryName}`,
            order: categories.length,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (categoryResponse.data.success) {
          const categoryId = categoryResponse.data.data._id;
          
          if (!Array.isArray(questionsData)) {
            setError('JSON file must contain an array of questions');
            setLoading(false);
            return;
          }

          const formattedQuestions = questionsData.map((q, idx) => {
            const questionText = q.text || q.question || q.questionText || '';
            let options = q.options || [];
            if (options.length > 0 && typeof options[0] === 'string') {
              options = options.map((opt, i) => ({
                id: i + 1,
                text: opt
              }));
            }
            
            let correctOptionId = q.correctOptionId;
            if (correctOptionId === undefined || correctOptionId === null) {
              if (q.correctAnswerIndex !== undefined && q.correctAnswerIndex !== null) {
                correctOptionId = q.correctAnswerIndex + 1;
              } else {
                correctOptionId = 1;
              }
            }
            
            return {
              text: questionText,
              category: categoryId,
              options: options,
              correctOptionId: correctOptionId,
              difficulty: q.difficulty || 'medium',
              createdBy: currentUser.id || currentUser._id,
              isApproved: true,
              isActive: true,
            };
          });

          let successCount = 0;
          let errorCount = 0;
          const errors = [];
          
          for (let i = 0; i < formattedQuestions.length; i++) {
            const question = formattedQuestions[i];
            try {
              if (!question.text || question.text.trim() === '') {
                throw new Error(`Question ${i + 1}: Question text is empty`);
              }
              if (!question.options || question.options.length === 0) {
                throw new Error(`Question ${i + 1}: No options provided`);
              }
              
              const response = await axios.post(
                `${API_URL}/questions`,
                question,
                {
                  headers: { Authorization: `Bearer ${token}` },
                }
              );
              
              if (response.data.success) {
                successCount++;
              } else {
                errorCount++;
                errors.push(`Question ${i + 1}: ${response.data.message || 'Unknown error'}`);
              }
            } catch (error) {
              errorCount++;
              const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
              errors.push(`Question ${i + 1}: ${errorMsg}`);
            }
          }

          if (errorCount > 0) {
            setError(`Category created, but ${errorCount} question(s) failed: ${errors.slice(0, 3).join('; ')}${errors.length > 3 ? '...' : ''}`);
          } else {
            setSuccess(`Category "${categoryName}" and ${successCount} questions added successfully!`);
          }
          
          setCategoryName('');
          setCategoryDescription('');
          setJsonFile(null);
        }
      } else {
        const response = await axios.post(
          `${API_URL}/categories`,
          {
            name: categoryName.trim(),
            description: categoryDescription.trim() || `Quiz questions for ${categoryName}`,
            order: categories.length,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.success) {
          setSuccess(`Category "${categoryName}" added successfully!`);
          setCategoryName('');
          setCategoryDescription('');
        }
      }
      
      fetchCategories();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to add category');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        setError('Please upload a JSON file');
        return;
      }
      setJsonFile(file);
      setError('');
    }
  };

  const handleEditCategory = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/categories/${editingCategory._id}`,
        {
          name: editingCategory.name,
          description: editingCategory.description || '',
          order: editingCategory.order || 0,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setSuccess('Category updated!');
        setEditingCategory(null);
        setSelectedCategory(null);
        fetchCategories();
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category? This will also delete all questions in this category.')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${API_URL}/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setSuccess('Category deleted!');
        fetchCategories();
        if (selectedCategory?._id === id) {
          setSelectedCategory(null);
        }
        if (editingCategory?._id === id) {
          setEditingCategory(null);
        }
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete category');
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${API_URL}/questions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setSuccess('Question deleted!');
        fetchQuestions();
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete question');
    }
  };

  const handleToggleQuestionStatus = async (id, isActive) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/questions/${id}`,
        { isActive: !isActive },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setSuccess(`Question ${!isActive ? 'activated' : 'deactivated'}!`);
        fetchQuestions();
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update question');
    }
  };

  if (!currentUser || !currentUser.isAdmin) {
    return (
      <div className="admin-unauthorized">
        <h1>Unauthorized</h1>
        <p>You need admin privileges to access this page.</p>
        <button onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="fullscreen-page admin-dashboard-page">
      <div className="admin-container">
        <button 
          className="back-button"
          onClick={() => navigate('/dashboard')}
        >
          ← Back to Dashboard
        </button>

        <div className="admin-header-section">
          <h1 className="admin-title">🔐 Admin Dashboard</h1>
          <p className="admin-subtitle">Manage your quiz platform</p>
          <div className="admin-user-info">
            <span>Logged in as: <strong>{currentUser.username}</strong></span>
            <button onClick={logout} className="logout-btn-admin">Logout</button>
          </div>
        </div>

        {activeView === 'dashboard' && (
          <div className="admin-stats-grid">
            <div className="stat-card-admin">
              <div className="stat-icon">📚</div>
              <div className="stat-value">{stats.totalCategories}</div>
              <div className="stat-label">Categories</div>
            </div>
            <div className="stat-card-admin">
              <div className="stat-icon">❓</div>
              <div className="stat-value">{stats.totalQuestions}</div>
              <div className="stat-label">Questions</div>
            </div>
            <div className="stat-card-admin">
              <div className="stat-icon">👥</div>
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Users</div>
            </div>
            <div className="stat-card-admin">
              <div className="stat-icon">🎮</div>
              <div className="stat-value">{stats.totalMatches}</div>
              <div className="stat-label">Matches</div>
            </div>
          </div>
        )}

        <div className="admin-tabs">
          <button
            className={`admin-tab ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            📊 Dashboard
          </button>
          <button
            className={`admin-tab ${activeView === 'categories' ? 'active' : ''}`}
            onClick={() => {
              setActiveView('categories');
              fetchCategories();
            }}
          >
            📁 Categories
          </button>
          <button
            className={`admin-tab ${activeView === 'questions' ? 'active' : ''}`}
            onClick={() => {
              setActiveView('questions');
              fetchQuestions();
            }}
          >
            ❓ Questions
          </button>
          <button
            className={`admin-tab ${activeView === 'users' ? 'active' : ''}`}
            onClick={() => {
              setActiveView('users');
              fetchUsers();
            }}
          >
            👥 Users
          </button>
          <button
            className={`admin-tab ${activeView === 'leaderboards' ? 'active' : ''}`}
            onClick={() => {
              setActiveView('leaderboards');
              fetchLeaderboards();
            }}
          >
            🏆 Leaderboards
          </button>
        </div>

        <ErrorMessage message={error} />
        <SuccessMessage message={success} />

        <div className="admin-content">
          {activeView === 'dashboard' && (
            <div className="dashboard-overview">
              <div className="quick-actions">
                <h2>Quick Actions</h2>
                <div className="action-buttons-grid">
                  <button
                    className="action-btn"
                    onClick={() => {
                      setActiveView('categories');
                      fetchCategories();
                    }}
                  >
                    <span className="action-icon">➕</span>
                    <span>Add Category</span>
                  </button>
                  <button
                    className="action-btn"
                    onClick={() => {
                      setActiveView('questions');
                      fetchQuestions();
                    }}
                  >
                    <span className="action-icon">❓</span>
                    <span>Manage Questions</span>
                  </button>
                  <button
                    className="action-btn"
                    onClick={() => {
                      setActiveView('users');
                      fetchUsers();
                    }}
                  >
                    <span className="action-icon">👥</span>
                    <span>View Users</span>
                  </button>
                  <button
                    className="action-btn"
                    onClick={() => {
                      setActiveView('leaderboards');
                      fetchLeaderboards();
                    }}
                  >
                    <span className="action-icon">🏆</span>
                    <span>View Leaderboards</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeView === 'categories' && (
            <div className="categories-section">
              {editingCategory ? (
                <div className="admin-form-card-fullscreen">
                  <button
                    className="back-button"
                    onClick={() => {
                      setEditingCategory(null);
                      setSelectedCategory(null);
                    }}
                  >
                    ← Back
                  </button>
                  <h2>Edit Category</h2>
                  <form onSubmit={handleEditCategory}>
                    <div className="form-group-fullscreen">
                      <label>Category Name</label>
                      <input
                        type="text"
                        value={editingCategory.name}
                        onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                        required
                        className="form-input-fullscreen"
                      />
                    </div>
                    <div className="form-group-fullscreen">
                      <label>Description</label>
                      <textarea
                        value={editingCategory.description || ''}
                        onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                        rows={3}
                        className="form-input-fullscreen"
                      />
                    </div>
                    <div className="form-actions-fullscreen">
                      <button type="submit" className="btn-primary-fullscreen" disabled={loading}>
                        {loading ? 'Updating...' : 'Update Category'}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary-fullscreen"
                        onClick={() => {
                          setEditingCategory(null);
                          setSelectedCategory(null);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <>
                  <div className="admin-form-card-fullscreen">
                    <h2>Add New Category</h2>
                    <form onSubmit={handleAddCategory}>
                      <div className="form-group-fullscreen">
                        <label>Category Name</label>
                        <input
                          type="text"
                          placeholder="e.g., JavaScript, Python, DSA"
                          value={categoryName}
                          onChange={(e) => setCategoryName(e.target.value)}
                          required
                          className="form-input-fullscreen"
                          disabled={loading}
                        />
                      </div>
                      <div className="form-group-fullscreen">
                        <label>Description (Optional)</label>
                        <textarea
                          placeholder="Category description"
                          value={categoryDescription}
                          onChange={(e) => setCategoryDescription(e.target.value)}
                          rows={2}
                          className="form-input-fullscreen"
                          disabled={loading}
                        />
                      </div>
                      <div className="form-group-fullscreen">
                        <label>Upload Questions JSON (Optional)</label>
                        <input
                          type="file"
                          accept=".json,application/json"
                          onChange={handleFileChange}
                          className="form-input-fullscreen"
                          disabled={loading}
                        />
                        <button
                          type="button"
                          className="btn-link-fullscreen"
                          onClick={() => setShowJsonFormat(!showJsonFormat)}
                        >
                          {showJsonFormat ? '▼ Hide' : '▶ Show'} JSON Format Example
                        </button>
                        {showJsonFormat && (
                          <div className="json-format-example-fullscreen">
                            <pre>{`[
  {
    "questionText": "What is 15% of 200?",
    "options": ["20", "25", "30", "35"],
    "correctAnswerIndex": 2,
    "difficulty": "easy"
  }
]`}</pre>
                          </div>
                        )}
                      </div>
                      <button type="submit" className="btn-primary-fullscreen" disabled={loading}>
                        {loading ? 'Adding...' : 'Add Category'}
                      </button>
                    </form>
                  </div>

                  <div className="categories-list-fullscreen">
                    <h2>All Categories ({categories.length})</h2>
                    <div className="categories-grid-fullscreen">
                      {categories.map((category) => (
                        <div key={category._id} className="category-card-fullscreen">
                          <div className="category-header-fullscreen">
                            <h3>{category.name}</h3>
                            <p>{category.description || 'No description'}</p>
                          </div>
                          <div className="category-actions-fullscreen">
                            <button
                              className="btn-edit-fullscreen"
                              onClick={() => {
                                setEditingCategory({ ...category });
                                setSelectedCategory(category);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn-delete-fullscreen"
                              onClick={() => handleDeleteCategory(category._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeView === 'questions' && (
            <div className="questions-section-fullscreen">
              <h2>All Questions ({questions.length})</h2>
              {loading ? (
                <div className="loading-container-fullscreen">
                  <div className="spinner-fullscreen"></div>
                  <p>Loading questions...</p>
                </div>
              ) : questions.length > 0 ? (
                <div className="questions-list-fullscreen">
                  {questions.map((question) => (
                    <div key={question._id} className="question-card-fullscreen">
                      <div className="question-header-fullscreen">
                        <div className="question-meta">
                          <span className="question-category">{question.category?.name || 'Unknown'}</span>
                          <span className={`question-status ${question.isActive ? 'active' : 'inactive'}`}>
                            {question.isActive ? '✓ Active' : '✗ Inactive'}
                          </span>
                        </div>
                        <div className="question-actions-fullscreen">
                          <button
                            className="btn-toggle-fullscreen"
                            onClick={() => handleToggleQuestionStatus(question._id, question.isActive)}
                          >
                            {question.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            className="btn-delete-fullscreen"
                            onClick={() => handleDeleteQuestion(question._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="question-content-fullscreen">
                        <p className="question-text-fullscreen">{question.text}</p>
                        <div className="question-options-fullscreen">
                          {question.options?.map((opt, idx) => (
                            <div
                              key={idx}
                              className={`option-item-fullscreen ${opt.id === question.correctOptionId ? 'correct' : ''}`}
                            >
                              {String.fromCharCode(65 + idx)}. {typeof opt === 'string' ? opt : opt.text}
                              {opt.id === question.correctOptionId && <span className="correct-badge">✓ Correct</span>}
                            </div>
                          ))}
                        </div>
                        <div className="question-footer-fullscreen">
                          <span className="question-difficulty">Difficulty: {question.difficulty || 'medium'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-data-fullscreen">
                  <p>No questions found. Add questions by uploading a JSON file when creating a category.</p>
                </div>
              )}
            </div>
          )}

          {activeView === 'users' && (
            <div className="users-section-fullscreen">
              <h2>All Users ({users.length})</h2>
              {loading ? (
                <div className="loading-container-fullscreen">
                  <div className="spinner-fullscreen"></div>
                  <p>Loading users...</p>
                </div>
              ) : users.length > 0 ? (
                <div className="users-table-fullscreen">
                  <div className="table-header-fullscreen">
                    <div className="table-col">Username</div>
                    <div className="table-col">Email</div>
                    <div className="table-col">XP</div>
                    <div className="table-col">Rank</div>
                    <div className="table-col">Admin</div>
                  </div>
                  {users.map((user) => (
                    <div key={user._id || user.id} className="table-row-fullscreen">
                      <div className="table-col">{user.username}</div>
                      <div className="table-col">{user.email}</div>
                      <div className="table-col">{user.xp || 0}</div>
                      <div className="table-col">{user.rank || 'Novice'}</div>
                      <div className="table-col">{user.isAdmin ? '✓ Yes' : '✗ No'}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-data-fullscreen">
                  <p>No users found or user endpoint not available.</p>
                </div>
              )}
            </div>
          )}

          {activeView === 'leaderboards' && (
            <div className="leaderboards-section-fullscreen">
              <div className="leaderboard-tabs-fullscreen">
                <button
                  className={`leaderboard-tab ${activeView === 'weekly-leaderboard' ? 'active' : ''}`}
                  onClick={() => fetchLeaderboards()}
                >
                  📅 Weekly
                </button>
                <button
                  className={`leaderboard-tab ${activeView === 'global-leaderboard' ? 'active' : ''}`}
                  onClick={() => fetchLeaderboards()}
                >
                  🌍 Global
                </button>
              </div>

              <div className="leaderboard-content-fullscreen">
                <div className="leaderboard-section">
                  <h3>📅 Weekly Leaderboard</h3>
                  {leaderboardLoading ? (
                    <div className="loading-container-fullscreen">
                      <div className="spinner-fullscreen"></div>
                    </div>
                  ) : weeklyLeaderboard.length > 0 ? (
                    <div className="leaderboard-table-fullscreen">
                      <div className="table-header-fullscreen">
                        <div className="table-col">Rank</div>
                        <div className="table-col">Username</div>
                        <div className="table-col">Weekly XP</div>
                        <div className="table-col">Rank</div>
                      </div>
                      {weeklyLeaderboard.slice(0, 20).map((player, idx) => (
                        <div key={player.userId || idx} className="table-row-fullscreen">
                          <div className="table-col">#{idx + 1}</div>
                          <div className="table-col">{player.username || 'Unknown'}</div>
                          <div className="table-col">{player.weeklyXp || 0}</div>
                          <div className="table-col">{player.rank || 'Novice'}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-data-fullscreen">No weekly data available</div>
                  )}
                </div>

                <div className="leaderboard-section">
                  <h3>🌍 Global Leaderboard</h3>
                  {leaderboardLoading ? (
                    <div className="loading-container-fullscreen">
                      <div className="spinner-fullscreen"></div>
                    </div>
                  ) : globalLeaderboard.length > 0 ? (
                    <div className="leaderboard-table-fullscreen">
                      <div className="table-header-fullscreen">
                        <div className="table-col">Rank</div>
                        <div className="table-col">Username</div>
                        <div className="table-col">Total XP</div>
                        <div className="table-col">Rank</div>
                      </div>
                      {globalLeaderboard.slice(0, 20).map((player, idx) => (
                        <div key={player.userId || idx} className="table-row-fullscreen">
                          <div className="table-col">#{idx + 1}</div>
                          <div className="table-col">{player.username || 'Unknown'}</div>
                          <div className="table-col">{player.xp || 0}</div>
                          <div className="table-col">{player.rank || 'Novice'}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-data-fullscreen">No global data available</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .admin-dashboard-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem;
          display: flex;
          align-items: flex-start;
          justify-content: center;
        }

        .admin-container {
          max-width: 1400px;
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

        .admin-header-section {
          text-align: center;
          margin-bottom: 3rem;
        }

        .admin-title {
          font-size: clamp(2.5rem, 6vw, 4rem);
          font-weight: 900;
          background: linear-gradient(90deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }

        .admin-subtitle {
          font-size: 1.25rem;
          color: #64748b;
          font-weight: 500;
          margin-bottom: 1rem;
        }

        .admin-user-info {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin-top: 1rem;
        }

        .logout-btn-admin {
          padding: 0.5rem 1rem;
          background: rgba(239, 68, 68, 0.1);
          border: 2px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .logout-btn-admin:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        .admin-stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .stat-card-admin {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.15), rgba(118, 75, 162, 0.15));
          border: 2px solid rgba(102, 126, 234, 0.3);
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          transition: all 0.3s ease;
        }

        .stat-card-admin:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
        }

        .stat-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: 900;
          background: linear-gradient(90deg, #667eea, #764ba2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          font-size: 1rem;
          color: #64748b;
          font-weight: 600;
        }

        .admin-tabs {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          border-bottom: 2px solid rgba(102, 126, 234, 0.1);
          overflow-x: auto;
        }

        .admin-tab {
          padding: 1rem 2rem;
          background: transparent;
          border: none;
          border-bottom: 3px solid transparent;
          font-size: 1.1rem;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          transition: all 0.3s ease;
          white-space: nowrap;
        }

        .admin-tab:hover {
          color: #667eea;
          background: rgba(102, 126, 234, 0.05);
        }

        .admin-tab.active {
          color: #667eea;
          border-bottom-color: #667eea;
          background: rgba(102, 126, 234, 0.05);
        }

        .admin-content {
          min-height: 400px;
        }

        .dashboard-overview {
          animation: fadeInUp 0.6s ease-out;
        }

        .quick-actions h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
        }

        .action-buttons-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .action-btn {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.15), rgba(118, 75, 162, 0.15));
          border: 2px solid rgba(102, 126, 234, 0.3);
          border-radius: 16px;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 600;
          color: #1e293b;
        }

        .action-btn:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
          border-color: #667eea;
        }

        .action-icon {
          font-size: 3rem;
        }

        .admin-form-card-fullscreen {
          background: rgba(255, 255, 255, 0.8);
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 16px;
          padding: 2.5rem;
          margin-bottom: 2rem;
          animation: fadeInUp 0.6s ease-out;
        }

        .admin-form-card-fullscreen h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
        }

        .form-group-fullscreen {
          margin-bottom: 1.5rem;
        }

        .form-group-fullscreen label {
          display: block;
          margin-bottom: 0.75rem;
          font-weight: 600;
          color: #1e293b;
          font-size: 1rem;
        }

        .form-input-fullscreen {
          width: 100%;
          padding: 1rem 1.25rem;
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background-color: #ffffff;
          color: #1e293b;
          font-family: inherit;
        }

        .form-input-fullscreen:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .btn-primary-fullscreen {
          padding: 1rem 2.5rem;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border: none;
          border-radius: 12px;
          color: white;
          font-weight: 700;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .btn-primary-fullscreen:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
        }

        .btn-primary-fullscreen:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary-fullscreen {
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

        .btn-secondary-fullscreen:hover {
          background: rgba(102, 126, 234, 0.05);
          border-color: #667eea;
        }

        .form-actions-fullscreen {
          display: flex;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .btn-link-fullscreen {
          background: none;
          border: none;
          color: #667eea;
          cursor: pointer;
          font-weight: 600;
          text-decoration: underline;
          padding: 0.5rem 0;
          font-size: 0.9rem;
        }

        .json-format-example-fullscreen {
          margin-top: 1rem;
          padding: 1.5rem;
          background: rgba(102, 126, 234, 0.05);
          border-radius: 12px;
          border: 2px solid rgba(102, 126, 234, 0.1);
        }

        .json-format-example-fullscreen pre {
          background: rgba(255, 255, 255, 0.8);
          padding: 1rem;
          border-radius: 8px;
          overflow-x: auto;
          font-size: 0.85rem;
          color: #1e293b;
        }

        .categories-list-fullscreen {
          margin-top: 2rem;
        }

        .categories-list-fullscreen h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
        }

        .categories-grid-fullscreen {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .category-card-fullscreen {
          background: rgba(255, 255, 255, 0.8);
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 16px;
          padding: 1.5rem;
          transition: all 0.3s ease;
        }

        .category-card-fullscreen:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
          border-color: #667eea;
        }

        .category-header-fullscreen h3 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.5rem;
        }

        .category-header-fullscreen p {
          color: #64748b;
          font-size: 0.9rem;
          margin: 0;
        }

        .category-actions-fullscreen {
          display: flex;
          gap: 0.75rem;
          margin-top: 1rem;
        }

        .btn-edit-fullscreen {
          flex: 1;
          padding: 0.75rem 1rem;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border: none;
          border-radius: 10px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-edit-fullscreen:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .btn-delete-fullscreen {
          flex: 1;
          padding: 0.75rem 1rem;
          background: rgba(239, 68, 68, 0.1);
          border: 2px solid rgba(239, 68, 68, 0.3);
          border-radius: 10px;
          color: #ef4444;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-delete-fullscreen:hover {
          background: rgba(239, 68, 68, 0.2);
          border-color: #ef4444;
          transform: translateY(-2px);
        }

        .questions-section-fullscreen h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
        }

        .questions-list-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .question-card-fullscreen {
          background: rgba(255, 255, 255, 0.8);
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 16px;
          padding: 1.5rem;
          transition: all 0.3s ease;
        }

        .question-card-fullscreen:hover {
          transform: translateX(8px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
          border-color: #667eea;
        }

        .question-header-fullscreen {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid rgba(102, 126, 234, 0.1);
        }

        .question-meta {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .question-category {
          padding: 0.5rem 1rem;
          background: rgba(102, 126, 234, 0.1);
          border-radius: 8px;
          font-weight: 600;
          color: #667eea;
          font-size: 0.9rem;
        }

        .question-status {
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .question-status.active {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }

        .question-status.inactive {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        .question-actions-fullscreen {
          display: flex;
          gap: 0.75rem;
        }

        .btn-toggle-fullscreen {
          padding: 0.5rem 1rem;
          background: rgba(245, 158, 11, 0.1);
          border: 2px solid rgba(245, 158, 11, 0.3);
          border-radius: 8px;
          color: #f59e0b;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-toggle-fullscreen:hover {
          background: rgba(245, 158, 11, 0.2);
        }

        .question-text-fullscreen {
          font-size: 1.1rem;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 1rem;
          line-height: 1.6;
        }

        .question-options-fullscreen {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .option-item-fullscreen {
          padding: 0.75rem 1rem;
          background: rgba(102, 126, 234, 0.05);
          border: 2px solid rgba(102, 126, 234, 0.1);
          border-radius: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .option-item-fullscreen.correct {
          background: rgba(16, 185, 129, 0.1);
          border-color: #10b981;
        }

        .correct-badge {
          padding: 0.25rem 0.75rem;
          background: #10b981;
          color: white;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .question-footer-fullscreen {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1rem;
          border-top: 2px solid rgba(102, 126, 234, 0.1);
        }

        .question-difficulty {
          padding: 0.5rem 1rem;
          background: rgba(102, 126, 234, 0.1);
          border-radius: 8px;
          font-weight: 600;
          color: #667eea;
          font-size: 0.9rem;
        }

        .users-section-fullscreen h2,
        .leaderboards-section-fullscreen h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
        }

        .users-table-fullscreen,
        .leaderboard-table-fullscreen {
          background: rgba(255, 255, 255, 0.8);
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 16px;
          overflow: hidden;
        }

        .table-header-fullscreen {
          display: grid;
          grid-template-columns: 80px 1fr 120px 100px 100px;
          gap: 1rem;
          padding: 1rem 1.5rem;
          background: rgba(102, 126, 234, 0.1);
          font-weight: 700;
          color: #1e293b;
          font-size: 0.9rem;
          text-transform: uppercase;
        }

        .table-row-fullscreen {
          display: grid;
          grid-template-columns: 80px 1fr 120px 100px 100px;
          gap: 1rem;
          padding: 1rem 1.5rem;
          border-bottom: 1px solid rgba(102, 126, 234, 0.1);
          transition: all 0.2s ease;
        }

        .table-row-fullscreen:hover {
          background: rgba(102, 126, 234, 0.05);
        }

        .table-row-fullscreen:last-child {
          border-bottom: none;
        }

        .table-col {
          display: flex;
          align-items: center;
          color: #1e293b;
          font-weight: 600;
        }

        .leaderboard-tabs-fullscreen {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .leaderboard-tab {
          padding: 0.75rem 1.5rem;
          background: rgba(102, 126, 234, 0.1);
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 12px;
          font-weight: 600;
          color: #667eea;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .leaderboard-tab.active {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
          border-color: transparent;
        }

        .leaderboard-content-fullscreen {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
          gap: 2rem;
        }

        .leaderboard-section {
          background: rgba(255, 255, 255, 0.8);
          border: 2px solid rgba(102, 126, 234, 0.2);
          border-radius: 16px;
          padding: 2rem;
        }

        .leaderboard-section h3 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 1.5rem;
        }

        .loading-container-fullscreen {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding: 4rem;
          color: #64748b;
        }

        .spinner-fullscreen {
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

        .no-data-fullscreen {
          text-align: center;
          padding: 4rem;
          color: #64748b;
          font-size: 1.1rem;
        }

        .admin-unauthorized {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .admin-unauthorized h1 {
          font-size: 3rem;
        }

        .admin-unauthorized button {
          padding: 1rem 2rem;
          background: white;
          color: #667eea;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .admin-container {
            padding: 2rem 1.5rem;
          }

          .admin-tabs {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }

          .admin-tab {
            padding: 0.75rem 1.25rem;
            font-size: 0.95rem;
          }

          .categories-grid-fullscreen {
            grid-template-columns: 1fr;
          }

          .action-buttons-grid {
            grid-template-columns: 1fr;
          }

          .table-header-fullscreen,
          .table-row-fullscreen {
            grid-template-columns: 60px 1fr 80px 80px 80px;
            font-size: 0.85rem;
            padding: 0.75rem 1rem;
          }

          .leaderboard-content-fullscreen {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
