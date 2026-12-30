import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Category } from './categories/category.entity';
import { Product } from './products/product.entity';

const groups = [
  { name: 'Dekorasi', description: 'Perlengkapan dekorasi piknik', items: [['Tenda Piknik Korean',75000,5],['Karpet Piknik Premium',25000,10],['Meja Lipat Piknik',35000,8],['Bantal Piknik Estetik',15000,15],['Keranjang Piknik Rotan',30000,7],['Dekorasi Bunga Artificial',40000,6],['Lampu Hias LED',20000,10],['Alas Piknik Motif Kotak',20000,10],['Paket Dekorasi Romantic',150000,4],['Paket Korean Picnic',200000,4]] },
  { name: 'Busana', description: 'Busana untuk acara dan piknik', items: [['Dress Korean Style',50000,5],['Dress Floral Vintage',55000,5],['Dress Putih Elegant',60000,4],['Outfit Couple Piknik',100000,4],['Cardigan Korean Style',30000,6],['Topi Pantai Estetik',15000,8],['Kemeja Oversize',35000,5],['Rok Vintage',35000,5],['Set Outfit Casual',65000,4],['Dress Pastel Premium',65000,3]] },
  { name: 'Kamera', description: 'Kamera dan perlengkapan dokumentasi', items: [['Kamera DSLR Canon',150000,3],['Kamera Mirrorless Sony',175000,3],['Kamera Fujifilm Instax',100000,4],['Kamera Pocket Digital',75000,4],['Tripod Kamera',25000,6],['Ring Light Portable',30000,5],['Kamera Polaroid',100000,3],['Lensa Kamera Tambahan',50000,3],['Tas Kamera',20000,5],['Paket Kamera dan Tripod',180000,2]] },
];

async function seed() {
  const source = new DataSource({ type: 'mysql', host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT || 3306), username: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME || 'rentspace', entities: [Category, Product], synchronize: true });
  await source.initialize();
  try {
    const categoryRepo = source.getRepository(Category);
    const productRepo = source.getRepository(Product);
    let inserted = 0;
    for (const group of groups) {
      let category = await categoryRepo.findOneBy({ name: group.name });
      if (!category) category = await categoryRepo.save(categoryRepo.create({ name: group.name, description: group.description }));
      for (const [name, price, stock] of group.items) {
        const exists = await productRepo.findOne({ where: { name: String(name), category: { id: category.id } } });
        if (exists) continue;
        const product = productRepo.create();
        product.name = String(name);
        product.price = Number(price);
        product.stock = Number(stock);
        product.category = category;
        await productRepo.save(product);
        inserted++;
      }
    }
    console.log(`Seed selesai. ${inserted} produk baru dimasukkan; gambar dikosongkan untuk upload manual.`);
  } finally { await source.destroy(); }
}
seed().catch((error) => { console.error('Seed produk gagal:', error.message); process.exitCode = 1; });
