import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './core/database/database.module';
import { RedisModule } from './core/redis/redis.module';
import { StorageModule } from './core/storage/storage.module';
import { MailModule } from './core/mail/mail.module';
import { WebSocketModule } from './core/websocket/websocket.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { EventsModule } from './modules/events/events.module';
import { RegistrationsModule } from './modules/registrations/registrations.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { HackathonsModule } from './modules/hackathons/hackathons.module';
import { TeamsModule } from './modules/teams/teams.module';
import { SubmissionsModule } from './modules/submissions/submissions.module';
import { JudgingModule } from './modules/judging/judging.module';
import { CertificatesModule } from './modules/certificates/certificates.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AdminModule } from './modules/admin/admin.module';
import { HealthController } from './health.controller';

@Module({
  controllers: [HealthController],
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
