import { BadRequestException, Body, Controller, Get, Param, ParseIntPipe, Put } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RentalOrder } from '../cart/rental-order.entity';
import { User } from '../auth/entities/user.entity';

@Controller('admin')
export class AdminController {
  constructor(@InjectRepository(RentalOrder) private readonly orders: Repository<RentalOrder>, @InjectRepository(User) private readonly users: Repository<User>) {}
  @Get('orders') ordersList() { return this.orders.find({ relations: { user: true, product: true }, order: { createdAt: 'DESC' } }).then((rows) => rows.map(({ user, ...row }) => ({ ...row, customer: { id: user.id, name: user.name, email: user.email } }))); }
  @Put('orders/:id') async updateOrder(@Param('id', ParseIntPipe) id: number, @Body() body: { status?: string; paymentStatus?: string }) { const order = await this.orders.findOneByOrFail({ id }); if (body.status) order.status = body.status; if (body.paymentStatus) { if (!['Belum dibayar','Menunggu konfirmasi','Lunas','Dikembalikan'].includes(body.paymentStatus)) throw new BadRequestException('Status pembayaran tidak valid'); order.paymentStatus = body.paymentStatus; } return this.orders.save(order); }
  @Get('customers') customersList() { return this.users.find({ select: { id: true, name: true, email: true, role: true, createdAt: true }, order: { createdAt: 'DESC' } }); }
}
