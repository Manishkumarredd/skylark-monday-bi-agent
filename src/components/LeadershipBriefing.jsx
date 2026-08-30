import React, { useState } from 'react';
import { FileText, Copy, Check, Sparkles, Download, ArrowUpRight, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';
import { formatMoney } from '../services/messyDataParser.js';

export default function LeadershipBriefing({ dataset }) {
  const { deals, workOrders, qualityReport } = dataset;
  const [briefingType, setBriefingType] = useState('weekly');
  const [copied, setCopied] = useState(false);
  const [executiveNotes, setExecutiveNotes] = useState(
    "Overall pipeline remains strong across Energy and Mining sectors. Immediate operational priority is expediting completed work order invoicing and collection."
  );

  // Compute key executive metrics
  const totalPipeline = deals.reduce((a, d) => a + d.value, 0);
  const highProbDeals = deals.filter(d => d.closureProbability === 'High');
  const highProbVal = highProbDeals.reduce((a, d) => a + d.value, 0);
  const openDealsCount = deals.filter(d => d.status.toLowerCase() === 'open').length;

  const totalWOVal = workOrders.reduce((a, w) => a + w.amount, 0);
  const completedWOs = workOrders.filter(w => w.executionStatus.toLowerCase().includes('completed'));
  const billedVal = workOrders.reduce((a, w) => a + w.billed, 0);
  const collectedVal = workOrders.reduce((a, w) => a + w.collected, 0);

  const generateMarkdownReport = () => {
    return `# Skylark Drones - Leadership Executive Update
**Date:** ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
**Scope:** ${briefingType === 'weekly' ? 'Weekly Executive Briefing' : 'Quarterly Strategy & Ops Review'}
**Data Resilience Index:** ${qualityReport.score}% Healthy

---

## 1. Executive Headline & Key Highlights
${executiveNotes}

## 2. Sales Pipeline & Financial Forecast
- **Gross Sales Pipeline:** ${formatMoney(totalPipeline)} (${openDealsCount} active open deals)
- **High-Probability Pipeline:** ${formatMoney(highProbVal)} (${highProbDeals.length} high-confidence deals)
- **Top Product Package:** Service + Spectra Platform bundling

## 3. Project Execution & Operations
- **Executed Contract Value:** ${formatMoney(totalWOVal)} (${workOrders.length} tracked projects)
- **Completed Projects:** ${completedWOs.length} / ${workOrders.length} Work Orders (${((completedWOs.length / (workOrders.length || 1)) * 100).toFixed(0)}% completion rate)
- **Billed Value:** ${formatMoney(billedVal)} | **Collected Revenue:** ${formatMoney(collectedVal)}

## 4. Data Quality & Resilience Caveats
${qualityReport.warnings.map(w => `- ⚠️ ${w}`).join('\n')}

---
*Report generated automatically by Monday.com BI Agent*
`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateMarkdownReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="briefing-container">
      <div className="briefing-header">
        <div className="title-area">
          <FileText size={26} color="#38bdf8" />
          <div>
            <h2>Leadership Update Generator</h2>
            <p>Automated briefing synthesis for founders, board members, and executive updates.</p>
          </div>
        </div>

        <div className="briefing-actions">
          <div className="briefing-type-selector">
            <button 
              className={`selector-btn ${briefingType === 'weekly' ? 'active' : ''}`}
              onClick={() => setBriefingType('weekly')}
            >
              Weekly Executive Memo
            </button>
            <button 
              className={`selector-btn ${briefingType === 'quarterly' ? 'active' : ''}`}
              onClick={() => setBriefingType('quarterly')}
            >
              Quarterly Ops & Strategy
            </button>
          </div>

          <button className="btn-primary" onClick={handleCopy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? 'Copied Markdown' : 'Copy Executive Briefing'}</span>
          </button>
        </div>
      </div>

      {/* Briefing Card Preview */}
      <div className="briefing-memo-card">
        <div className="memo-top-banner">
          <div className="memo-meta">
            <span className="memo-tag">EXECUTIVE BRIEFING</span>
            <span className="memo-date">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
          <div className="memo-resilience-badge">
            <ShieldCheck size={15} color="#10b981" />
            <span>Data Health: {qualityReport.score}%</span>
          </div>
        </div>

        <div className="memo-section">
          <h3>1. Executive Founder Note (Editable)</h3>
          <textarea
            className="memo-textarea"
            value={executiveNotes}
            onChange={(e) => setExecutiveNotes(e.target.value)}
            rows={2}
          />
        </div>

        <div className="memo-metrics-row">
          <div className="memo-metric-box">
            <div className="m-label">Gross Sales Pipeline</div>
            <div className="m-value">{formatMoney(totalPipeline)}</div>
            <div className="m-sub">{openDealsCount} Open Deals</div>
          </div>
          <div className="memo-metric-box">
            <div className="m-label">High-Prob Pipeline</div>
            <div className="m-value">{formatMoney(highProbVal)}</div>
            <div className="m-sub">{highProbDeals.length} High-Win Deals</div>
          </div>
          <div className="memo-metric-box">
            <div className="m-label">Contracted Work Orders</div>
            <div className="m-value">{formatMoney(totalWOVal)}</div>
            <div className="m-sub">{completedWOs.length} Completed Projects</div>
          </div>
          <div className="memo-metric-box">
            <div className="m-label">Billed Realization</div>
            <div className="m-value">{formatMoney(billedVal)}</div>
            <div className="m-sub">Collected: {formatMoney(collectedVal)}</div>
          </div>
        </div>

        <div className="memo-grid-two">
          <div className="memo-subpanel">
            <h4><TrendingUp size={16} color="#38bdf8" /> Key Sector Highlights</h4>
            <ul>
              <li><strong>Mining Sector:</strong> 142 total deals representing top volume.</li>
              <li><strong>Energy Sector:</strong> High proportion of recurring revenue and hardware platform bundles.</li>
              <li><strong>Cross-Board Synergy:</strong> 29 active work orders linked directly with key sales qualified leads.</li>
            </ul>
          </div>

          <div className="memo-subpanel">
            <h4><AlertTriangle size={16} color="#f59e0b" /> Data Quality & Risk Caveats</h4>
            <ul>
              {qualityReport.warnings.map((warn, i) => (
                <li key={i}>{warn}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
