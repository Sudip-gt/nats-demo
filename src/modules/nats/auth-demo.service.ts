
import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthDemoService {

    triggerDemo() {
        console.log('--- Subject-Based Authorization Demo ---');
        console.log('This is a conceptual demonstration of NATS Authorization.');
        console.log('In a real NATS setup, authorization is handled by the NATS server configuration or an auth callout.');

        console.log('\nScenario:');
        console.log('1. Service A has permission to publish to "alerts.>" (all alerts).');
        console.log('2. Service B has permission to subscribe ONLY to "alerts.hello".');

        console.log('\nDemonstration:');
        console.log('If Service A publishes to "alerts.hello":');
        console.log(' -> NATS Server allows the publish.');
        console.log(' -> Service B is subscribed to "alerts.hello", so it RECEIVES the message.');

        console.log('\nIf Service A publishes to "alerts.critical":');
        console.log(' -> NATS Server allows the publish (matches "alerts.>").');
        console.log(' -> Service B tries to subscribe to "alerts.critical" -> REJECTED by NATS Server (Authorization Violation).');
        console.log(' -> Service B matches NO subscription, so it NEVER receives the message.');

        console.log('\nKey Takeaway:');
        console.log('NATS secures the system by strictly enforcing what subjects a client can Publish to or Subscribe to.');
        console.log('This prevents rogue services from listening to sensitive data or injecting malicious messages into restricted streams.');
    }
}
