import React, { useState } from 'react';
import Header from './components/Header';
import PresentationBuilder from './components/PresentationBuilder';
import VeoStudio from './components/VeoStudio';
import ImageStudio from './components/ImageStudio';
import { AppTab } from './types';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<AppTab>(AppTab.PRESENTER);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header currentTab={currentTab} setTab={setCurrentTab} />
      
      <main className="pt-8">
        {currentTab === AppTab.PRESENTER && <PresentationBuilder />}
        {currentTab === AppTab.VEO && <VeoStudio />}
        {currentTab === AppTab.IMAGEN && <ImageStudio />}
      </main>
    </div>
  );
};

export default App;