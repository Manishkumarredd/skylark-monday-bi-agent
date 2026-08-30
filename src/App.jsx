import React, { useState, useEffect } from 'react';
import Header from './components/Header.jsx';
import ChatAgent from './components/ChatAgent.jsx';
import ResiliencyInspector from './components/ResiliencyInspector.jsx';
import LeadershipBriefing from './components/LeadershipBriefing.jsx';
import BoardVisualizer from './components/BoardVisualizer.jsx';
import MondayConfigModal from './components/MondayConfigModal.jsx';
import { fetchMondayBoardData } from './services/mondayApi.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('chat');
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [config, setConfig] = useState({ token: '', dealsBoardId: '', woBoardId: '' });
  const [dataset, setDataset] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async (cfg = config) => {
    setIsLoading(true);
    try {
      const result = await fetchMondayBoardData(cfg.token, cfg.dealsBoardId, cfg.woBoardId);
      setDataset(result);
    } catch (err) {
      console.error('Failed to load board data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveConfig = (newConfig) => {
    setConfig(newConfig);
    loadData(newConfig);
  };

  if (isLoading || !dataset) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner"></div>
        <p className="loading-text">Initializing Monday.com Resilient Data Engine...</p>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        qualityReport={dataset.qualityReport}
        isLiveConnection={dataset.isLiveConnection}
        onOpenConfig={() => setIsConfigOpen(true)}
      />

      <main className="app-main-content">
        {activeTab === 'chat' && <ChatAgent dataset={dataset} />}
        {activeTab === 'resiliency' && <ResiliencyInspector dataset={dataset} />}
        {activeTab === 'briefing' && <LeadershipBriefing dataset={dataset} />}
        {activeTab === 'boards' && <BoardVisualizer dataset={dataset} />}
      </main>

      <MondayConfigModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        onSaveConfig={handleSaveConfig}
        currentConfig={config}
      />
    </div>
  );
}
