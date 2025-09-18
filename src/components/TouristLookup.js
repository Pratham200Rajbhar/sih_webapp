import React, { useState, useEffect } from 'react';
import { Search, User, MapPin, Phone, Calendar, AlertTriangle, RefreshCw, Users, Shield, Activity, Clock, BarChart3 } from 'lucide-react';
import { touristAPI } from '../services/api';

const TouristLookup = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [touristData, setTouristData] = useState(null);
  const [tourists, setTourists] = useState([]);
  const [filteredTourists, setFilteredTourists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState(null);
  const [showList, setShowList] = useState(true);
  const [summaryStats, setSummaryStats] = useState(null);

  // Fetch all tourists on component mount
  useEffect(() => {
    fetchTourists();
  }, []);

  // Filter tourists based on search input
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = tourists.filter(tourist => 
        tourist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tourist.tourist_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tourist.phone.includes(searchQuery.trim())
      );
      setFilteredTourists(filtered);
    } else {
      setFilteredTourists(tourists);
    }
  }, [searchQuery, tourists]);

  const fetchTourists = async () => {
    try {
      setLoadingList(true);
      setError(null);
      const response = await touristAPI.getAllTourists();
      
      setTourists(response.tourists || []);
      setFilteredTourists(response.tourists || []);
      setSummaryStats(response.summary_stats || null);
      
    } catch (err) {
      console.error('Error fetching tourists:', err);
      setError('Failed to load tourist list');
    } finally {
      setLoadingList(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) {
      setError('Please enter a search term');
      return;
    }

    // Find tourist from current list first
    const tourist = filteredTourists.find(t => 
      t.tourist_id.toLowerCase() === searchQuery.toLowerCase() ||
      t.name.toLowerCase() === searchQuery.toLowerCase()
    );

    if (!tourist) {
      setError('Tourist not found');
      return;
    }

    await fetchTouristDetails(tourist.tourist_id);
  };

  const fetchTouristDetails = async (touristId) => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await touristAPI.getTouristById(touristId);
      setTouristData(data);
      setShowList(false);
      
    } catch (err) {
      console.error('Error fetching tourist details:', err);
      setError('Failed to load tourist details');
      setTouristData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTourist = (tourist) => {
    setSearchQuery(tourist.tourist_id);
    fetchTouristDetails(tourist.tourist_id);
  };

  const handleClear = () => {
    setSearchQuery('');
    setTouristData(null);
    setError(null);
    setShowList(true);
  };

  const handleBackToList = () => {
    setTouristData(null);
    setShowList(true);
    setError(null);
  };

  const getSafetyStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'SAFE': return 'text-green-400 bg-green-900/20';
      case 'AT_RISK': return 'text-yellow-400 bg-yellow-900/20';
      case 'EMERGENCY': return 'text-red-400 bg-red-900/20';
      default: return 'text-gray-400 bg-gray-800';
    }
  };

  const getSafetyIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'SAFE': return <Shield className="w-4 h-4" />;
      case 'AT_RISK': return <AlertTriangle className="w-4 h-4" />;
      case 'EMERGENCY': return <AlertTriangle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Tourist Management</h2>
          <p className="text-gray-400">
            {showList ? 'Browse all tourists or search by name/ID' : 'Tourist Details'}
          </p>
        </div>
        {!showList && (
          <button
            onClick={handleBackToList}
            className="flex items-center px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
          >
            <Users className="w-4 h-4 mr-2" />
            Back to List
          </button>
        )}
      </div>

      {/* Summary Stats */}
      {showList && summaryStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-blue-400 mr-3" />
              <div>
                <p className="text-2xl font-bold text-white">{summaryStats.total_tourists}</p>
                <p className="text-sm text-gray-400">Total Tourists</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-green-400 mr-3" />
              <div>
                <p className="text-2xl font-bold text-green-400">{summaryStats.safe_tourists}</p>
                <p className="text-sm text-gray-400">Safe</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
            <div className="flex items-center">
              <AlertTriangle className="w-8 h-8 text-yellow-400 mr-3" />
              <div>
                <p className="text-2xl font-bold text-yellow-400">{summaryStats.at_risk_tourists}</p>
                <p className="text-sm text-gray-400">At Risk</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
            <div className="flex items-center">
              <AlertTriangle className="w-8 h-8 text-red-400 mr-3" />
              <div>
                <p className="text-2xl font-bold text-red-400">{summaryStats.emergency_tourists}</p>
                <p className="text-sm text-gray-400">Emergency</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Form */}
      {showList && (
        <div className="bg-gray-900 rounded-lg shadow-xl border border-gray-800 p-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, ID, or phone number..."
                  className="w-full px-4 py-3 pl-10 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={handleClear}
                className="px-6 py-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={fetchTourists}
                disabled={loadingList}
                className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loadingList ? 'animate-spin' : ''}`} />
                Refresh List
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/50 border border-red-700 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-400 mr-3" />
            <span className="text-red-300">{error}</span>
          </div>
        </div>
      )}

      {/* Tourist List */}
      {showList && (
        <div className="bg-gray-900 rounded-lg shadow-xl border border-gray-800">
          <div className="p-6 border-b border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Users className="w-6 h-6 text-blue-400 mr-3" />
                <h3 className="text-xl font-semibold text-white">All Tourists</h3>
              </div>
              <span className="text-sm text-gray-400">
                {loadingList ? 'Loading...' : `${filteredTourists.length} tourists found`}
              </span>
            </div>
          </div>
          
          <div className="p-6">
            {loadingList ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="ml-3 text-gray-400">Loading tourist list...</span>
              </div>
            ) : filteredTourists.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-400">No tourists found</p>
                <p className="text-sm text-gray-500 mt-2">Try refreshing the list or check your search</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 max-h-96 overflow-y-auto">
                {filteredTourists.map((tourist, index) => (
                  <div
                    key={tourist.tourist_id}
                    onClick={() => handleSelectTourist(tourist)}
                    className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700 hover:bg-gray-700 hover:border-blue-500 cursor-pointer transition-all duration-200"
                  >
                    <div className="flex items-center flex-1">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm mr-4">
                        {tourist.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-white font-medium text-lg">{tourist.name}</p>
                          <div className={`flex items-center px-3 py-1 rounded-full text-xs font-medium ${getSafetyStatusColor(tourist.safety_status)}`}>
                            {getSafetyIcon(tourist.safety_status)}
                            <span className="ml-1">{tourist.safety_status}</span>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-sm text-gray-400">
                          <div>
                            <span className="font-medium">ID:</span> {tourist.tourist_id.slice(0, 8)}...
                          </div>
                          <div>
                            <span className="font-medium">Phone:</span> {tourist.phone}
                          </div>
                          <div>
                            <span className="font-medium">Locations:</span> {tourist.total_locations}
                          </div>
                          <div>
                            <span className="font-medium">Alerts:</span> {tourist.total_alerts}
                          </div>
                        </div>
                        {tourist.last_seen && (
                          <div className="flex items-center mt-2 text-xs text-gray-500">
                            <Clock className="w-3 h-3 mr-1" />
                            Last seen: {new Date(tourist.last_seen).toLocaleString()}
                          </div>
                        )}
                        {tourist.risk_score !== undefined && (
                          <div className="flex items-center mt-1 text-xs">
                            <BarChart3 className="w-3 h-3 mr-1 text-gray-400" />
                            <span className="text-gray-400">Risk Score: </span>
                            <span className={`ml-1 font-medium ${
                              tourist.risk_score > 0.7 ? 'text-red-400' : 
                              tourist.risk_score > 0.4 ? 'text-yellow-400' : 'text-green-400'
                            }`}>
                              {(tourist.risk_score * 100).toFixed(1)}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-blue-400 ml-4">
                      <Search className="w-4 h-4" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comprehensive Tourist Information */}
      {touristData && (
        <div className="bg-gray-900 rounded-lg shadow-xl border border-gray-800">
          <div className="p-6 border-b border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <User className="w-6 h-6 text-blue-400 mr-3" />
                <h3 className="text-xl font-semibold text-white">Tourist Information</h3>
              </div>
              {touristData.safety_status && (
                <div className={`flex items-center px-4 py-2 rounded-full text-sm font-medium ${getSafetyStatusColor(touristData.safety_status.current_status)}`}>
                  {getSafetyIcon(touristData.safety_status.current_status)}
                  <span className="ml-2">{touristData.safety_status.current_status}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Name</label>
                <p className="text-white text-lg">{touristData.name || 'Not available'}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Tourist ID</label>
                <p className="text-white text-lg font-mono">{touristData.tourist_id || 'Not available'}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Phone</label>
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-gray-400 mr-2" />
                  <p className="text-white">{touristData.phone || 'Not available'}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Registration Date</label>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                  <p className="text-white">
                    {touristData.registration_date ? 
                      new Date(touristData.registration_date).toLocaleDateString() : 
                      'Not available'
                    }
                  </p>
                </div>
              </div>
              
              {touristData.safety_status?.current_location && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-400 mb-1">Current Location</label>
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                    <p className="text-white">
                      {`${touristData.safety_status.current_location.lat}, ${touristData.safety_status.current_location.lon}`}
                    </p>
                    <span className="ml-4 text-sm text-gray-400">
                      {new Date(touristData.safety_status.current_location.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Analytics */}
            {touristData.analytics && (
              <div>
                <h4 className="text-lg font-medium text-white mb-4">Analytics & Statistics</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400">Total Locations</div>
                    <div className="text-2xl font-bold text-white">
                      {touristData.analytics.total_locations || 0}
                    </div>
                  </div>
                  
                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400">Total Alerts</div>
                    <div className="text-2xl font-bold text-white">
                      {touristData.analytics.total_alerts || 0}
                    </div>
                  </div>
                  
                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400">Risk Score</div>
                    <div className={`text-2xl font-bold ${
                      touristData.analytics.risk_score > 0.7 ? 'text-red-400' : 
                      touristData.analytics.risk_score > 0.4 ? 'text-yellow-400' : 'text-green-400'
                    }`}>
                      {touristData.analytics.risk_score ? `${(touristData.analytics.risk_score * 100).toFixed(1)}%` : 'N/A'}
                    </div>
                  </div>
                  
                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400">Avg Speed</div>
                    <div className="text-2xl font-bold text-white">
                      {touristData.analytics.average_speed ? `${touristData.analytics.average_speed.toFixed(1)} km/h` : 'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Alerts */}
            {touristData.recent_alerts && touristData.recent_alerts.length > 0 && (
              <div>
                <h4 className="text-lg font-medium text-white mb-4">Recent Alerts</h4>
                <div className="space-y-3">
                  {touristData.recent_alerts.slice(0, 5).map((alert, index) => (
                    <div key={index} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <AlertTriangle className="w-4 h-4 text-red-400 mr-2" />
                          <span className="text-white font-medium">{alert.type || 'Unknown'}</span>
                          <span className={`ml-3 px-2 py-1 rounded text-xs font-medium ${
                            alert.status === 'RESOLVED' ? 'bg-green-900/20 text-green-400' :
                            alert.status === 'OPEN' ? 'bg-red-900/20 text-red-400' :
                            'bg-gray-700 text-gray-300'
                          }`}>
                            {alert.status || 'Unknown'}
                          </span>
                        </div>
                        <span className="text-sm text-gray-400">
                          {alert.created_at ? new Date(alert.created_at).toLocaleString() : 'Time unknown'}
                        </span>
                      </div>
                      {alert.lat && alert.lon && (
                        <p className="text-sm text-gray-400 mt-2">
                          Location: {alert.lat}, {alert.lon}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* No Results */}
      {!loading && !error && !touristData && searchQuery && !showList && (
        <div className="bg-gray-900 rounded-lg shadow-xl border border-gray-800 p-8 text-center">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400">No tourist found with the provided search</p>
          <p className="text-sm text-gray-500 mt-2">Please check the search term and try again</p>
        </div>
      )}
    </div>
  );
};

export default TouristLookup;