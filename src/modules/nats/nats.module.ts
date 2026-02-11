
import { Module } from '@nestjs/common';
import { NatsConnectionManager } from './nats-connection-manager';
import { IteratorService } from './iterator.service';
import { ReqReplyService } from './req-reply.service';
import { AuthDemoService } from './auth-demo.service';
import { NatsController } from './nats.controller';

@Module({
    providers: [
        NatsConnectionManager,
        IteratorService,
        ReqReplyService,
        AuthDemoService,
    ],
    controllers: [NatsController],
    exports: [NatsConnectionManager],
})
export class NatsModule { }
