import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env['PORT'] ?? 3000);

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: [
      'http://localhost:4200',
      'http://localhost:35685',
      'http://127.0.0.1:4200',
      'http://127.0.0.1:35685',
    ],
    credentials: true,
  });

  await app.listen(port);
}

void bootstrap();
