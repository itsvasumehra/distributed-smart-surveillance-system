/**
 * EventFeed.jsx
 *
 * Displays a scrollable, real-time feed of surveillance events.
 * Each event entry shows:
 *  - Event type with a contextual icon
 *  - Device ID, zone, and confidence from metadata
 *  - Severity badge (low / medium / high)
 *  - Human-readable timestamp
 */

import React from 'react';
import { formatDistanceToNow } from 'date-fns';

// Map event types to readable label + emoji
const EVENT_CONFIG = {
  motion_detected:  { label: 'Motion Detected',  icon: '🏃' },
  person_detected:  { label: 'Person Detected',   icon: '🧍' },
  face_detected:    { label: 'Face Detected',     icon: '👤' },
  vehicle_detected: { label: 'Vehicle Detected',  icon: '🚗' },
  tamper_alert:     { label: 'Tamper Alert',      icon: '⚠️' },
};

const EventItem = ({ event }) => {
  const config    = EVENT_CONFIG[event.event_type] || { label: event.event_type, icon: '📡' };
  const severity  = event.metadata?.severity || 'low';
  const zone      = event.metadata?.zone      || 'unknown';
  const conf      = event.metadata?.confidence != null
    ? `${Math.round(event.metadata.confidence * 100)}%`
    : null;

  const timeAgo = formatDistanceToNow(new Date(event.timestamp), { addSuffix: true });

  return (
    <div className="event-item" role="listitem">
      {/* Icon */}
      <div className="event-type-icon" aria-hidden="true">
        {config.icon}
      </div>

      {/* Content */}
      <div className="event-body">
        <div className="event-type-label">{config.label}</div>
        <div className="event-meta">
          <span className="event-device">{event.device_id}</span>
          <span>📍 {zone}</span>
          {conf && <span>🎯 {conf}</span>}
        </div>
      </div>

      {/* Right — severity + time */}
      <div className="event-right">
        <span className={`severity-badge severity-${severity}`}>{severity}</span>
        <span className="event-time">{timeAgo}</span>
      </div>
    </div>
  );
};

const EventFeed = ({ events }) => {
  if (!events.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📡</div>
        <p className="empty-text">
          No events yet.<br />
          Start the edge simulator to see live data.
        </p>
      </div>
    );
  }

  return (
    <div className="live-feed" role="list" aria-label="Live event feed">
      {events.map((evt) => (
        <EventItem key={evt._id || `${evt.device_id}-${evt.timestamp}`} event={evt} />
      ))}
    </div>
  );
};

export default EventFeed;
