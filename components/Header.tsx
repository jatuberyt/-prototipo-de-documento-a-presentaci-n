import React from 'react';
import { AppTab } from '../types';
import { Presentation, Video, Image as ImageIcon, Menu } from 'lucide-react';

interface HeaderProps {
  currentTab: AppTab;
  setTab: (tab: AppTab) => void;
}

const Header: React.FC<HeaderProps> = ({ currentTab, setTab }) => {
  const tabs = [
    { id: AppTab.PRESENTER, label: 'Doc to Slides', icon: Presentation },
    { id: AppTab.VEO, label: 'Veo Video', icon: Video },
    { id: AppTab.IMAGEN, label: 'Pro Image', icon: ImageIcon },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center text-indigo-600">
              <Menu className="h-8 w-8 mr-2" />
              <span className="font-bold text-xl tracking-tight">SlideGen.ai</span>
            </div>
          </div>
          <div className="flex space-x-4 items-center">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setTab(tab.id)}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    isActive 
                      ? 'bg-indigo-100 text-indigo-700' 
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;