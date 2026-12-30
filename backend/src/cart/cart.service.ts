import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CartItem } from './cart-item.entity';
import { RentalOrder } from './rental-order.entity';
import { User } from '../auth/entities/user.entity';
import { Product } from '../products/product.entity';

@Injectable()
export class CartService {
  constructor(@InjectRepository(CartItem) private readonly carts: Repository<CartItem>, @InjectRepository(User) private readonly users: Repository<User>, @InjectRepository(Product) private readonly products: Repository<Product>, private readonly dataSource: DataSource) {}

  async checkout(userId: number, startDate: string, endDate: string) {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    if (!startDate || !endDate || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) throw new BadRequestException('Pilih tanggal sewa yang valid');
    const items = await this.list(userId);
    if (!items.length) throw new BadRequestException('Keranjang masih kosong');
    const days = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
    return this.dataSource.transaction(async (manager) => {
      const orders: RentalOrder[] = [];
      for (const item of items) {
        const product = await manager.getRepository(Product).findOne({ where: { id: item.product.id }, lock: { mode: 'pessimistic_write' } });
        if (!product || product.stock < item.quantity) throw new BadRequestException(`Stok ${item.product.name} tidak mencukupi`);
        product.stock -= item.quantity;
        await manager.getRepository(Product).save(product);
        const order = manager.getRepository(RentalOrder).create({ user: { id: userId }, product, quantity: item.quantity, startDate, endDate, dailyPrice: Number(product.price), totalPrice: Number(product.price) * item.quantity * days, status: 'Menunggu konfirmasi', paymentStatus: 'Belum dibayar' });
        orders.push(await manager.getRepository(RentalOrder).save(order));
      }
      await manager.getRepository(CartItem).delete({ user: { id: userId } });
      return { message: 'Pesanan berhasil dibuat', orders, total: orders.reduce((sum, order) => sum + Number(order.totalPrice), 0) };
    });
  }

  list(userId: number) { return this.carts.find({ where: { user: { id: userId } }, relations: { product: { category: true } }, order: { createdAt: 'DESC' } }); }

  async add(userId: number, productId: number, quantity = 1) {
    if (!Number.isInteger(quantity) || quantity < 1) throw new BadRequestException('Jumlah harus minimal 1');
    const user = await this.users.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan');
    const product = await this.products.findOne({ where: { id: productId }, relations: { category: true } });
    if (!product) throw new NotFoundException('Produk tidak ditemukan');
    if (quantity > product.stock) throw new BadRequestException('Jumlah melebihi stok tersedia');
    let item = await this.carts.findOne({ where: { user: { id: userId }, product: { id: productId } }, relations: { user: true, product: true } });
    if (item) item.quantity += quantity;
    else item = this.carts.create({ user, product, quantity });
    if (item.quantity > product.stock) throw new BadRequestException('Jumlah di keranjang melebihi stok tersedia');
    await this.carts.save(item);
    return this.carts.findOne({ where: { id: item.id }, relations: { product: { category: true } } });
  }

  async update(userId: number, id: number, quantity: number) {
    const item = await this.carts.findOne({ where: { id, user: { id: userId } }, relations: { product: true } });
    if (!item) throw new NotFoundException('Item keranjang tidak ditemukan');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.product.stock) throw new BadRequestException('Jumlah tidak valid atau melebihi stok');
    item.quantity = quantity; await this.carts.save(item);
    return this.carts.findOne({ where: { id }, relations: { product: { category: true } } });
  }

  async remove(userId: number, id: number) {
    const result = await this.carts.delete({ id, user: { id: userId } });
    if (!result.affected) throw new NotFoundException('Item keranjang tidak ditemukan');
    return { message: 'Item dihapus dari keranjang' };
  }
}
