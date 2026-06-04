import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { Sale, SaleItem, CreateSaleBody } from '../types';

export const salesRouter = Router();

const IVA_RATE = 0.19;

// GET /api/sales
salesRouter.get('/', (req: Request, res: Response) => {
  const limit  = Math.min(Number(req.query.limit  ?? 50), 200);
  const offset = Number(req.query.offset ?? 0);

  const sales  = db.all<Sale>('SELECT * FROM sales ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]);
  const countRow = db.get<{ c: number }>('SELECT COUNT(*) as c FROM sales');

  res.json({ data: sales, total: countRow?.c ?? 0, limit, offset });
});

// GET /api/sales/:id  (with items)
salesRouter.get('/:id', (req: Request, res: Response) => {
  const sale = db.get<Sale>('SELECT * FROM sales WHERE id = ?', [req.params.id]);
  if (!sale) return res.status(404).json({ error: 'Venta no encontrada' });

  const items = db.all<SaleItem>(`
    SELECT si.*, p.name AS product_name
    FROM sale_items si
    JOIN products p ON p.id = si.product_id
    WHERE si.sale_id = ?
  `, [req.params.id]);

  return res.json({ ...sale, items });
});

// POST /api/sales  — checkout
salesRouter.post('/', (req: Request, res: Response) => {
  const body = req.body as CreateSaleBody;

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return res.status(400).json({ error: 'Se requiere al menos un ítem en la venta' });
  }

  for (const item of body.items) {
    if (!item.product_id || item.quantity <= 0) {
      return res.status(400).json({ error: 'Cada ítem requiere product_id y quantity > 0' });
    }
  }

  db.exec('BEGIN');
  try {
    const saleItems: Array<{ product_id: number; quantity: number; unit_price: number; subtotal: number }> = [];
    let subtotalNeto = 0;

    for (const item of body.items) {
      const product = db.get<{ id: number; name: string; price: number; stock: number }>(
        'SELECT id, name, price, stock FROM products WHERE id = ? AND active = 1',
        [item.product_id]
      );

      if (!product) {
        throw Object.assign(new Error(`Producto ${item.product_id} no encontrado o inactivo`), { status: 404 });
      }
      if (product.stock < item.quantity) {
        throw Object.assign(
          new Error(`Stock insuficiente para "${product.name}" (disponible: ${product.stock})`),
          { status: 409 }
        );
      }

      const lineSubtotal = product.price * item.quantity;
      subtotalNeto += lineSubtotal;
      saleItems.push({ product_id: item.product_id, quantity: item.quantity, unit_price: product.price, subtotal: lineSubtotal });
    }

    const ivaAmount = Math.round(subtotalNeto * IVA_RATE);
    const total     = subtotalNeto + ivaAmount;

    const saleResult = db.run(
      'INSERT INTO sales (subtotal, iva_amount, total) VALUES (?, ?, ?)',
      [subtotalNeto, ivaAmount, total]
    );
    const saleId = saleResult.lastInsertRowid;

    for (const si of saleItems) {
      db.run(
        'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
        [saleId, si.product_id, si.quantity, si.unit_price, si.subtotal]
      );
      db.run(
        "UPDATE products SET stock = stock - ?, updated_at = datetime('now') WHERE id = ?",
        [si.quantity, si.product_id]
      );
    }

    db.exec('COMMIT');

    const sale = db.get<Sale>('SELECT * FROM sales WHERE id = ?', [saleId]);
    return res.status(201).json(sale);
  } catch (err: unknown) {
    db.exec('ROLLBACK');
    if (err instanceof Error) {
      const status = (err as Error & { status?: number }).status ?? 500;
      return res.status(status).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});
