import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { Message, User } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';

// Helper to create consistent room IDs
function createRoomId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}

export const messageRouter = router({
  // Send message
  send: protectedProcedure
    .input(
      z.object({
        receiverId: z.string(),
        content: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const roomId = createRoomId(ctx.user.userId, input.receiverId);

      const message = await Message.create({
        roomId,
        senderId: ctx.user.userId,
        receiverId: input.receiverId,
        content: input.content,
        read: false,
      });

      return {
        id: message._id.toString(),
        roomId: message.roomId,
        content: message.content,
        createdAt: message.createdAt,
      };
    }),

  // Get messages in a room
  getByRoom: protectedProcedure
    .input(
      z.object({
        otherUserId: z.string(),
        limit: z.number().default(50),
        before: z.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const roomId = createRoomId(ctx.user.userId, input.otherUserId);

      const query: any = { roomId };
      if (input.before) {
        query.createdAt = { $lt: input.before };
      }

      const messages = await Message.find(query)
        .sort({ createdAt: -1 })
        .limit(input.limit)
        .populate('senderId', 'name avatar')
        .populate('receiverId', 'name avatar');

      // Mark messages as read
      await Message.updateMany(
        {
          roomId,
          receiverId: ctx.user.userId,
          read: false,
        },
        { $set: { read: true } }
      );

      return messages
        .reverse()
        .map((msg) => ({
          id: msg._id.toString(),
          roomId: msg.roomId,
          sender: {
            id: (msg.senderId as any)._id.toString(),
            name: (msg.senderId as any).name,
            avatar: (msg.senderId as any).avatar,
          },
          receiver: {
            id: (msg.receiverId as any)._id.toString(),
            name: (msg.receiverId as any).name,
            avatar: (msg.receiverId as any).avatar,
          },
          content: msg.content,
          read: msg.read,
          createdAt: msg.createdAt,
        }));
    }),

  // Get all conversations
  getConversations: protectedProcedure.query(async ({ ctx }) => {
    // Find all unique room IDs for this user
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: ctx.user.userId }, { receiverId: ctx.user.userId }],
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$roomId',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [{ $eq: ['$receiverId', ctx.user.userId] }, { $eq: ['$read', false] }],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $sort: { 'lastMessage.createdAt': -1 },
      },
    ]);

    // Populate user details
    const conversations = await Promise.all(
      messages.map(async (conv) => {
        const lastMsg = conv.lastMessage;
        const otherUserId =
          lastMsg.senderId.toString() === ctx.user.userId ? lastMsg.receiverId : lastMsg.senderId;

        const otherUser = await User.findById(otherUserId).select('name avatar');

        return {
          roomId: conv._id,
          otherUser: {
            id: otherUser?._id.toString(),
            name: otherUser?.name,
            avatar: otherUser?.avatar,
          },
          lastMessage: {
            content: lastMsg.content,
            createdAt: lastMsg.createdAt,
            isMine: lastMsg.senderId.toString() === ctx.user.userId,
          },
          unreadCount: conv.unreadCount,
        };
      })
    );

    return conversations;
  }),

  // Get unread count
  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    const count = await Message.countDocuments({
      receiverId: ctx.user.userId,
      read: false,
    });

    return { count };
  }),
});
