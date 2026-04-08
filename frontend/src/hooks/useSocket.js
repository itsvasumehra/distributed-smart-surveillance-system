/**
 * useSocket.js — Custom React hook
 *
 * Manages the Socket.io client connection lifecycle.
 * Connects once on mount, cleans up on unmount.
 *
 * Returns:
 *  - socket       : the Socket.io client instance
 *  - isConnected  : boolean live connection state
 */

import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const useSocket = () => {
  const socketRef   = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initialise socket connection
    const socket = io(BACKEND_URL, {
      transports: ['websocket'], // Prefer WebSocket over polling for lower latency
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('connect',    () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    // Cleanup: disconnect when component using this hook unmounts
    return () => {
      socket.disconnect();
    };
  }, []);

  return { socket: socketRef.current, isConnected };
};

export default useSocket;
