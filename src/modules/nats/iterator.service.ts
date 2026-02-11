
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
        // Removed auto-trigger to allow manual/CLI execution
    }

    /**
     * NATS Pub/Sub with Queue Groups (Load Balancing)
     * 
     * In NATS, when multiple subscribers use the same 'queue group' name,
     * the NATS server will load-balance messages between them.
     */
    private async setupSubscribers() {
        console.log('Setting up subscribers...');
        const nc = this.natsManager.getConnection();
        if (!nc) {
            console.error('IteratorService: NATS connection is undefined');
            return;
        }

        const sc = StringCodec();
        const subject = 'numbers';
        const queueGroup = 'numbers-queue'; // Using a queue group enables load balancing

        // Subscriber 1
        (async () => {
            console.log(`Subscriber 1 listening on "${subject}" (Queue Group: ${queueGroup})`);
            const sub = nc.subscribe(subject, { queue: queueGroup });
            for await (const m of sub) {
                const number = parseInt(sc.decode(m.data));
                const letter = String.fromCharCode(65 + number);
                console.log(`[Subscriber 1] Received ${number} -> ${letter}`);
            }
        })();

        // Subscriber 2
        (async () => {
            console.log(`Subscriber 2 listening on "${subject}" (Queue Group: ${queueGroup})`);
            const sub = nc.subscribe(subject, { queue: queueGroup });
            for await (const m of sub) {
                const number = parseInt(sc.decode(m.data));
                const letter = String.fromCharCode(65 + number);
                console.log(`[Subscriber 2] Received ${number} -> ${letter}`);
            }
        })();
    }

    /**
     * Publishes 10 messages to the 'numbers' subject.
     * If queue groups are working, you'll see messages interleaved between Subscriber 1 and 2.
     */
    async triggerDemo() {
        const nc = this.natsManager.getConnection();
        if (!nc) {
            console.error('NATS connection not ready');
            return;
        }

        const sc = StringCodec();
        const subject = 'numbers';

        console.log('--- NATS Load-Balanced Pub/Sub Demo ---');
        console.log(`Publishing 0-9 to "${subject}"...`);

        for (let i = 0; i < 10; i++) {
            nc.publish(subject, sc.encode(i.toString()));
        }
    }
}
