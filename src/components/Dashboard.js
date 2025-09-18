import React from 'react';
import AlertManagement from './AlertManagement';
import HeatmapView from './HeatmapView';
import TouristLookup from './TouristLookup';

const Dashboard = ({ activeTab }) => {
  const renderContent = () => {
    switch (activeTab) {
      case 'alerts':
        return <AlertManagement />;
      case 'heatmap':
        return <HeatmapView />;
      case 'lookup':
        return <TouristLookup />;
      default:
        return <AlertManagement />;
    }
  };

  const getTitle = () => {
    switch (activeTab) {
      case 'alerts':
        return 'Alert Management';
      case 'heatmap':
        return 'Safety Heatmap';
      case 'lookup':
        return 'Tourist Lookup';
      default:
        return 'Dashboard';
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">{getTitle()}</h1>
        <p className="text-gray-400 text-lg">
          {activeTab === 'alerts' && 'Monitor and manage safety alerts from tourists'}
          {activeTab === 'heatmap' && 'View real-time safety status across locations'}
          {activeTab === 'lookup' && 'Search for specific tourist information and alerts'}
        </p>
      </div>
      
      {/* Content */}
      {renderContent()}
    </div>
  );
};

export default Dashboard;