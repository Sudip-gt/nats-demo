
import { Injectable, OnModuleInit } from '@nestjs/common';
import { NatsConnectionManager } from './nats-connection-manager';
import { StringCodec, NatsConnection, Msg, NatsError } from 'nats';

@Injectable()
export class ReqReplyService implements OnModuleInit {
    constructor(private readonly natsManager: NatsConnectionManager) { }

    async onModuleInit() {
        await this.natsManager.waitForConnection();
        this.setupResponders();
        // Removed auto-trigger to allow manual/CLI execution
    }

    /**
     * NATS Request-Reply Pattern
     * 
     * Responders subscribe to a subject and use m.respond() to send a reply
     * back to the requester's unique inbox subject.
     */
    private setupResponders() {
        console.log('Setting up responders...');
        const nc = this.natsManager.getConnection();
        if (!nc) {
            console.error('ReqReplyService: NATS connection is undefined');
            return;
        }

        const sc = StringCodec();

        // Responder: anu
        (async () => {
            console.log('Responder Anu listening for "greet.anu"');
            for await (const m of nc.subscribe('greet.anu')) {
                m.respond(sc.encode('Hello from Anu!'));
            }
        })();

        // Responder: sammy
        (async () => {
            console.log('Responder Sammy listening for "greet.sammy"');
            for await (const m of nc.subscribe('greet.sammy')) {
                m.respond(sc.encode('Hi there, I am Sammy!'));
            }
        })();

        // Note: No responder is set up for 'greet.bob' to demonstrate timeouts/503s.
    }

    /**
     * NATS Request with Timeout
     * 
     * Requester sends a message and waits for a response.
     * If no one is listening, NATS may return a '503 No Responders' error.
     */
    async triggerDemo() {
        const nc = this.natsManager.getConnection();
        if (!nc) {
            console.error('NATS connection not ready');
            return;
        }
        const sc = StringCodec();

        console.log('--- NATS Request-Reply Demo ---');

        const subjects = ['greet.anu', 'greet.sammy', 'greet.bob'];

        for (const subject of subjects) {
            try {
                console.log(`\nRequesting "${subject}"...`);
                // request() returns a promise that resolves with the response message
                const response = await nc.request(subject, sc.encode(''), { timeout: 1000 });
                console.log(`SUCCESS: Received "${sc.decode(response.data)}"`);
            } catch (err) {
                if (err.code === '503') {
                    console.error(`ERROR: "503 No Responders" for "${subject}". (Service is offline)`);
                } else {
                    console.error(`ERROR: Request to "${subject}" failed:`, err.message);
                }
            }
        }
    }
}
