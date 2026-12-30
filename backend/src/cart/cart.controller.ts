import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RentalOrder } from './rental-order.entity';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private readonly service: CartService, @InjectRepository(RentalOrder) private readonly orders: Repository<RentalOrder>) {}
  @Get('orders') customerOrders(@Query('userId', ParseIntPipe) userId: number) { return this.orders.find({ where: { user: { id: userId } }, relations: { product: { category: true } }, order: { createdAt: 'DESC' } }); }
  @Post('orders/:id/payment') async submitPayment(@Param('id', ParseIntPipe) id: number, @Body() body: { userId: number; method: string }) {
    const allowed = ['QRIS', 'Transfer Bank', 'Bayar di Lokasi'];
    if (!allowed.includes(body.method)) throw new BadRequestException('Metode pembayaran tidak valid');
    const order = await this.orders.findOne({ where: { id, user: { id: Number(body.userId) } } });
    if (!order) throw new BadRequestException('Pesanan tidak ditemukan');
    if (order.paymentStatus === 'Lunas') throw new BadRequestException('Pesanan sudah lunas');
    order.paymentMethod = body.method;
    order.paymentSubmittedAt = new Date();
    order.paymentStatus = 'Menunggu konfirmasi';
    return this.orders.save(order);
  }
  @Post('checkout') checkout(@Body() body: { userId: number; startDate: string; endDate: string }) { return this.service.checkout(Number(body.userId), body.startDate, body.endDate); }
  @Get() list(@Query('userId', ParseIntPipe) userId: number) { return this.service.list(userId); }
  @Post() add(@Body() body: { userId: number; productId: number; quantity?: number }) { return this.service.add(Number(body.userId), Number(body.productId), Number(body.quantity ?? 1)); }
  @Put(':id') update(@Param('id', ParseIntPipe) id: number, @Body() body: { userId: number; quantity: number }) { return this.service.update(Number(body.userId), id, Number(body.quantity)); }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number, @Query('userId', ParseIntPipe) userId: number) { return this.service.remove(userId, id); }
}
