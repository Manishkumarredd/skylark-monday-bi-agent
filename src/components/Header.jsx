import React from 'react';
import { Bot, Database, ShieldAlert, FileText, Settings, Layers, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function Header({ activeTab, setActiveTab, qualityReport, isLiveConnection, onOpenConfig }) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-logo">
          <Bot className="icon-pulse" size={26} color="#38bdf8" />
        </div>
        <div className="brand-titles">
          <h1>Skylark Monday BI Agent</h1>
          <span className="brand-tagline">Founder-Level Business Intelligence for Monday.com</span>
        </div>
      </div>

      <nav className="header-nav">
        <button
          className={`nav-tab ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <Bot size={18} />
          <span>BI Chat Agent</span>
        </button>

        <button
          className={`nav-tab ${activeTab === 'resiliency' ? 'active' : ''}`}
          onClick={() => setActiveTab('resiliency')}
        >
          <ShieldAlert size={18} />
          <span>Data Resiliency</span>
          <span className={`badge-score ${qualityReport.isHealthy ? 'good' : 'warn'}`}>
            {qualityReport.score}%
          </span>
        </button>

        <button
          className={`nav-tab ${activeTab === 'briefing' ? 'active' : ''}`}
          onClick={() => setActiveTab('briefing')}
        >
          <FileText size={18} />
          <span>Leadership Update</span>
        </button>

        <button
          className={`nav-tab ${activeTab === 'boards' ? 'active' : ''}`}
          onClick={() => setActiveTab('boards')}
        >
          <Layers size={18} />
          <span>Board Explorer</span>
        </button>
      </nav>

      <div className="header-actions">
        <div className={`connection-badge ${isLiveConnection ? 'live' : 'mock'}`}>
          {isLiveConnection ? <CheckCircle2 size={15} /> : <Database size={15} />}
          <span>{isLiveConnection ? 'Monday API Live' : 'Messy Board Datasets'}</span>
        </div>

        <button className="btn-icon" onClick={onOpenConfig} title="Monday.com API Settings">
          <Settings size={19} />
        </button>
      </div>
    </header>
  );
}
