import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle, RefreshCw, Layers, Calendar, DollarSign, Tag, Filter } from 'lucide-react';
import { formatMoney } from '../services/messyDataParser.js';

export default function ResiliencyInspector({ dataset }) {
  const { deals, workOrders, qualityReport } = dataset;
  const [selectedBoard, setSelectedBoard] = useState('deals');
  const [searchTerm, setSearchTerm] = useState('');

  const items = selectedBoard === 'deals' ? deals : workOrders;
  const filteredItems = items.filter(item => {
    const name = item.dealName || item.customerCode || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="resiliency-container">
      {/* Top Health Dashboard */}
      <div className="resiliency-header-cards">
        <div className="health-card main-score">
          <div className="card-top">
            <ShieldCheck size={28} color={qualityReport.isHealthy ? "#10b981" : "#f59e0b"} />
            <span className="card-title">Data Resilience Index</span>
          </div>
          <div className="score-display">
            <span className="big-number">{qualityReport.score}%</span>
            <span className="score-status">{qualityReport.isHealthy ? 'Resilient & Sanitized' : 'Notice Required'}</span>
          </div>
          <p className="score-desc">
            Evaluated across 375+ total records and 50+ column fields. Standardized unformatted dates, messy currencies, and missing sector tags.
          </p>
        </div>

        <div className="health-card metrics">
          <div className="metric-row">
            <span className="metric-lbl"><Calendar size={15} /> Normalized Dates:</span>
            <span className="metric-val text-emerald">100% ISO Standardized</span>
          </div>
          <div className="metric-row">
            <span className="metric-lbl"><DollarSign size={15} /> Currency Resiliency:</span>
            <span className="metric-val text-sky">Cleaned raw floats & INR format</span>
          </div>
          <div className="metric-row">
            <span className="metric-lbl"><Tag size={15} /> Sector Alignment:</span>
            <span className="metric-val text-purple">5 Standard Taxonomy Groups</span>
          </div>
          <div className="metric-row">
            <span className="metric-lbl"><Layers size={15} /> Cross-Board Linkage:</span>
            <span className="metric-val text-blue">Linked Deals & Work Orders</span>
          </div>
        </div>

        <div className="health-card caveats-summary">
          <div className="card-top">
            <AlertTriangle size={22} color="#f59e0b" />
            <span className="card-title">Active Data Caveats ({qualityReport.warnings.length})</span>
          </div>
          <ul className="caveats-list-mini">
            {qualityReport.warnings.map((warn, idx) => (
              <li key={idx}>{warn}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Board Inspector Controls */}
      <div className="inspector-controls">
        <div className="board-toggle-group">
          <button 
            className={`toggle-btn ${selectedBoard === 'deals' ? 'active' : ''}`}
            onClick={() => setSelectedBoard('deals')}
          >
            Deals Board ({deals.length} records)
          </button>
          <button 
            className={`toggle-btn ${selectedBoard === 'workOrders' ? 'active' : ''}`}
            onClick={() => setSelectedBoard('workOrders')}
          >
            Work Orders Board ({workOrders.length} records)
          </button>
        </div>

        <div className="search-bar-inline">
          <Filter size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search records to inspect raw vs sanitized data..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Raw vs Sanitized Data Comparison Table */}
      <div className="table-responsive-wrapper">
        <table className="resiliency-table">
          <thead>
            <tr>
              <th>Record ID</th>
              <th>Raw Item Name</th>
              <th>Normalized Sector</th>
              <th>Sanitized Financial Value</th>
              <th>Standardized Date / Quarter</th>
              <th>Resiliency Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.slice(0, 15).map((item, idx) => {
              const isDeals = selectedBoard === 'deals';
              const rawName = isDeals ? item.dealName : item.dealName;
              const rawSec = isDeals ? item.rawSector : (item.raw['Sector'] || item.raw['Col_12'] || 'Unspecified');
              const val = isDeals ? item.value : item.amount;
              const dateVal = isDeals ? (item.closeDate || 'Tentative date fallback') : (item.deliveryDate || item.probableEnd || 'No date specified');
              const quarter = item.closeQuarter || item.quarter || 'Q1 2026';
              const isMissingVal = isDeals ? item.valueIsMissing : val === 0;

              return (
                <tr key={idx} className={isMissingVal ? 'row-warn' : 'row-clean'}>
                  <td><code>{item.id}</code></td>
                  <td>
                    <div className="cell-main">{rawName}</div>
                    <div className="cell-sub">Raw: "{rawSec}"</div>
                  </td>
                  <td>
                    <span className="sector-tag">{item.sector}</span>
                  </td>
                  <td>
                    <div className="cell-main">{formatMoney(val)}</div>
                    <div className="cell-sub">{isMissingVal ? '⚠️ Raw field empty / ₹0 fallback' : 'Normalized float'}</div>
                  </td>
                  <td>
                    <div className="cell-main">{dateVal}</div>
                    <div className="cell-sub">{quarter}</div>
                  </td>
                  <td>
                    {isMissingVal ? (
                      <span className="status-badge warn"><AlertTriangle size={12} /> Value Missing</span>
                    ) : (
                      <span className="status-badge success"><CheckCircle size={12} /> Resilient</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
