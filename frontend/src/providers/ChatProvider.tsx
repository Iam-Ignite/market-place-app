import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api/trpc';

interface Message {
  id: string;
  roomId: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  isRead: boolean;
}

interface ChatContextValue {
  socket: Socket | null;
  isConnected: boolean;
  sendMessage: (roomId: string, receiverId: string, content: string) => Promise<string | null>;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  markMessagesAsRead: (roomId: string) => void;
  startTyping: (roomId: string) => void;
  stopTyping: (roomId: string) => void;
  onMessage: (callback: (message: Message) => void) => () => void;
  onTyping: (callback: (data: { roomId: string; userId: string }) => void) => () => void;
  onStopTyping: (callback: (data: { roomId: string; userId: string }) => void) => () => void;
  onMessagesRead: (callback: (data: { roomId: string; userId: string }) => void) => () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, token, isAuthenticated } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user || !token) {
      // Disconnect if not authenticated
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    // Get WebSocket URL (same as API URL but with ws protocol)
    const wsUrl = API_URL.replace(/^http/, 'ws').replace(/\/api.*$/, '');

    // Create socket connection
    const newSocket = io(wsUrl, {
      auth: {
        token,
      },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    // Handle connection
    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id);
      setIsConnected(true);
      // Register user
      newSocket.emit('register', user.id);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    // Cleanup on unmount
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [isAuthenticated, user, token]);

  const sendMessage = async (
    roomId: string,
    receiverId: string,
    content: string
  ): Promise<string | null> => {
    if (!socket || !user) return null;

    const messageId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return new Promise((resolve) => {
      socket.emit('send_message', {
        roomId,
        senderId: user.id,
        receiverId,
        content,
        messageId,
      });

      // Return immediately with messageId for optimistic updates
      resolve(messageId);
    });
  };

  const joinRoom = (roomId: string) => {
    if (socket) {
      socket.emit('join_room', roomId);
    }
  };

  const leaveRoom = (roomId: string) => {
    if (socket) {
      socket.emit('leave_room', roomId);
    }
  };

  const markMessagesAsRead = (roomId: string) => {
    if (socket && user) {
      socket.emit('mark_read', { roomId, userId: user.id });
    }
  };

  const startTyping = (roomId: string) => {
    if (socket && user) {
      socket.emit('typing_start', { roomId, userId: user.id });
    }
  };

  const stopTyping = (roomId: string) => {
    if (socket && user) {
      socket.emit('typing_stop', { roomId, userId: user.id });
    }
  };

  const onMessage = (callback: (message: Message) => void) => {
    if (!socket) return () => {};

    socket.on('receive_message', callback);
    return () => {
      socket.off('receive_message', callback);
    };
  };

  const onTyping = (callback: (data: { roomId: string; userId: string }) => void) => {
    if (!socket) return () => {};

    socket.on('user_typing', callback);
    return () => {
      socket.off('user_typing', callback);
    };
  };

  const onStopTyping = (callback: (data: { roomId: string; userId: string }) => void) => {
    if (!socket) return () => {};

    socket.on('user_stopped_typing', callback);
    return () => {
      socket.off('user_stopped_typing', callback);
    };
  };

  const onMessagesRead = (callback: (data: { roomId: string; userId: string }) => void) => {
    if (!socket) return () => {};

    socket.on('messages_read', callback);
    return () => {
      socket.off('messages_read', callback);
    };
  };

  const value: ChatContextValue = {
    socket,
    isConnected,
    sendMessage,
    joinRoom,
    leaveRoom,
    markMessagesAsRead,
    startTyping,
    stopTyping,
    onMessage,
    onTyping,
    onStopTyping,
    onMessagesRead,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
}
