/**
 * DevicePanel.jsx
 *
 * Shows a sidebar list of all active edge devices with event count.
 * Devices are derived from the events list, grouped by device_id.
 */

import React, { useMemo } from 'react';

const DevicePanel = ({ events }) => {
  // Aggregate event counts per device from current events list
  const deviceStats = useMemo(() => {
    const map = {};
    events.forEach(({ device_id }) => {
      map[device_id] = (map[device_id] || 0) + 1;
    });
    // Sort by event count descending
    return Object.entries(map).sort(([, a], [, b]) => b - a);
  }, [events]);

  if (!deviceStats.length) {
    return (
      <div className="empty-state" style={{ padding: '40px 16px' }}>
        <div className="empty-icon">📷</div>
        <p className="empty-text">No devices online yet.</p>
      </div>
    );
  }

  return (
    <div className="device-list" role="list" aria-label="Active devices">
      {deviceStats.map(([deviceId, count]) => (
        <div key={deviceId} className="device-item" role="listitem">
          <span className="device-indicator" aria-label="Online" />
          <span className="device-id">{deviceId}</span>
          <span className="device-count">{count} events</span>
        </div>
      ))}
    </div>
  );
};

export default DevicePanel;
