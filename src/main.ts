import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env['PORT'] ?? 3000);

  app.setGlobalPrefix('api');
  app.enableCors({
  origin: (
    origin: string | undefined,
    callback: (error: Error | null, allow?: boolean) => void,
  ) => {
    const allowedOrigins = [
      /^http:\/\/(localhost|127\.0\.0\.1):\d+$/,        // local dev
      /^https:\/\/.*\.ngrok-free\.app$/,               // ngrok URLs
      'https://your-frontend-domain.com',              // production frontend
    ];

    // allow requests with no origin (like Postman, curl)
    if (!origin) return callback(null, true);

    const isAllowed = allowedOrigins.some((rule) =>
      typeof rule === 'string' ? rule === origin : rule.test(origin),
    );

    callback(null, isAllowed);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

  await app.listen(port);
}

void bootstrap();
