/**
 * App.jsx — Root Application Component
 *
 * Responsibilities:
 *  1. Fetch historical events on mount (REST API)
 *  2. Subscribe to real-time events via Socket.io
 *  3. Merge & display live feed + sidebar device panel
 *
 * Data flow:
 *   [Edge Devices] → POST /api/events → [Backend] → Socket.io emit →
 *   → useSocket hook → App state → EventFeed + DevicePanel
 */

import React, { useState, useEffect, useCallback } from 'react';
import './index.css';

import useSocket  from './hooks/useSocket';
import StatsBar   from './components/StatsBar';
import EventFeed  from './components/EventFeed';
import DevicePanel from './components/DevicePanel';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
const MAX_LIVE_EVENTS = 100; // Keep feed bounded in memory

function App() {
  const [events, setEvents]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [fetchError, setError]    = useState(null);

  const { socket, isConnected } = useSocket();

  // ── 1. Fetch historical events from REST API ──────────────────────────────
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res  = await fetch(`${API_BASE}/api/events?limit=50`);
      const json = await res.json();
      if (json.success) {
        setEvents(json.data);
      } else {
        setError('Failed to load historical events.');
      }
    } catch (err) {
      setError('Cannot reach backend. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  // ── 2. Subscribe to real-time events via Socket.io ───────────────────────
  useEffect(() => {
    if (!socket) return;

    const handleNewEvent = (newEvent) => {
      setEvents((prev) => {
        // Prepend new event, keep list bounded
        const updated = [newEvent, ...prev];
        return updated.slice(0, MAX_LIVE_EVENTS);
      });
    };

    socket.on('new_event', handleNewEvent);

    // Cleanup listener on socket change or unmount
    return () => { socket.off('new_event', handleNewEvent); };
  }, [socket]);

  return (
    <div className="app-container">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo" aria-hidden="true">🛡️</div>
          <div>
            <div className="header-title">Edge Surveillance System</div>
            <div className="header-subtitle">Distributed IoT · Real-Time · Edge Computing</div>
          </div>
        </div>

        {/* Connection status */}
        <div
          className={`connection-badge ${isConnected ? 'connected' : 'disconnected'}`}
          role="status"
          aria-live="polite"
        >
          <span className={`status-dot ${isConnected ? 'pulse' : ''}`} />
          {isConnected ? 'WebSocket Connected' : 'Disconnected'}
        </div>
      </header>

      {/* ── Stats Row ── */}
      <StatsBar events={events} isConnected={isConnected} />

      {/* ── Error Banner ── */}
      {fetchError && (
        <div
          role="alert"
          style={{
            background: 'rgba(255,56,96,0.1)',
            border: '1px solid rgba(255,56,96,0.3)',
            color: '#ff3860',
            borderRadius: '8px',
            padding: '12px 20px',
            marginBottom: '24px',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span>⚠️</span> {fetchError}
          <button
            onClick={fetchEvents}
            style={{
              marginLeft: 'auto',
              background: 'rgba(255,56,96,0.2)',
              border: '1px solid rgba(255,56,96,0.4)',
              color: '#ff3860',
              borderRadius: '6px',
              padding: '4px 12px',
              cursor: 'pointer',
              fontSize: '0.8rem',
            }}
            id="retry-fetch-btn"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── Main Content ── */}
      <div className="main-grid">

        {/* Left — Live Event Feed */}
        <section className="section-card" aria-label="Live event feed">
          <div className="section-header">
            <h2 className="section-title">
              <span>📡</span> Live Event Feed
            </h2>
            <span className="section-badge">{events.length} events</span>
          </div>
          {loading ? (
            <div className="empty-state">
              <div className="empty-icon" style={{ animation: 'pulse 1s infinite' }}>⏳</div>
              <p className="empty-text">Loading historical events…</p>
            </div>
          ) : (
            <EventFeed events={events} />
          )}
        </section>

        {/* Right — Device Panel */}
        <aside aria-label="Active devices">
          <section className="section-card">
            <div className="section-header">
              <h2 className="section-title">
                <span>📷</span> Active Devices
              </h2>
              <span className="section-badge">
                {new Set(events.map((e) => e.device_id)).size} online
              </span>
            </div>
            <DevicePanel events={events} />
          </section>
        </aside>

      </div>
    </div>
  );
}

export default App;
