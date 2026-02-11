
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IteratorService } from './modules/nats/iterator.service';
import { ReqReplyService } from './modules/nats/req-reply.service';
import { AuthDemoService } from './modules/nats/auth-demo.service';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const command = process.argv[2];

    try {
        switch (command) {
            case 'publish': {
                const service = app.get(IteratorService);
                await service.triggerDemo();
                break;
            }
            case 'request': {
                const service = app.get(ReqReplyService);
                await service.triggerDemo();
                break;
            }
            case 'auth': {
                const service = app.get(AuthDemoService);
                await service.triggerDemo();
                break;
            }
            default:
                console.log('Usage: npm run nats:[publish|request|auth]');
                break;
        }
    } catch (err) {
        console.error('Execution failed:', err);
    } finally {
        // Give some time for async operations to complete before closing
        setTimeout(async () => {
            await app.close();
            process.exit(0);
        }, 2000);
    }
}

bootstrap();
