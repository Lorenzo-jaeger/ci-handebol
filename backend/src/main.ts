import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.enableCors({
        origin: (origin, callback) => {
            // Permite qualquer origem localhost em dev
            if (!origin || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
                callback(null, true);
            } else {
                callback(new Error('CORS bloqueado'));
            }
        },
        credentials: true,
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
        }),
    );

    app.setGlobalPrefix('api');

    const port = process.env.PORT || 3001;
    await app.listen(port);
    console.log(`🏐 HandAction API running on http://localhost:${port}/api`);
    console.log(`🚀 GraphQL Playground: http://localhost:${port}/graphql`);
}

bootstrap();
