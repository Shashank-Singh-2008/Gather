import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/realtime',
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(EventsGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected to WebSocket: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(@ConnectedSocket() client: Socket, @MessageBody() room: string) {
    client.join(room);
    this.logger.log(`Client ${client.id} joined room: ${room}`);
    return { success: true, message: `Joined room ${room}` };
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(@ConnectedSocket() client: Socket, @MessageBody() room: string) {
    client.leave(room);
    return { success: true, message: `Left room ${room}` };
  }

  // Broadcast live leaderboard update
  broadcastLeaderboardUpdate(hackathonId: string, leaderboard: any[]) {
    this.server.to(`hackathon:${hackathonId}`).emit('leaderboard-updated', {
      hackathonId,
      leaderboard,
      timestamp: new Date().toISOString(),
    });
  }

  // Broadcast organizer announcement
  broadcastAnnouncement(channelId: string, announcement: any) {
    this.server.to(channelId).emit('new-announcement', announcement);
  }

  // Broadcast real-time check-in count
  broadcastCheckInUpdate(eventId: string, count: number) {
    this.server.to(`event:${eventId}`).emit('checkin-updated', {
      eventId,
      checkedInCount: count,
    });
  }
}
