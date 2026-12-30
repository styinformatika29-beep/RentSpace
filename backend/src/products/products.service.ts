
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  // Menampilkan semua produk
  findAll() {
    return this.productsRepository.find({
      relations: {
        category: true,
      },
      order: { id: 'DESC' },
    });
  }

  // Menampilkan produk berdasarkan ID
  async findOne(id: number) {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Produk tidak ditemukan');
    }

    return product;
  }

  // Menambahkan produk
  create(data: Partial<Product>) {
    const product = this.productsRepository.create(data);
    return this.productsRepository.save(product);
  }

  // Mengubah produk
  async update(id: number, data: Partial<Product>) {
    const product = await this.findOne(id);

    Object.assign(product, data);

    return this.productsRepository.save(product);
  }

  // Menghapus produk
  async remove(id: number) {
    const product = await this.findOne(id);
    await this.productsRepository.remove(product);

    return {
      message: 'Produk berhasil dihapus',
    };
  }
}
