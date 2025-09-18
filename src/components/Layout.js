import React, { useState } from 'react';
import { AlertTriangle, Map, Search, Shield } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
    { id: 'heatmap', label: 'Heatmap', icon: Map },
    { id: 'lookup', label: 'Tourist Lookup', icon: Search },
  ];

  return (
    <div className="bg-gray-900 text-white w-64 min-h-screen p-6 shadow-2xl border-r border-gray-800">
      {/* Logo/Header */}
      <div className="flex items-center mb-8">
        <Shield className="w-8 h-8 text-blue-400 mr-3" />
        <h1 className="text-xl font-bold text-white">SafeHorizon</h1>
      </div>
      
      {/* Navigation Menu */}
      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white shadow-lg border border-blue-500'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

const Layout = ({ children }) => {
  const [activeTab, setActiveTab] = useState('alerts');

  return (
    <div className="flex bg-gray-950 min-h-screen">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8 bg-gray-950">
        <div className="max-w-7xl mx-auto">
          {/* Pass activeTab to children */}
          {React.cloneElement(children, { activeTab, setActiveTab })}
        </div>
      </main>
    </div>
  );
};

export default Layout;