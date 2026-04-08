/**
 * StatsBar.jsx
 *
 * Displays top-line aggregate metrics as card tiles:
 *  - Total events received
 *  - Active devices count
 *  - High severity alerts
 *  - WebSocket connection status
 */

import React, { useMemo } from 'react';

const StatCard = ({ label, value, icon, accentColor }) => (
  <div className="stat-card" style={{ '--accent-color': accentColor }}>
    <span className="stat-icon" aria-hidden="true">{icon}</span>
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
  </div>
);

const StatsBar = ({ events, isConnected }) => {
  const { totalEvents, activeDevices, highAlerts } = useMemo(() => {
    const devices = new Set(events.map((e) => e.device_id));
    const high    = events.filter((e) => e.metadata?.severity === 'high').length;
    return { totalEvents: events.length, activeDevices: devices.size, highAlerts: high };
  }, [events]);

  return (
    <div className="stats-grid" role="region" aria-label="Statistics overview">
      <StatCard
        label="Total Events"
        value={totalEvents}
        icon="📋"
        accentColor="var(--accent-cyan)"
      />
      <StatCard
        label="Active Devices"
        value={activeDevices}
        icon="📷"
        accentColor="var(--accent-green)"
      />
      <StatCard
        label="High Severity"
        value={highAlerts}
        icon="🚨"
        accentColor="var(--accent-red)"
      />
      <StatCard
        label="WebSocket"
        value={isConnected ? 'LIVE' : 'OFF'}
        icon="🔌"
        accentColor={isConnected ? 'var(--accent-green)' : 'var(--accent-red)'}
      />
    </div>
  );
};

export default StatsBar;
