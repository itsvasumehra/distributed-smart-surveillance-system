"""
Edge Device Simulator — smart-surveillance/edge-simulator/simulator.py

Simulates multiple IoT camera devices sending surveillance events
to the backend REST API at randomised intervals.

Architecture context:
  [Edge Devices] → POST /api/events → [Node.js Backend] → [WebSocket] → [Dashboard]

Usage:
  pip install requests
  python simulator.py

Environment variables (optional):
  BACKEND_URL    — base URL of the backend API  (default: http://localhost:5000)
  NUM_DEVICES    — number of simulated cameras   (default: 5)
  MIN_INTERVAL   — min seconds between events    (default: 2)
  MAX_INTERVAL   — max seconds between events    (default: 8)
"""

import os
import time
import random
import threading
import requests
from datetime import datetime, timezone

# ─── Configuration ────────────────────────────────────────────────────────────
BACKEND_URL  = os.getenv("BACKEND_URL", "http://localhost:5000")
API_ENDPOINT = f"{BACKEND_URL}/api/events"
NUM_DEVICES  = int(os.getenv("NUM_DEVICES", 5))
MIN_INTERVAL = float(os.getenv("MIN_INTERVAL", 2))
MAX_INTERVAL = float(os.getenv("MAX_INTERVAL", 8))

# Supported event types (must match backend schema enum)
EVENT_TYPES = [
    "motion_detected",
    "person_detected",
    "face_detected",
    "vehicle_detected",
    "tamper_alert",
]

# Possible camera zones for richer metadata
ZONES = ["entrance", "parking_lot", "lobby", "server_room", "rooftop", "corridor"]

# ─── Device Simulation ────────────────────────────────────────────────────────

def build_event(device_id: str) -> dict:
    """
    Constructs a realistic surveillance event payload.
    Mirrors the JSON body expected by POST /api/events.
    """
    event_type = random.choice(EVENT_TYPES)
    severity   = random.choices(["low", "medium", "high"], weights=[60, 30, 10])[0]
    confidence = round(random.uniform(0.70, 0.99), 2)  # AI model confidence

    return {
        "device_id":  device_id,
        "event_type": event_type,
        "timestamp":  datetime.now(timezone.utc).isoformat(),
        "metadata": {
            "confidence": confidence,
            "zone":       random.choice(ZONES),
            "severity":   severity,
        },
    }


def simulate_device(device_id: str):
    """
    Runs in its own thread, continuously sending events for one edge device.
    Sleeps a random interval between events to mimic real-world unpredictability.
    """
    print(f"🟢 Device started: {device_id}")

    while True:
        payload = build_event(device_id)

        try:
            response = requests.post(API_ENDPOINT, json=payload, timeout=5)

            if response.status_code == 201:
                data = response.json().get("data", {})
                ts   = payload["timestamp"][11:19]  # HH:MM:SS
                print(
                    f"[{ts}] ✅ {device_id} → "
                    f"{payload['event_type']:20s} | "
                    f"zone={payload['metadata']['zone']:12s} | "
                    f"severity={payload['metadata']['severity']:6s} | "
                    f"conf={payload['metadata']['confidence']}"
                )
            else:
                print(f"[{device_id}] ⚠️  Server responded {response.status_code}: {response.text[:80]}")

        except requests.exceptions.ConnectionError:
            print(f"[{device_id}] ❌ Cannot reach backend at {API_ENDPOINT}. Is it running?")
        except requests.exceptions.Timeout:
            print(f"[{device_id}] ⏱️  Request timed out.")
        except Exception as exc:
            print(f"[{device_id}] 💥 Unexpected error: {exc}")

        # Random sleep to simulate real sensor unpredictability
        sleep_time = random.uniform(MIN_INTERVAL, MAX_INTERVAL)
        time.sleep(sleep_time)


# ─── Entry Point ──────────────────────────────────────────────────────────────

def main():
    print("=" * 60)
    print("  Distributed Edge-Based Smart Surveillance Simulator")
    print("=" * 60)
    print(f"  Backend URL : {API_ENDPOINT}")
    print(f"  Devices     : {NUM_DEVICES}")
    print(f"  Interval    : {MIN_INTERVAL}s – {MAX_INTERVAL}s")
    print("=" * 60)
    print()

    threads = []

    for i in range(1, NUM_DEVICES + 1):
        # e.g. CAM-001, CAM-002, ...
        device_id = f"CAM-{i:03d}"
        t = threading.Thread(
            target=simulate_device,
            args=(device_id,),
            daemon=True,     # Thread exits when main program exits
            name=device_id,
        )
        threads.append(t)
        t.start()
        time.sleep(0.5)  # Stagger startup so they don't all fire at once

    print(f"\n🚀 {NUM_DEVICES} edge devices running. Press Ctrl+C to stop.\n")

    try:
        # Keep main thread alive while daemon threads run
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n\n🛑 Simulator stopped by user.")


if __name__ == "__main__":
    main()
