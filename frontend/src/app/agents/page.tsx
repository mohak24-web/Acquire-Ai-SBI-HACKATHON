'use client';

import styles from './agents.module.css';
import { agentStatuses, taskLogs } from '@/data/mockData';

export default function AgentsPage() {
  const maxActivity = Math.max(...agentStatuses.flatMap((a) => a.activityData));

  return (
    <div className={styles.agentsPage}>
      {/* Page Header */}
      <div className="page-header">
        <h1>
          <span className="gradient-text">Agent Monitor</span>
        </h1>
        <p>Real-time multi-agent orchestration status</p>
      </div>

      {/* Agent Cards */}
      <div className={styles.agentCardsGrid}>
        {agentStatuses.map((agent, idx) => (
          <div
            key={agent.id}
            id={`agent-card-${agent.id}`}
            className={`${styles.agentCard} animate-slideUp stagger-${idx + 1}`}
            style={{ ['--agent-color' as string]: agent.color }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${agent.color}, ${agent.color}88)`, borderRadius: '12px 12px 0 0' }} />

            <div className={styles.agentCardHeader}>
              <span className={styles.agentIcon}>{agent.icon}</span>
              <span className={`${styles.agentStatusDot} ${styles[agent.status]}`} />
            </div>

            <div className={styles.agentName}>{agent.name}</div>
            <div className={styles.agentRole}>{agent.role}</div>

            <div className={styles.agentStats}>
              <div className={styles.agentStat}>
                <span className={styles.agentStatValue} style={{ color: agent.color }}>
                  {agent.tasksToday}
                </span>
                <span className={styles.agentStatLabel}>Tasks Today</span>
              </div>
              <div className={styles.agentStat}>
                <span className={styles.agentStatValue}>{agent.avgResponseTime}</span>
                <span className={styles.agentStatLabel}>Avg Time</span>
              </div>
            </div>

            {/* Mini Sparkline */}
            <div className={styles.sparkline}>
              {agent.activityData.map((val, i) => (
                <div
                  key={i}
                  className={styles.sparkBar}
                  style={{
                    height: `${(val / maxActivity) * 100}%`,
                    background: `linear-gradient(180deg, ${agent.color}, ${agent.color}44)`,
                  }}
                />
              ))}
            </div>

            {agent.currentTask && (
              <div
                className={styles.agentCurrentTask}
                style={{ borderColor: agent.color }}
              >
                {agent.currentTask}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Orchestration Flow */}
      <div className={`${styles.orchestrationSection} animate-slideUp stagger-6`}>
        <h3 className={styles.sectionTitle}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          Agent Orchestration Flow
        </h3>

        <div className={styles.flowDiagram}>
          {/* Input */}
          <div className={styles.flowNode} style={{ borderColor: 'rgba(244, 63, 94, 0.25)', background: 'rgba(244, 63, 94, 0.05)' }}>
            <span className={styles.flowNodeIcon}>📨</span>
            <span className={styles.flowNodeName}>Customer Input</span>
            <span className={styles.flowNodeStatus}>Incoming</span>
          </div>

          <div className={styles.flowArrow}>
            <div className={`${styles.flowArrowLine} ${styles.animated}`} />
          </div>

          {/* Orchestrator */}
          <div className={`${styles.flowNode} ${styles.orchestrator}`}>
            <span className={styles.flowNodeIcon}>🎯</span>
            <span className={styles.flowNodeName}>Orchestrator</span>
            <span className={styles.flowNodeStatus} style={{ color: '#3b82f6' }}>Active</span>
          </div>

          <div className={styles.flowArrow}>
            <div className={`${styles.flowArrowLine} ${styles.animated}`} />
          </div>

          {/* Worker Agents */}
          <div className={styles.flowBranch}>
            <div className={styles.flowRow}>
              {agentStatuses.filter(a => a.name !== 'Orchestrator').map((agent) => (
                <div
                  key={agent.id}
                  className={styles.flowNode}
                  style={{
                    borderColor: `${agent.color}40`,
                    background: `${agent.color}08`,
                  }}
                >
                  <span className={styles.flowNodeIcon}>{agent.icon}</span>
                  <span className={styles.flowNodeName}>{agent.name}</span>
                  <span
                    className={styles.flowNodeStatus}
                    style={{
                      color: agent.status === 'active' ? '#10b981' :
                             agent.status === 'processing' ? '#f59e0b' : '#64748b',
                    }}
                  >
                    {agent.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.flowArrow}>
            <div className={`${styles.flowArrowLine} ${styles.animated}`} />
          </div>

          {/* Output */}
          <div className={styles.flowNode} style={{ borderColor: 'rgba(16, 185, 129, 0.25)', background: 'rgba(16, 185, 129, 0.05)' }}>
            <span className={styles.flowNodeIcon}>✅</span>
            <span className={styles.flowNodeName}>Response</span>
            <span className={styles.flowNodeStatus}>Delivered</span>
          </div>
        </div>
      </div>

      {/* Task Log */}
      <div className={`${styles.taskLogSection} animate-slideUp stagger-7`}>
        <h3 className={styles.sectionTitle}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          Recent Task Log
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table className={styles.taskTable}>
            <thead>
              <tr>
                <th>Agent</th>
                <th>Task</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {taskLogs.map((task) => {
                const agent = agentStatuses.find((a) => a.name === task.agentName);
                return (
                  <tr key={task.id}>
                    <td>
                      <span className={styles.taskAgentBadge} style={{ borderColor: `${agent?.color || '#64748b'}30` }}>
                        <span style={{ color: agent?.color }}>{agent?.icon || '⚙️'}</span>
                        {task.agentName}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-primary)' }}>{task.task}</td>
                    <td>{task.duration}</td>
                    <td>
                      <span className={`${styles.taskStatus} ${
                        task.status === 'completed' ? styles.completed :
                        task.status === 'in-progress' ? styles.inProgress :
                        styles.queued
                      }`}>
                        {task.status === 'completed' ? '✓' :
                         task.status === 'in-progress' ? '⟳' : '○'}{' '}
                        {task.status}
                      </span>
                    </td>
                    <td>{task.timestamp}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
