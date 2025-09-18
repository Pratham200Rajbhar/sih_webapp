import React, { useState, useEffect } from 'react';
import { RefreshCw, AlertTriangle, Shield, CheckCircle, Clock } from 'lucide-react';
import { alertsAPI } from '../services/api';

const AlertManagement = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingAlert, setUpdatingAlert] = useState(null);

  // Fetch alerts data
  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use real API call
      const data = await alertsAPI.getAlerts();
      
      // Transform API response to match our component structure
      const transformedAlerts = data.alerts?.map(alert => ({
        id: alert.id,
        tourist_id: alert.tourist_id,
        type: alert.type?.toUpperCase() || 'UNKNOWN',
        status: alert.status?.toUpperCase() || 'PENDING',
        created_at: alert.timestamp,
        location: `${alert.latitude}, ${alert.longitude}`,
        latitude: alert.latitude,
        longitude: alert.longitude,
        message: alert.message,
        priority: alert.priority
      })) || [];
      
      setAlerts(transformedAlerts);
      
    } catch (err) {
      console.error('API Error:', err);
      
      // Fallback to mock data if API fails (for development)
      const mockAlerts = [
        {
          id: 'alert_001',
          tourist_id: 'T001',
          type: 'SOS',
          status: 'PENDING',
          created_at: '2025-09-19T10:30:00Z',
          location: 'Times Square, NYC',
          message: 'Emergency assistance required',
          priority: 'high'
        },
        {
          id: 'alert_002',
          tourist_id: 'T005',
          type: 'GEOFENCE',
          status: 'INVESTIGATING',
          created_at: '2025-09-19T09:15:00Z',
          location: 'Central Park, NYC',
          message: 'Left designated safe zone',
          priority: 'medium'
        },
        {
          id: 'alert_003',
          tourist_id: 'T012',
          type: 'SOS',
          status: 'RESOLVED',
          created_at: '2025-09-19T08:45:00Z',
          location: 'Brooklyn Bridge, NYC',
          message: 'Tourist found safe',
          priority: 'high'
        }
      ];
      
      setAlerts(mockAlerts);
      setError('Using demo data - check if backend is running at http://localhost:8000');
    } finally {
      setLoading(false);
    }
  };

  // Update alert status
  const updateAlertStatus = async (alertId, newStatus) => {
    try {
      setUpdatingAlert(alertId);
      
      // Use real API call
      await alertsAPI.updateAlertStatus(alertId, newStatus.toLowerCase(), `Status changed to ${newStatus}`);
      
      // Update local state
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId ? { ...alert, status: newStatus } : alert
      ));
      
    } catch (err) {
      console.error('Update Error:', err);
      
      // Fallback to local update if API fails
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId ? { ...alert, status: newStatus } : alert
      ));
      
      setError('Alert updated locally - check if backend is running');
    } finally {
      setUpdatingAlert(null);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'INVESTIGATING':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'RESOLVED':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = "px-3 py-1 rounded-full text-xs font-medium";
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return `${baseClasses} bg-red-900/30 text-red-300 border border-red-800`;
      case 'INVESTIGATING':
        return `${baseClasses} bg-yellow-900/30 text-yellow-300 border border-yellow-800`;
      case 'RESOLVED':
        return `${baseClasses} bg-green-900/30 text-green-300 border border-green-800`;
      default:
        return `${baseClasses} bg-gray-900/30 text-gray-300 border border-gray-800`;
    }
  };

  const getTypeIcon = (type) => {
    return type === 'SOS' ? 
      <AlertTriangle className="w-4 h-4 text-red-400" /> : 
      <Shield className="w-4 h-4 text-yellow-400" />;
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-300">Loading alerts...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-800 rounded-lg p-6">
        <div className="flex items-center">
          <AlertTriangle className="w-6 h-6 text-red-400 mr-2" />
          <h3 className="text-red-200 font-medium">Error Loading Alerts</h3>
        </div>
        <p className="text-red-300 mt-2">{error}</p>
        <button
          onClick={fetchAlerts}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with refresh button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-white">Active Alerts</h2>
          <p className="text-gray-400">Total alerts: {alerts.length}</p>
        </div>
        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 border border-blue-500"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Alerts Table */}
      <div className="bg-gray-900 rounded-lg shadow-2xl overflow-hidden border border-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">ID</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Tourist ID</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Type</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Status</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Location</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Created At</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {alerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-gray-800 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-300 font-mono">
                    #{alert.id}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300 font-mono">
                    {alert.tourist_id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      {getTypeIcon(alert.type)}
                      <span className="ml-2 text-sm text-gray-300">{alert.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      {getStatusIcon(alert.status)}
                      <span className={`ml-2 ${getStatusBadge(alert.status)}`}>
                        {alert.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {alert.location}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {formatDateTime(alert.created_at)}
                  </td>
                  <td className="px-6 py-4">
                    {alert.status !== 'RESOLVED' && (
                      <div className="flex space-x-2">
                        {alert.status === 'PENDING' && (
                          <button
                            onClick={() => updateAlertStatus(alert.id, 'INVESTIGATING')}
                            disabled={updatingAlert === alert.id}
                            className="bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700 transition-colors disabled:opacity-50 border border-yellow-500"
                          >
                            {updatingAlert === alert.id ? 'Updating...' : 'Investigate'}
                          </button>
                        )}
                        <button
                          onClick={() => updateAlertStatus(alert.id, 'RESOLVED')}
                          disabled={updatingAlert === alert.id}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors disabled:opacity-50 border border-green-500"
                        >
                          {updatingAlert === alert.id ? 'Updating...' : 'Resolve'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
          <div className="flex items-center">
            <AlertTriangle className="w-8 h-8 text-red-400" />
            <div className="ml-4">
              <p className="text-sm text-gray-400">Pending Alerts</p>
              <p className="text-2xl font-bold text-white">
                {alerts.filter(a => a.status === 'PENDING').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-400" />
            <div className="ml-4">
              <p className="text-sm text-gray-400">Investigating</p>
              <p className="text-2xl font-bold text-white">
                {alerts.filter(a => a.status === 'INVESTIGATING').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-green-400" />
            <div className="ml-4">
              <p className="text-sm text-gray-400">Resolved</p>
              <p className="text-2xl font-bold text-white">
                {alerts.filter(a => a.status === 'RESOLVED').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
          <div className="flex items-center">
            <Shield className="w-8 h-8 text-blue-400" />
            <div className="ml-4">
              <p className="text-sm text-gray-400">Total Alerts</p>
              <p className="text-2xl font-bold text-white">{alerts.length}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertManagement;