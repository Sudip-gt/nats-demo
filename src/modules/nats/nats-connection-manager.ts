
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { connect, NatsConnection, ConnectionOptions } from 'nats';

@Injectable()
export class NatsConnectionManager implements OnModuleInit, OnModuleDestroy {
    private nc: NatsConnection;

    async onModuleInit() {
        await this.connect();
    }

    async onModuleDestroy() {
        await this.close();
    }

    async connect(options: ConnectionOptions = { servers: 'demo.nats.io:4222' }) {
        try {
            this.nc = await connect(options);
            console.log(`Connected to NATS at ${this.nc.getServer()}`);
        } catch (err) {
            console.error('Error connecting to NATS:', err);
        }
    }

    async close() {
        if (this.nc) {
            await this.nc.drain();
            await this.nc.close();
            console.log('NATS connection closed');
        }
    }

    async waitForConnection(): Promise<NatsConnection> {
        if (this.nc) return this.nc;

        return new Promise((resolve) => {
            const interval = setInterval(() => {
                if (this.nc) {
                    clearInterval(interval);
                    resolve(this.nc);
                }
            }, 100);
        });
    }

    getConnection(): NatsConnection {
        return this.nc;
    }
}
