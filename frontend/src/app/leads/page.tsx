'use client';

import { useState } from 'react';
import styles from './leads.module.css';
import { leads } from '@/data/mockData';

const stages = ['all', 'discovered', 'qualified', 'engaged', 'onboarding', 'converted'] as const;

function ScoreCircle({ score }: { score: number }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#f43f5e';

  return (
    <div className={styles.scoreCircle}>
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 36 36)"
          className={styles.scoreRing}
        />
      </svg>
      <span className={styles.scoreValue} style={{ color }}>{score}</span>
    </div>
  );
}

export default function LeadsPage() {
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [expandedReasons, setExpandedReasons] = useState<Set<string>>(new Set());

  const filteredLeads = leads.filter((lead) => {
    if (selectedStage !== 'all' && lead.stage !== selectedStage) return false;
    if (lead.score < minScore) return false;
    if (searchQuery && !lead.name.toLowerCase().includes(searchQuery.toLowerCase()) && !lead.city.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const toggleReasoning = (id: string) => {
    setExpandedReasons((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className={styles.leadsPage}>
      {/* Header */}
      <div className="page-header">
        <div className={styles.headerRow}>
          <div>
            <h1><span className="gradient-text">Lead Pipeline</span></h1>
            <p>{filteredLeads.length} leads {selectedStage !== 'all' ? `in ${selectedStage}` : 'total'}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div id="lead-filters" className={`glass-card ${styles.filterBar}`}>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Stage</label>
          <select
            id="filter-stage"
            className="input-field"
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
          >
            {stages.map((s) => (
              <option key={s} value={s}>{s === 'all' ? 'All Stages' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Min Score: {minScore}</label>
          <input
            id="filter-score"
            type="range"
            min="0"
            max="100"
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className={styles.rangeSlider}
          />
        </div>

        <div className={styles.filterGroup} style={{ flex: 1 }}>
          <label className={styles.filterLabel}>Search</label>
          <input
            id="filter-search"
            type="text"
            className="input-field"
            placeholder="Search by name or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Lead Grid */}
      <div className="lead-grid">
        {filteredLeads.map((lead, idx) => (
          <div
            key={lead.id}
            id={`lead-card-${lead.id}`}
            className={`glass-card ${styles.leadCard} animate-slideUp stagger-${(idx % 12) + 1}`}
            style={{ opacity: 0 }}
          >
            {/* Card Header */}
            <div className={styles.cardHeader}>
              <div className={styles.leadInfo}>
                <h3 className={styles.leadName}>{lead.name}</h3>
                <span className={styles.leadCity}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {lead.city}
                </span>
              </div>
              <ScoreCircle score={lead.score} />
            </div>

            {/* Stage Badge */}
            <div className={styles.badgeRow}>
              <span className={`badge badge-${lead.stage}`}>{lead.stage}</span>
              <span className={styles.timeAgo}>{lead.lastActivity}</span>
            </div>

            {/* Key Signals */}
            <div className={styles.signals}>
              <div className={styles.signalRow}>
                <span className={styles.signalIcon}>💼</span>
                <span>{lead.occupation} · {lead.income}</span>
              </div>
              {lead.signals.slice(0, 2).map((signal, i) => (
                <div key={i} className={styles.signalRow}>
                  <span className={styles.signalIcon}>⚡</span>
                  <span>{signal}</span>
                </div>
              ))}
              <div className={styles.signalRow}>
                <span className={styles.signalIcon}>🎯</span>
                <span>{lead.productInterest.join(', ')}</span>
              </div>
            </div>

            {/* AI Reasoning */}
            <div className={styles.reasoningSection}>
              <button
                id={`reasoning-toggle-${lead.id}`}
                className={styles.reasoningToggle}
                onClick={() => toggleReasoning(lead.id)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4" />
                  <path d="M12 8h.01" />
                </svg>
                AI Reasoning
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={expandedReasons.has(lead.id) ? styles.chevronUp : styles.chevronDown}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {expandedReasons.has(lead.id) && (
                <div className={styles.reasoningContent}>
                  <p>{lead.aiReasoning}</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className={styles.cardActions}>
              <button id={`engage-${lead.id}`} className="btn btn-primary" style={{ flex: 1, fontSize: '0.8rem', padding: '8px 14px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Engage
              </button>
              <button id={`view-${lead.id}`} className="btn btn-secondary" style={{ flex: 1, fontSize: '0.8rem', padding: '8px 14px' }}>
                View Profile
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredLeads.length === 0 && (
        <div className={styles.emptyState}>
          <p>No leads match your filters</p>
        </div>
      )}
    </div>
  );
}
