import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { ThrottlerGuard } from '@nestjs/throttler';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  // Sécurité
  app.use(helmet());
  app.enableCors({
    origin: process.env.CORS_ORIGINS?.split(',') ?? [/localhost:\d+$/],
    credentials: true,
  });

  // Validation DTO
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));


  const port = process.env.PORT ? Number(process.env.PORT) : 8000;

  // Serialize BigInt -> string in all JSON responses
  (BigInt.prototype as any).toJSON = function () {
    return this.toString();
  };

  await app.listen(port);
  console.log(`API ready on http://localhost:${port}`);

  app.enableCors({
    origin: ['http://localhost:5173'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });
  await app.listen(8000);

}
bootstrap();
