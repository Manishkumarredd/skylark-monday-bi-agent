import React, { useState } from 'react';
import { X, Key, Database, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';

export default function MondayConfigModal({ isOpen, onClose, onSaveConfig, currentConfig }) {
  const [token, setToken] = useState(currentConfig.token || '');
  const [dealsBoardId, setDealsBoardId] = useState(currentConfig.dealsBoardId || '');
  const [woBoardId, setWoBoardId] = useState(currentConfig.woBoardId || '');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveConfig({ token, dealsBoardId, woBoardId });
    onClose();
  };

  const handleResetToMock = () => {
    onSaveConfig({ token: '', dealsBoardId: '', woBoardId: '' });
    setToken('');
    setDealsBoardId('');
    setWoBoardId('');
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content card-glass">
        <div className="modal-header">
          <div className="modal-title">
            <Key size={22} color="#38bdf8" />
            <h3>Monday.com API Connection Settings</h3>
          </div>
          <button className="btn-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <p className="modal-desc">
            Connect directly to live Monday.com boards via GraphQL API v2. If left empty, the application seamlessly runs on pre-loaded resilient messy board datasets.
          </p>

          <div className="form-group">
            <label>Monday.com API v2 Token (Personal Access Token)</label>
            <input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiJ9..."
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group half">
              <label>Deals Board ID</label>
              <input
                type="text"
                placeholder="e.g. 1234567890"
                value={dealsBoardId}
                onChange={(e) => setDealsBoardId(e.target.value)}
              />
            </div>
            <div className="form-group half">
              <label>Work Orders Board ID</label>
              <input
                type="text"
                placeholder="e.g. 0987654321"
                value={woBoardId}
                onChange={(e) => setWoBoardId(e.target.value)}
              />
            </div>
          </div>

          <div className="help-box">
            <HelpCircle size={16} color="#38bdf8" />
            <span>
              How to get your API Token: In Monday.com, click your Profile Avatar &gt; <strong>Developers</strong> &gt; <strong>Developer Center</strong> &gt; <strong>My Tokens</strong>.
            </span>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={handleResetToMock}>
              Use Offline Resilient Datasets
            </button>
            <button type="submit" className="btn-primary">
              <CheckCircle2 size={16} />
              <span>Save &amp; Test Connection</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
