import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { BooksModule } from './modules/books/books.module';
import { NatsModule } from './modules/nats/nats.module';

@Module({
  imports: [AuthModule, UsersModule, BooksModule, NatsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
