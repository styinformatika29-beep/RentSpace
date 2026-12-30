
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  // Menampilkan semua kategori
  findAll() {
    return this.categoryRepository.find({
      order: { id: 'ASC' },
    });
  }

  // Menampilkan kategori berdasarkan ID
  async findOne(id: number) {
    const category = await this.categoryRepository.findOneBy({ id });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    return category;
  }

  // Menambahkan kategori
  create(data: { name: string; description?: string }) {
    const category = this.categoryRepository.create(data);
    return this.categoryRepository.save(category);
  }

  // Mengubah kategori
  async update(
    id: number,
    data: { name?: string; description?: string },
  ) {
    const category = await this.findOne(id);

    Object.assign(category, data);

    return this.categoryRepository.save(category);
  }

  // Menghapus kategori
  async remove(id: number) {
    const category = await this.findOne(id);

    await this.categoryRepository.remove(category);

    return {
      message: 'Kategori berhasil dihapus',
    };
  }
}
