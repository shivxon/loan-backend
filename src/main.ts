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
      const isLocalDevOrigin =
        !origin || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

      callback(null, isLocalDevOrigin);
    },
    credentials: true,
  });

  await app.listen(port);
}

void bootstrap();
