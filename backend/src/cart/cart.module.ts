import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartItem } from './cart-item.entity';
import { RentalOrder } from './rental-order.entity';
import { User } from '../auth/entities/user.entity';
import { Product } from '../products/product.entity';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';

@Module({ imports: [TypeOrmModule.forFeature([CartItem, RentalOrder, User, Product])], controllers: [CartController], providers: [CartService] })
export class CartModule {}
