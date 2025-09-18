import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { RefreshCw, MapPin, AlertTriangle, Shield } from 'lucide-react';
import { heatmapAPI } from '../services/api';
import 'leaflet/dist/leaflet.css';

// Component to auto-refresh map data
const MapUpdater = ({ data, lastUpdate }) => {
  const map = useMap();
  
  useEffect(() => {
    if (data && data.length > 0) {
      // Fit bounds to show all markers
      const bounds = data.map(point => [point.lat, point.lng]);
      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [20, 20] });
      }
    }
  }, [data, lastUpdate, map]);
  
  return null;
};

const HeatmapView = () => {
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Default map center (Kashmir region where the data is located)
  const defaultCenter = [34.0837, 74.7973];

  // Fetch heatmap data
  const fetchHeatmapData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use real API call
      const data = await heatmapAPI.getHeatmapData();
      
      // Transform API response to match our component structure
      const transformedData = [];
      
      // Process safe locations (green markers)
      if (data.safe && Array.isArray(data.safe)) {
        data.safe.forEach((point, index) => {
          transformedData.push({
            id: `safe_${index}_${point.lat}_${point.lon}`,
            lat: point.lat,
            lng: point.lon,
            type: 'safe',
            location: `${point.lat.toFixed(4)}, ${point.lon.toFixed(4)}`,
            count: 1,
            description: `Tourist safe check-in`,
            tourist_id: point.tourist_id
          });
        });
      }
      
      // Process danger locations (red markers)
      if (data.danger && Array.isArray(data.danger)) {
        data.danger.forEach((point, index) => {
          transformedData.push({
            id: `danger_${index}_${point.lat}_${point.lon}`,
            lat: point.lat,
            lng: point.lon,
            type: 'danger',
            location: `${point.lat.toFixed(4)}, ${point.lon.toFixed(4)}`,
            count: 1,
            description: `Alert: ${point.type || 'Unknown'}`,
            alert_type: point.type,
            tourist_id: point.tourist_id
          });
        });
      }
      
      setHeatmapData(transformedData);
      setLastUpdate(new Date());
      
      console.log('Heatmap data loaded:', {
        safeCount: transformedData.filter(p => p.type === 'safe').length,
        dangerCount: transformedData.filter(p => p.type === 'danger').length,
        totalPoints: transformedData.length,
        samplePoint: transformedData[0]
      });
      
    } catch (err) {
      console.error('API Error:', err);
      
      // Fallback to mock data if API fails (for development)
      const mockHeatmapData = [
        {
          id: 1,
          lat: 40.7580,
          lng: -73.9855,
          type: 'safe',
          location: 'Times Square',
          count: 15,
          description: '15 tourists checked in safely'
        },
        {
          id: 2,
          lat: 40.7812,
          lng: -73.9665,
          type: 'danger',
          location: 'Central Park North',
          count: 3,
          description: '3 active alerts reported'
        },
        {
          id: 3,
          lat: 40.7589,
          lng: -73.9851,
          type: 'safe',
          location: 'Theater District',
          count: 8,
          description: '8 tourists checked in safely'
        },
        {
          id: 4,
          lat: 40.7061,
          lng: -74.0087,
          type: 'danger',
          location: 'Financial District',
          count: 2,
          description: '2 geofence violations detected'
        },
        {
          id: 5,
          lat: 40.7505,
          lng: -73.9934,
          type: 'safe',
          location: 'Herald Square',
          count: 12,
          description: '12 tourists checked in safely'
        },
        {
          id: 6,
          lat: 40.7614,
          lng: -73.9776,
          type: 'safe',
          location: 'Rockefeller Center',
          count: 20,
          description: '20 tourists checked in safely'
        }
      ];
      
      setHeatmapData(mockHeatmapData);
      setLastUpdate(new Date());
      setError('Using demo data - check if backend is running at http://localhost:8000');
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh functionality
  useEffect(() => {
    fetchHeatmapData();
  }, []);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchHeatmapData();
      }, 30000); // 30 seconds

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const getMarkerColor = (type) => {
    return type === 'safe' ? '#22c55e' : '#ef4444'; // Better contrast green and red
  };

  const getMarkerIcon = (type) => {
    return type === 'safe' ? Shield : AlertTriangle;
  };

  const safeSites = heatmapData.filter(point => point.type === 'safe');
  const dangerSites = heatmapData.filter(point => point.type === 'danger');

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-800 rounded-lg p-6">
        <div className="flex items-center">
          <AlertTriangle className="w-6 h-6 text-red-400 mr-2" />
          <h3 className="text-red-200 font-medium">Error Loading Map Data</h3>
        </div>
        <p className="text-red-300 mt-2">{error}</p>
        <button
          onClick={fetchHeatmapData}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <button
            onClick={fetchHeatmapData}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 border border-blue-500"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-gray-600 text-blue-600 focus:ring-blue-500 bg-gray-800"
            />
            <span className="ml-2 text-sm text-gray-300">Auto-refresh (30s)</span>
          </label>
        </div>
        
        {lastUpdate && (
          <div className="text-sm text-gray-400">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
          <div className="flex items-center">
            <Shield className="w-8 h-8 text-green-400" />
            <div className="ml-4">
              <p className="text-sm text-gray-400">Safe Locations</p>
              <p className="text-2xl font-bold text-white">{safeSites.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
          <div className="flex items-center">
            <AlertTriangle className="w-8 h-8 text-red-400" />
            <div className="ml-4">
              <p className="text-sm text-gray-400">Alert Zones</p>
              <p className="text-2xl font-bold text-white">{dangerSites.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
          <div className="flex items-center">
            <MapPin className="w-8 h-8 text-blue-400" />
            <div className="ml-4">
              <p className="text-sm text-gray-400">Total Checkpoints</p>
              <p className="text-2xl font-bold text-white">{heatmapData.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="bg-gray-900 rounded-lg shadow-2xl overflow-hidden border border-gray-800">
        <div className="p-4 border-b border-gray-700">
          <h3 className="text-lg font-medium text-white">Safety Heatmap</h3>
          <p className="text-sm text-gray-400">
            Green markers indicate safe check-ins, red markers show alert locations
          </p>
        </div>
        
        <div style={{ height: '500px' }}>
          <MapContainer
            center={defaultCenter}
            zoom={10}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <MapUpdater data={heatmapData} lastUpdate={lastUpdate} />
            
            {heatmapData.map((point) => (
              <CircleMarker
                key={point.id}
                center={[point.lat, point.lng]}
                radius={6} // Fixed smaller size for better visibility with many points
                pathOptions={{
                  color: getMarkerColor(point.type),
                  fillColor: getMarkerColor(point.type),
                  fillOpacity: 0.8,
                  weight: 2,
                  opacity: 0.9
                }}
              >
                <Popup>
                  <div className="p-2">
                    <div className="flex items-center mb-2">
                      {React.createElement(getMarkerIcon(point.type), {
                        className: `w-4 h-4 ${point.type === 'safe' ? 'text-green-600' : 'text-red-600'}`
                      })}
                      <strong className="ml-2">{point.location}</strong>
                    </div>
                    <p className="text-sm text-gray-600">{point.description}</p>
                    {point.tourist_id && (
                      <div className="mt-1 text-xs text-gray-500">
                        Tourist ID: {point.tourist_id}
                      </div>
                    )}
                    {point.alert_type && (
                      <div className="mt-1 text-xs text-red-600">
                        Alert Type: {point.alert_type}
                      </div>
                    )}
                    <div className="mt-2 text-xs text-gray-500">
                      Coordinates: {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-gray-900 rounded-lg shadow-xl p-6 border border-gray-800">
        <h4 className="text-lg font-medium text-white mb-4">Legend</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center">
            <div className="w-4 h-4 rounded-full bg-green-500 mr-3"></div>
            <div>
              <p className="font-medium text-white">Safe Locations</p>
              <p className="text-sm text-gray-400">Areas with successful tourist check-ins</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 rounded-full bg-red-500 mr-3"></div>
            <div>
              <p className="font-medium text-white">Alert Zones</p>
              <p className="text-sm text-gray-400">Locations with active safety alerts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeatmapView;