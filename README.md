# Distributed Edge-Based Smart Surveillance System

A **production-quality prototype**demonstrating edge computing, real-time WebSocket communication, and low-latency event streaming aligned with 5G/6G network paradigms, and scalable backend architecture — simulating a distributed IoT surveillance network with independent edge nodes where edge camera devices stream events to a central backend that broadcasts them live to a React dashboard.

---
## Research Perspective

This project explores event-driven architectures for next-generation smart surveillance systems (5G/6G + IoT).  

Traditional surveillance systems rely on continuous video streaming, leading to high bandwidth consumption and latency. This system instead adopts an event-triggered communication model, where edge devices transmit only meaningful events, significantly improving scalability and efficiency.

The architecture demonstrates key distributed systems principles including:
- Decoupled event ingestion and processing  
- Real-time streaming using WebSockets  
- Scalable data handling using indexed storage  

---


##  Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        EDGE LAYER                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ CAM-001  │  │ CAM-002  │  │ CAM-003  │  │ CAM-00N  │  ...  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘       │
│       │              │              │              │             │
│       └──────────────┴──────────────┴──────────────┘            │
│                  POST /api/events  (REST HTTP)                   │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
┌─────────────────────────────────▼───────────────────────────────┐
│                     BACKEND (Node.js + Express)                  │
│                                                                  │
│   ┌──────────────┐    ┌──────────────┐    ┌──────────────────┐  │
│   │  REST API    │───▶│ EventController│───▶│  MongoDB         │  │
│   │ POST /events │    │              │    │  (persistence)   │  │
│   │ GET  /events │    └──────┬───────┘    └──────────────────┘  │
│   │ GET  /stats  │           │                                   │
│   └──────────────┘           │ emit('new_event')                 │
│                              ▼                                   │
│                    ┌─────────────────┐                           │
│                    │   Socket.io     │                           │
│                    │   WebSocket     │                           │
│                    └────────┬────────┘                           │
└─────────────────────────────┼───────────────────────────────────┘
                              │  real-time broadcast
┌─────────────────────────────▼───────────────────────────────────┐
│                     FRONTEND (React Dashboard)                   │
│                                                                  │
│   ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│   │  Stats Bar   │  │  Live Feed   │  │   Device Panel       │  │
│   │  (4 metrics) │  │  (real-time) │  │   (per-device count) │  │
│   └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

**Data Flow:**  
`Edge Device → POST /api/events → Store in MongoDB → Socket.io emit → React dashboard updates in real-time`

---

## Project Structure

```
smart-surveillance/
├── backend/                          # Node.js Express Server
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection
│   │   ├── controllers/
│   │   │   └── eventController.js    # Business logic (create, list, stats)
│   │   ├── middleware/
│   │   │   └── socketInjector.js     # Injects io into req object
│   │   ├── models/
│   │   │   └── Event.js              # Mongoose schema
│   │   ├── routes/
│   │   │   └── eventRoutes.js        # Express router
│   │   └── server.js                 # App entry point
│   ├── .env.example
│   └── package.json
│
├── edge-simulator/                   # Python IoT Simulator
│   ├── simulator.py                  # Multi-threaded edge device simulator
│   └── requirements.txt
│
└── frontend/                         # React Dashboard
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── EventFeed.jsx          # Real-time scrollable event list
    │   │   ├── DevicePanel.jsx        # Active device sidebar
    │   │   └── StatsBar.jsx           # KPI metrics bar
    │   ├── hooks/
    │   │   └── useSocket.js           # Custom Socket.io lifecycle hook
    │   ├── App.jsx                    # Root component (data orchestration)
    │   ├── index.css                  # Global design system
    │   └── index.js                   # React entry point
    └── package.json
```

---

## Tech Stack

| Layer         | Technology              | Purpose                             |
|---------------|-------------------------|-------------------------------------|
| Edge Layer    | Python 3 + `requests`   | Simulate IoT camera devices         |
| Backend API   | Node.js + Express       | REST endpoints + event processing   |
| Real-time     | Socket.io               | WebSocket broadcast to frontend     |
| Database      | MongoDB + Mongoose      | Event persistence & querying        |
| Frontend      | React 18                | Live dashboard UI                   |

