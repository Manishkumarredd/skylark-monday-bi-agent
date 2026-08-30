import React, { useState } from 'react';
import { Send, Bot, User, AlertCircle, ArrowRight, Sparkles, TrendingUp, DollarSign, Clock, ShieldAlert } from 'lucide-react';
import { processBIQuery } from '../services/biAgentEngine.js';

const SUGGESTED_QUERIES = [
  "How's our pipeline looking for energy sector this quarter?",
  "What is our revenue forecast and unweighted vs weighted pipeline?",
  "Which work orders have execution bottlenecks or delays?",
  "Show me top performing sectors by deal value and work order status"
];

export default function ChatAgent({ dataset }) {
  const [inputQuery, setInputQuery] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'agent',
      text: "Hello Founder! I'm your Monday.com Business Intelligence Agent. I've parsed and normalized **346 sales deals** and **29 work order records** from your workspace. Ask me any strategic or operational business question!",
      result: processBIQuery("overview", dataset),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSend = (queryToSend) => {
    const q = queryToSend || inputQuery;
    if (!q.trim()) return;

    const userMessage = {
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMessage]);
    if (!queryToSend) setInputQuery('');
    setIsProcessing(true);

    setTimeout(() => {
      const biResult = processBIQuery(q, dataset);
      const agentMessage = {
        sender: 'agent',
        text: biResult.summary,
        result: biResult,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, agentMessage]);
      setIsProcessing(false);
    }, 400);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-container">
      {/* Suggested Prompts Banner */}
      <div className="suggested-prompts-bar">
        <span className="prompts-label">
          <Sparkles size={16} color="#38bdf8" /> Founder Prompts:
        </span>
        <div className="prompts-scroll">
          {SUGGESTED_QUERIES.map((prompt, idx) => (
            <button key={idx} className="prompt-pill" onClick={() => handleSend(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread Messages */}
      <div className="chat-thread">
        {chatHistory.map((msg, index) => (
          <div key={index} className={`chat-bubble-wrap ${msg.sender}`}>
            <div className="avatar">
              {msg.sender === 'agent' ? <Bot size={20} color="#38bdf8" /> : <User size={20} color="#e2e8f0" />}
            </div>

            <div className="message-box">
              <div className="message-header">
                <span className="sender-name">{msg.sender === 'agent' ? 'Monday BI Agent' : 'Founder'}</span>
                <span className="message-time">{msg.timestamp}</span>
              </div>

              {msg.result && msg.result.queryIntent && (
                <div className="intent-badge">
                  <TrendingUp size={14} />
                  <span>{msg.result.queryIntent}</span>
                </div>
              )}

              <div className="message-text" dangerouslySetInnerHTML={{ 
                __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
              }} />

              {/* KPI Grid if present */}
              {msg.result && msg.result.kpis && (
                <div className="kpi-cards-grid">
                  {msg.result.kpis.map((kpi, kIdx) => (
                    <div key={kIdx} className="kpi-mini-card">
                      <div className="kpi-label">{kpi.label}</div>
                      <div className="kpi-value">{kpi.value}</div>
                      <div className="kpi-sub">{kpi.sub}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Data Table Preview if present */}
              {msg.result && msg.result.tableData && (
                <div className="result-table-wrap">
                  <table className="result-table">
                    <thead>
                      <tr>
                        {msg.result.tableData.headers.map((h, i) => <th key={i}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {msg.result.tableData.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {Object.values(row).map((val, cIdx) => <td key={cIdx}>{val}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Data Resiliency & Quality Caveats */}
              {msg.result && msg.result.caveats && msg.result.caveats.length > 0 && (
                <div className="quality-caveats-box">
                  <div className="caveat-title">
                    <ShieldAlert size={15} color="#f59e0b" /> Data Quality Caveats & Resiliency Notice:
                  </div>
                  <ul>
                    {msg.result.caveats.map((cav, cIdx) => (
                      <li key={cIdx}>{cav}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suggested Follow-Ups */}
              {msg.result && msg.result.suggestedFollowUps && (
                <div className="followup-suggestions">
                  <span className="followup-title">Explore Next:</span>
                  {msg.result.suggestedFollowUps.map((fQuery, fIdx) => (
                    <button key={fIdx} className="followup-btn" onClick={() => handleSend(fQuery)}>
                      <span>{fQuery}</span>
                      <ArrowRight size={13} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="chat-bubble-wrap agent">
            <div className="avatar"><Bot size={20} color="#38bdf8" /></div>
            <div className="message-box thinking">
              <span className="typing-dots">Parsing Monday.com GraphQL schemas & resilient cross-board data...</span>
            </div>
          </div>
        )}
      </div>

      {/* Query Input Box */}
      <div className="chat-input-bar">
        <textarea
          className="chat-textarea"
          placeholder="Ask a business query (e.g. 'How's pipeline looking for energy sector this quarter?')..."
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
        />
        <button className="btn-send" onClick={() => handleSend()} disabled={!inputQuery.trim() || isProcessing}>
          <Send size={18} />
          <span>Ask Agent</span>
        </button>
      </div>
    </div>
  );
}
