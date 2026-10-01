import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './redis/redis.module';
import { StorageModule } from './storage/storage.module';
import { MailModule } from './mail/mail.module';
import { WebSocketModule } from './websocket/websocket.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { EventsModule } from './events/events.module';
import { RegistrationsModule } from './registrations/registrations.module';
import { PaymentsModule } from './payments/payments.module';
import { HackathonsModule } from './hackathons/hackathons.module';
import { TeamsModule } from './teams/teams.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { JudgingModule } from './judging/judging.module';
import { CertificatesModule } from './certificates/certificates.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local', '../.env', '../.env.example'],
    }),
    DatabaseModule,
    RedisModule,
    StorageModule,
    MailModule,
    WebSocketModule,
    AuthModule,
    UsersModule,
    OrganizationsModule,
    EventsModule,
    RegistrationsModule,
    PaymentsModule,
    HackathonsModule,
    TeamsModule,
    SubmissionsModule,
    JudgingModule,
    CertificatesModule,
    NotificationsModule,
    AdminModule,
  ],
})
export class AppModule {}
