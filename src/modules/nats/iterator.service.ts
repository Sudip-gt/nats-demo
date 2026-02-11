
import { Injectable, OnModuleInit } from '@nestjs/common';
import { NatsConnectionManager } from './nats-connection-manager';
import { StringCodec } from 'nats';

@Injectable()
export class IteratorService implements OnModuleInit {
    constructor(private readonly natsManager: NatsConnectionManager) { }

    async onModuleInit() {
        // Wait for connection to be established
        await this.natsManager.waitForConnection();
        this.setupSubscribers();
        // Trigger the demo automatically as requested
        setTimeout(() => this.triggerDemo(), 1000);
    }

    private async setupSubscribers() {
        console.log('Setting up subscribers...');
        const nc = this.natsManager.getConnection();
        if (!nc) {
            console.error('IteratorService: NATS connection is undefined during setupSubscribers');
            return;
        }
        console.log('IteratorService: Connection found, creating subscribers...');

        const sc = StringCodec();
        const subject = 'numbers';
        const queueGroup = 'numbers-queue';

        // Create Subscriber 1
        (async () => {
            console.log('Subscriber 1 started listening on "numbers" (queue: numbers-queue)');
            for await (const m of nc.subscribe(subject, { queue: queueGroup })) {
                const number = parseInt(sc.decode(m.data));
                const letter = String.fromCharCode(65 + number); // 0->A, 1->B...
                console.log(`[Subscriber 1] Received ${number} -> Converted to ${letter}`);
            }
        })();

        // Create Subscriber 2
        (async () => {
            console.log('Subscriber 2 started listening on "numbers" (queue: numbers-queue)');
            for await (const m of nc.subscribe(subject, { queue: queueGroup })) {
                const number = parseInt(sc.decode(m.data));
                const letter = String.fromCharCode(65 + number); // 0->A, 1->B...
                console.log(`[Subscriber 2] Received ${number} -> Converted to ${letter}`);
            }
        })();
    }

    async triggerDemo() {
        const nc = this.natsManager.getConnection();
        if (!nc) {
            console.error('NATS connection not ready');
            return;
        }

        const sc = StringCodec();
        const subject = 'numbers';

        console.log('--- Starting Load-Balanced Task Processing Demo ---');
        console.log('Publishing numbers 0-9 to "numbers" subject...');

        for (let i = 0; i < 10; i++) {
            nc.publish(subject, sc.encode(i.toString()));
        }
    }
}
