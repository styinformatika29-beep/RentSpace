import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RentalOrder } from '../cart/rental-order.entity';
import { User } from '../auth/entities/user.entity';
import { AdminController } from './admin.controller';
@Module({ imports: [TypeOrmModule.forFeature([RentalOrder, User])], controllers: [AdminController] })
export class AdminModule {}
