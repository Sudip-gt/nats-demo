
import { Injectable, OnModuleInit } from '@nestjs/common';
import { NatsConnectionManager } from './nats-connection-manager';
import { StringCodec, NatsConnection, Msg, NatsError } from 'nats';

@Injectable()
export class ReqReplyService implements OnModuleInit {
    constructor(private readonly natsManager: NatsConnectionManager) { }

    async onModuleInit() {
        await this.natsManager.waitForConnection();
        this.setupResponders();
        // Trigger the demo automatically as requested
        setTimeout(() => this.triggerDemo(), 1000);
    }

    private setupResponders() {
        console.log('Setting up responders...');
        const nc = this.natsManager.getConnection();
        if (!nc) {
            console.error('ReqReplyService: NATS connection is undefined during setupResponders');
            return;
        }
        console.log('ReqReplyService: Connection found, creating responders...');

        const sc = StringCodec();

        // Responder 1: Joe
        (async () => {
            console.log('Responder started for "greet.joe"');
            for await (const m of nc.subscribe('greet.joe')) {
                m.respond(sc.encode('Hello from Joe!'));
            }
        })();

        // Responder 2: Sue
        (async () => {
            console.log('Responder started for "greet.sue"');
            for await (const m of nc.subscribe('greet.sue')) {
                m.respond(sc.encode('Hi there, I am Sue!'));
            }
        })();

        // Responder 3: Bob (Simulating offline - no listener here)
        // Intentionally omitted to demonstrate "no responders"
    }

    async triggerDemo() {
        const nc = this.natsManager.getConnection();
        if (!nc) {
            console.error('NATS connection not ready');
            return;
        }
        const sc = StringCodec();

        console.log('--- Starting Request-Reply with Fault Awareness Demo ---');

        const subjects = ['greet.joe', 'greet.sue', 'greet.bob'];

        for (const subject of subjects) {
            try {
                console.log(`Sending request to "${subject}"...`);
                const response = await nc.request(subject, sc.encode(''), { timeout: 1000 });
                console.log(`Received response from "${subject}": ${sc.decode(response.data)}`);
            } catch (err) {
                if (err.code === '503') {
                    console.error(`Caught "No Responders" error for "${subject}": The service is offline or unreachable.`);
                } else {
                    console.error(`Error requesting "${subject}":`, err.message);
                }
            }
        }
    }
}
