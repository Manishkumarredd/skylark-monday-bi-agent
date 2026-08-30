import React, { useState } from 'react';
import { Database, Search, Filter, ExternalLink, ArrowUpDown } from 'lucide-react';
import { formatMoney } from '../services/messyDataParser.js';

export default function BoardVisualizer({ dataset }) {
  const { deals, workOrders } = dataset;
  const [activeBoard, setActiveBoard] = useState('deals');
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('ALL');

  const rawItems = activeBoard === 'deals' ? deals : workOrders;

  // Extract unique sectors
  const sectors = ['ALL', ...new Set(rawItems.map(i => i.sector))];

  const filteredItems = rawItems.filter(item => {
    const matchesSearch = (item.dealName || item.customerCode || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSector = sectorFilter === 'ALL' || item.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  return (
    <div className="board-explorer-container">
      <div className="explorer-header">
        <div className="explorer-title">
          <Database size={24} color="#38bdf8" />
          <div>
            <h2>Monday.com Board Data Explorer</h2>
            <p>Read-only synchronized view of Deals (346 items) and Work Orders (29 items) boards.</p>
          </div>
        </div>

        <div className="explorer-tabs">
          <button 
            className={`tab-btn ${activeBoard === 'deals' ? 'active' : ''}`}
            onClick={() => setActiveBoard('deals')}
          >
            Deals Board ({deals.length})
          </button>
          <button 
            className={`tab-btn ${activeBoard === 'workOrders' ? 'active' : ''}`}
            onClick={() => setActiveBoard('workOrders')}
          >
            Work Orders Board ({workOrders.length})
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="explorer-filter-bar">
        <div className="search-box">
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search deals, clients, or work orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sector-filter-dropdown">
          <Filter size={16} color="#94a3b8" />
          <select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}>
            {sectors.map((sec, i) => (
              <option key={i} value={sec}>{sec === 'ALL' ? 'All Sectors' : sec}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive-wrapper">
        <table className="explorer-table">
          <thead>
            {activeBoard === 'deals' ? (
              <tr>
                <th>Deal Name</th>
                <th>Client Code</th>
                <th>Sector</th>
                <th>Deal Stage</th>
                <th>Probability</th>
                <th>Deal Value</th>
                <th>Status</th>
                <th>Close Date</th>
              </tr>
            ) : (
              <tr>
                <th>Work Order / Deal</th>
                <th>Customer</th>
                <th>Nature of Work</th>
                <th>Sector</th>
                <th>Execution Status</th>
                <th>Contract Amount</th>
                <th>Billed Value</th>
                <th>Delivery Date</th>
              </tr>
            )}
          </thead>
          <tbody>
            {filteredItems.slice(0, 25).map((item, idx) => (
              <tr key={idx}>
                {activeBoard === 'deals' ? (
                  <>
                    <td><strong className="text-sky">{item.dealName}</strong></td>
                    <td><code>{item.clientCode}</code></td>
                    <td><span className="sector-badge">{item.sector}</span></td>
                    <td>{item.stage}</td>
                    <td>
                      <span className={`prob-badge ${item.closureProbability.toLowerCase()}`}>
                        {item.closureProbability}
                      </span>
                    </td>
                    <td><strong>{formatMoney(item.value)}</strong></td>
                    <td><span className="status-pill">{item.status}</span></td>
                    <td>{item.closeDate || 'Tentative'}</td>
                  </>
                ) : (
                  <>
                    <td><strong className="text-sky">{item.dealName}</strong></td>
                    <td><code>{item.customerCode}</code></td>
                    <td>{item.natureOfWork}</td>
                    <td><span className="sector-badge">{item.sector}</span></td>
                    <td>
                      <span className={`status-pill ${item.executionStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                        {item.executionStatus}
                      </span>
                    </td>
                    <td><strong>{formatMoney(item.amount)}</strong></td>
                    <td>{formatMoney(item.billed)}</td>
                    <td>{item.deliveryDate || item.probableEnd || 'TBD'}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
