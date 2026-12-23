import { useState, useEffect } from 'react';
import { categoryService } from '../services/api';

const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log('🎣 useCategories: Fetching categories...');

        // Get the response from service
        const response = await categoryService.getCategories();
        
        console.log('🎣 useCategories: Raw response:', response);
        console.log('🎣 useCategories: Is array?', Array.isArray(response));
        console.log('🎣 useCategories: Has .data?', !!response?.data);

        // Unwrap the data if it's wrapped
        let data = response;
        if (response?.data && Array.isArray(response.data)) {
          console.log('🎣 useCategories: ✅ Unwrapping response.data');
          data = response.data;
        } else if (!Array.isArray(response)) {
          console.warn('🎣 useCategories: ⚠️ Response is not an array!', response);
          data = [];
        }

        console.log('🎣 useCategories: Final data:', data);
        console.log('🎣 useCategories: Categories count:', data.length);
        console.log('🎣 useCategories: Category names:', data.map(c => c.name));

        // Set the unwrapped array
        setCategories(Array.isArray(data) ? data : []);

      } catch (err) {
        console.error('🎣 useCategories: ERROR fetching categories', err);
        console.error('🎣 useCategories: Error details:', {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
          url: err.config?.url
        });
        setError(err.response?.data?.message || err.message || 'Failed to load categories');
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  return { categories, loading, error };
};

export default useCategories;