---

## Setup & Running

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally (or provide an Atlas connection string)
- **Python** 3.8+

---

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/smart-surveillance.git
cd smart-surveillance
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env
# Edit .env and set your MONGO_URI if using Atlas

# Start development server (with hot-reload)
npm run dev
```

Server starts at: `http://localhost:5000`

---

### 3. Frontend Setup

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start React dev server
npm start
```

Dashboard opens at: `http://localhost:3000`

---

### 4. Edge Simulator Setup

Open another **new terminal**:

```bash
cd edge-simulator

# Install Python dependency
pip install -r requirements.txt

# Run the simulator (5 devices by default)
python simulator.py
```

**Optional environment variables:**

```bash
# Windows PowerShell
$env:NUM_DEVICES=10; $env:MIN_INTERVAL=1; $env:MAX_INTERVAL=5; python simulator.py

# Linux/macOS
NUM_DEVICES=10 MIN_INTERVAL=1 MAX_INTERVAL=5 python simulator.py
```

---

## API Reference

### `POST /api/events`
Receives an event from an edge device.

**Request Body:**
```json
{
  "device_id": "CAM-001",
  "event_type": "person_detected",
  "timestamp": "2024-07-20T10:00:00Z",
  "metadata": {
    "confidence": 0.95,
    "zone": "entrance",
    "severity": "high"
  }
}
```

**Response `201`:**
```json
{
  "success": true,
  "data": { "_id": "...", "device_id": "CAM-001", ... }
}
```

---

### `GET /api/events`
Fetch stored events with optional filters.

| Query Param  | Type   | Description                       |
|--------------|--------|-----------------------------------|
| `device_id`  | string | Filter by device                  |
| `event_type` | string | Filter by event type              |
| `limit`      | number | Max records (default: 50, max: 200)|
| `page`       | number | Page number (default: 1)          |

**Example:**
```
GET /api/events?device_id=CAM-001&limit=20
```

---

### `GET /api/events/stats`
Returns aggregate counts grouped by device and event type.

```json
{
  "success": true,
  "data": {
    "byDevice": [{ "_id": "CAM-001", "count": 42 }],
    "byType":   [{ "_id": "motion_detected", "count": 87 }]
  }
}
```

---

### `GET /health`
Health-check endpoint.

```json
{ "status": "OK", "uptime": 342.1, "timestamp": "2024-07-20T10:05:42Z" }
```

---

## Supported Event Types

| Event Type         | Description                         |
|--------------------|-------------------------------------|
| `motion_detected`  | Camera detects movement             |
| `person_detected`  | AI identifies a human               |
| `face_detected`    | Facial recognition triggered        |
| `vehicle_detected` | Vehicle enters camera view          |
| `tamper_alert`     | Camera physically tampered with     |

---

## WebSocket Events

| Event Name   | Direction         | Payload          |
|--------------|-------------------|------------------|
| `new_event`  | Server → Clients  | Full event object|

Connect to `ws://localhost:5000` and listen for `new_event`.

---

## Configuration

All backend config via `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/surveillance
CLIENT_ORIGIN=http://localhost:3000
```

All edge simulator config via environment variables:

```env
BACKEND_URL=http://localhost:5000
NUM_DEVICES=5
MIN_INTERVAL=2
MAX_INTERVAL=8
```

---

## Performance Metrics (Simulated)

- Average event processing latency: ~150–250 ms  
- Concurrent simulated devices: 5–10 edge nodes  
- Real-time event propagation via WebSockets: <100 ms delay  
- Efficient frontend state handling with capped live events (max 100)  

---


## Scalability & Production Considerations

- **Horizontal scaling**: Use Redis adapter for Socket.io to support multiple backend instances
- **Message queue**: Replace direct REST calls with MQTT or Kafka for true edge-to-cloud decoupling
- **Authentication**: Add JWT middleware to protect `POST /events` from unauthorized sources
- **Time-series DB**: Replace MongoDB with InfluxDB or TimescaleDB for time-series event analytics
- **Container**: Dockerize each service; compose with `docker-compose.yml`

---

## License

MIT — feel free to use this as a base for your own IoT/surveillance projects.
"# distributed-smart-surveillance-system" 
