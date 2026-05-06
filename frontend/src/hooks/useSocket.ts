import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const useSocket = (projectId?: string) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('🔌 Connected to ScrumHub Real-time Engine');
      if (projectId) {
        newSocket.emit('join-project', projectId);
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, [projectId]);

  return socket;
};
