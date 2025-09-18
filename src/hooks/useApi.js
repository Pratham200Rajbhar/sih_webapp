import { useState, useEffect, useCallback } from 'react';

// Custom hook for API data fetching with loading and error states
export const useApi = (apiFunction, dependencies = [], options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { autoRefresh = false, refreshInterval = 30000 } = options;

  const fetchData = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFunction(...args);
      setData(result);
    } catch (err) {
      setError(err.message || 'An error occurred');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  }, [apiFunction]);

  useEffect(() => {
    fetchData();
  }, dependencies);

  // Auto-refresh functionality
  useEffect(() => {
    if (autoRefresh && !loading) {
      const intervalId = setInterval(() => {
        fetchData();
      }, refreshInterval);

      return () => clearInterval(intervalId);
    }
  }, [autoRefresh, refreshInterval, loading, fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
};

// Hook specifically for alerts data
export const useAlerts = () => {
  const { alertsAPI } = require('../services/api');
  return useApi(alertsAPI.getAlerts, []);
};

// Hook for heatmap data with auto-refresh
export const useHeatmap = () => {
  const { heatmapAPI } = require('../services/api');
  return useApi(heatmapAPI.getHeatmapData, [], { autoRefresh: true, refreshInterval: 30000 });
};

// Hook for tourist data
export const useTourist = (touristId) => {
  const { touristAPI } = require('../services/api');
  return useApi(touristAPI.getTouristById, [touristId], { autoRefresh: false });
};