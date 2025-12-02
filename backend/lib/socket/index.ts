import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { Message } from '../db/models';

export interface SocketUser {
  userId: string;
  socketId: string;
}

let io: SocketIOServer | null = null;
const connectedUsers = new Map<string, string>(); // userId -> socketId

export function initSocket(server: HTTPServer) {
  io = new SocketIOServer(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:8081',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket: Socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // User authentication and registration
    socket.on('register', (userId: string) => {
      connectedUsers.set(userId, socket.id);
      socket.join(userId); // Join room with userId for direct messaging
      console.log(`User ${userId} registered with socket ${socket.id}`);
    });

    // Join a conversation room
    socket.on('join_room', (roomId: string) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room ${roomId}`);
    });

    // Leave a conversation room
    socket.on('leave_room', (roomId: string) => {
      socket.leave(roomId);
      console.log(`Socket ${socket.id} left room ${roomId}`);
    });

    // Send message
    socket.on('send_message', async (data: {
      roomId: string;
      senderId: string;
      receiverId: string;
      content: string;
      messageId: string;
    }) => {
      try {
        // Emit to the room (both sender and receiver if online)
        io?.to(data.roomId).emit('receive_message', {
          id: data.messageId,
          roomId: data.roomId,
          senderId: data.senderId,
          receiverId: data.receiverId,
          content: data.content,
          createdAt: new Date().toISOString(),
          isRead: false,
        });

        // If receiver is online, emit notification
        const receiverSocketId = connectedUsers.get(data.receiverId);
        if (receiverSocketId) {
          io?.to(receiverSocketId).emit('new_message_notification', {
            roomId: data.roomId,
            senderId: data.senderId,
            content: data.content,
          });
        }

        console.log(`Message sent in room ${data.roomId}`);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('message_error', { error: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing_start', (data: { roomId: string; userId: string }) => {
      socket.to(data.roomId).emit('user_typing', {
        roomId: data.roomId,
        userId: data.userId,
      });
    });

    socket.on('typing_stop', (data: { roomId: string; userId: string }) => {
      socket.to(data.roomId).emit('user_stopped_typing', {
        roomId: data.roomId,
        userId: data.userId,
      });
    });

    // Mark messages as read
    socket.on('mark_read', async (data: { roomId: string; userId: string }) => {
      try {
        await Message.updateMany(
          {
            roomId: data.roomId,
            receiverId: data.userId,
            isRead: false,
          },
          { $set: { isRead: true } }
        );

        // Notify sender that messages were read
        socket.to(data.roomId).emit('messages_read', {
          roomId: data.roomId,
          userId: data.userId,
        });

        console.log(`Messages marked as read in room ${data.roomId}`);
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      // Remove user from connected users
      for (const [userId, socketId] of connectedUsers.entries()) {
        if (socketId === socket.id) {
          connectedUsers.delete(userId);
          console.log(`User ${userId} disconnected`);
          break;
        }
      }
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  console.log('Socket.IO server initialized');
  return io;
}

export function getIO() {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}

export function emitToUser(userId: string, event: string, data: any) {
  const socketId = connectedUsers.get(userId);
  if (socketId && io) {
    io.to(socketId).emit(event, data);
  }
}

export function emitToRoom(roomId: string, event: string, data: any) {
  if (io) {
    io.to(roomId).emit(event, data);
  }
}
