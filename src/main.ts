import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { DemoDataService } from './demo-data.service.js';

const app = await NestFactory.create(AppModule);
await app.get(DemoDataService).load();
await app.listen(process.env.PORT ?? 4100);
