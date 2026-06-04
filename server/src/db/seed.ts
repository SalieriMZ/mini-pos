import { db, initializeDatabase } from './database';

const CATEGORIES = [
  { id: 1, name: 'Abarrotes' },
  { id: 2, name: 'Lácteos' },
  { id: 3, name: 'Panadería' },
  { id: 4, name: 'Bebidas' },
  { id: 5, name: 'Snacks' },
];

const PRODUCTS = [
  // Abarrotes
  { name: 'Arroz Grado 1 (1 kg)',     price: 1490, stock: 80,  category_id: 1, sku: 'ARR-001' },
  { name: 'Aceite Vegetal (1 L)',      price: 2490, stock: 50,  category_id: 1, sku: 'ACE-001' },
  { name: 'Azúcar Blanca (1 kg)',      price: 1190, stock: 60,  category_id: 1, sku: 'AZU-001' },
  // Lácteos
  { name: 'Leche Entera (1 L)',        price: 990,  stock: 40,  category_id: 2, sku: 'LEC-001' },
  { name: 'Yogurt Natural (165 g)',    price: 690,  stock: 30,  category_id: 2, sku: 'YOG-001' },
  { name: 'Queso Gauda (200 g)',       price: 2190, stock: 5,   category_id: 2, sku: 'QUE-001' },
  // Panadería
  { name: 'Pan Marraqueta (unidad)',   price: 190,  stock: 100, category_id: 3, sku: 'PAN-001' },
  { name: 'Hallulla Grande (unidad)',  price: 230,  stock: 80,  category_id: 3, sku: 'PAN-002' },
  { name: 'Marraqueta Integral (und)', price: 290,  stock: 3,   category_id: 3, sku: 'PAN-003' },
  // Bebidas
  { name: 'Agua Mineral (500 mL)',     price: 790,  stock: 120, category_id: 4, sku: 'BEB-001' },
  { name: 'Bebida Cola (1,5 L)',       price: 1590, stock: 45,  category_id: 4, sku: 'BEB-002' },
  // Snacks
  { name: 'Papas Fritas (140 g)',      price: 1290, stock: 35,  category_id: 5, sku: 'SNK-001' },
];

export function seed(): void {
  initializeDatabase();

  const existing = db.get<{ count: number }>('SELECT COUNT(*) as count FROM products');
  if (existing && existing.count > 0) {
    console.log('Base de datos ya tiene datos. Seed omitido.');
    return;
  }

  db.exec('BEGIN');
  try {
    for (const cat of CATEGORIES) {
      db.run('INSERT OR IGNORE INTO categories (id, name) VALUES (?, ?)', [cat.id, cat.name]);
    }
    for (const prod of PRODUCTS) {
      db.run(
        'INSERT INTO products (name, price, stock, category_id, sku) VALUES (?, ?, ?, ?, ?)',
        [prod.name, prod.price, prod.stock, prod.category_id, prod.sku]
      );
    }
    db.exec('COMMIT');
    console.log(`Seed completado: ${CATEGORIES.length} categorías, ${PRODUCTS.length} productos.`);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
