import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens or other common headers
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      // Could redirect to login page here
    }
    return Promise.reject(error);
  }
);

// Alert Management API calls
export const alertsAPI = {
  // Fetch all alerts with optional filtering
  getAlerts: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.tourist_id) params.append('tourist_id', filters.tourist_id);
      if (filters.alert_type) params.append('alert_type', filters.alert_type);
      
      const response = await api.get(`/alerts${params.toString() ? '?' + params.toString() : ''}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching alerts:', error);
      throw error;
    }
  },

  // Update alert status
  updateAlertStatus: async (alertId, status, notes = '') => {
    try {
      const response = await api.patch(`/alerts/${alertId}`, { 
        status,
        notes 
      });
      return response.data;
    } catch (error) {
      console.error('Error updating alert status:', error);
      throw error;
    }
  },

  // Send SOS alert (for testing purposes)
  sendSOS: async (touristId, latitude, longitude, message) => {
    try {
      const response = await api.post('/alert/sos', {
        tourist_id: touristId,
        latitude,
        longitude,
        message
      });
      return response.data;
    } catch (error) {
      console.error('Error sending SOS:', error);
      throw error;
    }
  },
};

// Heatmap API calls
export const heatmapAPI = {
  // Fetch heatmap data
  getHeatmapData: async () => {
    try {
      const response = await api.get('/heatmap');
      return response.data;
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
      throw error;
    }
  },
};

// Tourist API calls
export const touristAPI = {
  // Fetch all tourists with summary information
  getAllTourists: async () => {
    try {
      const response = await api.get('/tourists');
      return response.data;
    } catch (error) {
      console.error('Error fetching tourists:', error);
      throw error;
    }
  },

  // Fetch comprehensive tourist details by ID
  getTouristById: async (touristId) => {
    try {
      const response = await api.get(`/tourist/${touristId}/info`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tourist details:', error);
      throw error;
    }
  },

  // Fetch basic tourist details (legacy endpoint for backwards compatibility)
  getTouristBasicInfo: async (touristId) => {
    try {
      const response = await api.get(`/tourist/${touristId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching basic tourist info:', error);
      throw error;
    }
  },

  // Fetch tourist analytics only
  getTouristAnalytics: async (touristId) => {
    try {
      const response = await api.get(`/tourist/${touristId}/analytics`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tourist analytics:', error);
      throw error;
    }
  },

  // Fetch tourist location history
  getTouristLocations: async (touristId, limit = null) => {
    try {
      const params = limit ? `?limit=${limit}` : '';
      const response = await api.get(`/tourist/${touristId}/locations${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tourist locations:', error);
      throw error;
    }
  },

  // Fetch tourist alert history
  getTouristAlerts: async (touristId, statusFilter = null) => {
    try {
      const params = statusFilter ? `?status_filter=${statusFilter}` : '';
      const response = await api.get(`/tourist/${touristId}/alerts${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tourist alerts:', error);
      throw error;
    }
  },

  // Register a new tourist (for testing purposes)
  registerTourist: async (name, phone, emergencyContact) => {
    try {
      const response = await api.post('/register', {
        name,
        phone,
        emergency_contact: emergencyContact
      });
      return response.data;
    } catch (error) {
      console.error('Error registering tourist:', error);
      throw error;
    }
  },

  // Update tourist location
  updateLocation: async (touristId, latitude, longitude) => {
    try {
      const response = await api.post('/location', {
        tourist_id: touristId,
        latitude,
        longitude,
        timestamp: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      console.error('Error updating location:', error);
      throw error;
    }
  },
};

export default api;