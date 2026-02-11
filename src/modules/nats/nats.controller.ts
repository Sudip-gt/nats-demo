
import { Controller, Get, OnModuleInit } from '@nestjs/common';
import { IteratorService } from './iterator.service';
import { ReqReplyService } from './req-reply.service';
import { AuthDemoService } from './auth-demo.service';

@Controller('nats')
export class NatsController {
    constructor(
        private readonly iteratorService: IteratorService,
        private readonly reqReplyService: ReqReplyService,
        private readonly authDemoService: AuthDemoService,
    ) { }

    @Get('publish')
    publishNumbers() {
        this.iteratorService.triggerDemo();
        return 'Iterating numbers... check console';
    }

    @Get('request')
    startRequestReply() {
        this.reqReplyService.triggerDemo();
        return 'Request-reply demo initiated... check console for "No Responders" handling';
    }

    @Get('auth')
    startAuthDemo() {
        this.authDemoService.triggerDemo();
        return 'Auth demo concept explained... check console';
    }
}
