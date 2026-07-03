'use client';

import { useEffect, useState } from 'react';
import styles from './dashboard.module.css';
import {
  dashboardStats,
  funnelData,
  dailyConversions,
  recentActivities,
  products,
} from '@/data/mockData';

function AnimatedNumber({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const duration = 1500;
    const steps = 40;
    const increment = target / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      if (step >= steps) {
        setCurrent(target);
        clearInterval(timer);
      } else {
        setCurrent(Math.round(increment * step * 10) / 10);
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [target]);

  const displayValue = Number.isInteger(target) ? Math.round(current).toLocaleString() : current.toFixed(1);
  return <span>{prefix}{displayValue}{suffix}</span>;
}

export default function DashboardPage() {
  const maxConversion = Math.max(...dailyConversions.map((d) => d.value));

  return (
    <div className={styles.dashboard}>
      {/* Page Header */}
      <div className="page-header">
        <h1>
          <span className="gradient-text">Dashboard</span>
        </h1>
        <p>Real-time customer acquisition insights</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {/* Total Leads */}
        <div id="stat-total-leads" className={`glass-card glow-blue ${styles.statCard} animate-slideUp stagger-1`}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Total Leads</span>
            <span className={`${styles.statIcon} ${styles.iconBlue}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>
          </div>
          <div className={styles.statValue}>
            <AnimatedNumber target={dashboardStats.totalLeads.value} />
          </div>
          <div className={`${styles.statChange} ${styles.positive}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            +{dashboardStats.totalLeads.change}% from last month
          </div>
        </div>

        {/* Qualified Leads */}
        <div id="stat-qualified-leads" className={`glass-card glow-purple ${styles.statCard} animate-slideUp stagger-2`}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Qualified Leads</span>
            <span className={`${styles.statIcon} ${styles.iconPurple}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </span>
          </div>
          <div className={styles.statValue}>
            <AnimatedNumber target={dashboardStats.qualifiedLeads.value} />
          </div>
          <div className={`${styles.statChange} ${styles.positive}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            +{dashboardStats.qualifiedLeads.change}% from last month
          </div>
        </div>

        {/* Conversion Rate */}
        <div id="stat-conversion-rate" className={`glass-card glow-emerald ${styles.statCard} animate-slideUp stagger-3`}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Conversion Rate</span>
            <span className={`${styles.statIcon} ${styles.iconEmerald}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
              </svg>
            </span>
          </div>
          <div className={styles.statValue}>
            <AnimatedNumber target={dashboardStats.conversionRate.value} suffix="%" />
          </div>
          <div className={`${styles.statChange} ${styles.positive}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            +{dashboardStats.conversionRate.change}% from last month
          </div>
        </div>

        {/* Active Conversations */}
        <div id="stat-active-convos" className={`glass-card glow-teal ${styles.statCard} animate-slideUp stagger-4`}>
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Active Conversations</span>
            <span className={`${styles.statIcon} ${styles.iconTeal}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
          </div>
          <div className={styles.statValue}>
            <AnimatedNumber target={dashboardStats.activeConversations.value} />
            <span className={styles.liveDot} />
          </div>
          <div className={styles.statChange}>
            <span className={styles.liveLabel}>Live now</span>
          </div>
        </div>
      </div>

      {/* Funnel + Chart */}
      <div className="content-grid" style={{ marginBottom: 24 }}>
        {/* Acquisition Funnel */}
        <div id="acquisition-funnel" className={`glass-card ${styles.funnelCard} animate-slideUp stagger-5`}>
          <h3 className={styles.sectionTitle}>Acquisition Funnel</h3>
          <div className={styles.funnel}>
            {funnelData.map((stage, index) => (
              <div key={stage.stage} className={styles.funnelStage}>
                <div className={styles.funnelBarWrapper}>
                  <div
                    className={styles.funnelBar}
                    style={{
                      width: `${stage.percentage}%`,
                      background: `linear-gradient(90deg, ${stage.color}, ${stage.color}dd)`,
                      animationDelay: `${index * 0.1}s`,
                    }}
                  >
                    <span className={styles.funnelCount}>{stage.count.toLocaleString()}</span>
                  </div>
                </div>
                <div className={styles.funnelLabel}>
                  <span className={styles.funnelStageName}>{stage.stage}</span>
                  <span className={styles.funnelPct}>{stage.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Conversions */}
        <div id="daily-conversions" className={`glass-card ${styles.chartCard} animate-slideUp stagger-6`}>
          <h3 className={styles.sectionTitle}>Daily Conversions</h3>
          <div className={styles.barChart}>
            {dailyConversions.map((day) => (
              <div key={day.day} className={styles.barGroup}>
                <div className={styles.barValue}>{day.value}</div>
                <div className={styles.barTrack}>
                  <div
                    className={styles.bar}
                    style={{ height: `${(day.value / maxConversion) * 100}%` }}
                  />
                </div>
                <div className={styles.barLabel}>{day.day}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity + Products */}
      <div className="content-grid">
        {/* Recent Activity */}
        <div id="recent-activity" className={`glass-card ${styles.activityCard} animate-slideUp stagger-7`}>
          <h3 className={styles.sectionTitle}>Recent Agent Activity</h3>
          <div className={styles.activityFeed}>
            {recentActivities.map((activity) => (
              <div key={activity.id} className={styles.activityItem}>
                <div
                  className={styles.activityAvatar}
                  style={{ background: `linear-gradient(135deg, ${activity.agentColor}, ${activity.agentColor}88)` }}
                >
                  {activity.agentInitials}
                </div>
                <div className={styles.activityContent}>
                  <span className={styles.activityAgent}>{activity.agentName}</span>
                  <span className={styles.activityAction}>{activity.action}</span>
                </div>
                <span className={styles.activityTime}>{activity.timestamp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div id="top-products" className={`glass-card ${styles.productsCard} animate-slideUp stagger-8`}>
          <h3 className={styles.sectionTitle}>Top Recommended Products</h3>
          <div className={styles.productsList}>
            {products.slice(0, 5).map((product, idx) => (
              <div key={product.id} className={styles.productItem}>
                <div className={styles.productRank}>{idx + 1}</div>
                <span className={styles.productIcon}>{product.icon}</span>
                <div className={styles.productInfo}>
                  <span className={styles.productName}>{product.name}</span>
                  <span className={styles.productCategory}>{product.category}</span>
                </div>
                {product.interestRate && (
                  <span className={styles.productRate}>{product.interestRate}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
