import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import helmet from 'helmet';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, { cors: true });

  // Security headers with Helmet
  app.use(
    helmet({
      contentSecurityPolicy: false,
    }),
  );

  // CORS
  const configuredOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const allowedOrigins = Array.from(
    new Set([...configuredOrigins, 'http://localhost:3000', 'http://127.0.0.1:3000']),
  );
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'x-request-id'],
  });

  // Global API route prefix
  app.setGlobalPrefix('api/v1');

  // Global Pipes & Interceptors
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());

  // Swagger Documentation at /api/docs
  const config = new DocumentBuilder()
    .setTitle('Gather Platform API')
    .setDescription('Production Modular Monolith API for Events, Hackathons & SaaS Management')
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('auth', 'Authentication & JWT Token Management')
    .addTag('users', 'User Profiles & Identity')
    .addTag('organizations', 'Organizer Guilds & Communities')
    .addTag('events', 'Event Publishing, Discovery & Ticketing')
    .addTag('registrations', 'Ticket Reservations & QR Pass Desk')
    .addTag('payments', 'Razorpay & Stripe Gateway Processing')
    .addTag('hackathons', 'Hackathon Sprints, Tracks & Rubrics')
    .addTag('teams', 'Team Building & Invites')
    .addTag('submissions', 'Project Deliverables & Repositories')
    .addTag('judging', 'Rubric Evaluation & Scorecards')
    .addTag('certificates', 'Digital Credentials & QR Verification')
    .addTag('notifications', 'In-App Alerts & Notifications')
    .addTag('admin', 'Platform Moderation & Operational GMV')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT) || 5000;
  await app.listen(port, '0.0.0.0');
  logger.log(`Gather Backend server listening on http://localhost:${port}/api/v1`);
  logger.log(`Swagger docs available at http://localhost:${port}/api/docs`);
}

bootstrap();
