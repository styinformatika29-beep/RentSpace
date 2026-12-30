import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { Product } from '../products/product.entity';

@Entity('rental_orders')
export class RentalOrder {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'userId' }) user: User;
  @ManyToOne(() => Product, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'productId' }) product: Product;
  @Column() quantity: number;
  @Column({ type: 'date' }) startDate: string;
  @Column({ type: 'date' }) endDate: string;
  @Column({ type: 'decimal', precision: 12, scale: 2 }) dailyPrice: number;
  @Column({ type: 'decimal', precision: 12, scale: 2 }) totalPrice: number;
  @Column({ default: 'Menunggu konfirmasi' }) status: string;
  @Column({ default: 'Belum dibayar' }) paymentStatus: string;
  @Column({ type: 'varchar', length: 30, nullable: true }) paymentMethod: string;
  @Column({ type: 'datetime', nullable: true }) paymentSubmittedAt: Date;
  @CreateDateColumn() createdAt: Date;
}
