import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { Product, CreateProductBody, UpdateProductBody } from '../types';

export const productsRouter = Router();

// GET /api/products  (with optional ?category_id=&active=)
productsRouter.get('/', (req: Request, res: Response) => {
  let query = `
    SELECT p.*, c.name AS category_name
    FROM products p
    JOIN categories c ON c.id = p.category_id
    WHERE 1=1
  `;
  const params: (string | number)[] = [];

  if (req.query.category_id) {
    query += ' AND p.category_id = ?';
    params.push(Number(req.query.category_id));
  }
  if (req.query.active !== undefined) {
    query += ' AND p.active = ?';
    params.push(Number(req.query.active));
  } else {
    query += ' AND p.active = 1';
  }

  query += ' ORDER BY p.name';
  const rows = db.all<Product>(query, params);
  res.json(rows);
});

// GET /api/products/:id
productsRouter.get('/:id', (req: Request, res: Response) => {
  const row = db.get<Product>(`
    SELECT p.*, c.name AS category_name
    FROM products p
    JOIN categories c ON c.id = p.category_id
    WHERE p.id = ?
  `, [req.params.id]);

  if (!row) return res.status(404).json({ error: 'Producto no encontrado' });
  return res.json(row);
});

// POST /api/products
productsRouter.post('/', (req: Request, res: Response) => {
  const body = req.body as CreateProductBody;

  if (!body.name?.trim()) return res.status(400).json({ error: 'El campo "name" es requerido' });
  if (body.price === undefined || body.price < 0) return res.status(400).json({ error: 'El precio debe ser >= 0' });
  if (body.stock === undefined || body.stock < 0) return res.status(400).json({ error: 'El stock debe ser >= 0' });
  if (!body.category_id) return res.status(400).json({ error: 'El campo "category_id" es requerido' });

  const cat = db.get<{ id: number }>('SELECT id FROM categories WHERE id = ?', [body.category_id]);
  if (!cat) return res.status(400).json({ error: 'Categoría no encontrada' });

  try {
    const result = db.run(
      'INSERT INTO products (name, price, stock, category_id, sku) VALUES (?, ?, ?, ?, ?)',
      [body.name.trim(), Math.round(body.price), body.stock, body.category_id, body.sku?.trim() ?? null]
    );

    const created = db.get<Product>(`
      SELECT p.*, c.name AS category_name
      FROM products p JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
    `, [result.lastInsertRowid]);

    return res.status(201).json(created);
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'El SKU ya está en uso' });
    }
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PATCH /api/products/:id
productsRouter.patch('/:id', (req: Request, res: Response) => {
  const body = req.body as UpdateProductBody;
  const existing = db.get<Product>('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Producto no encontrado' });

  const updates: string[] = [];
  const params: (string | number | null)[] = [];

  if (body.name !== undefined)        { updates.push('name = ?');        params.push(body.name.trim()); }
  if (body.price !== undefined)       { updates.push('price = ?');       params.push(Math.round(body.price)); }
  if (body.stock !== undefined)       { updates.push('stock = ?');       params.push(body.stock); }
  if (body.category_id !== undefined) { updates.push('category_id = ?'); params.push(body.category_id); }
  if (body.sku !== undefined)         { updates.push('sku = ?');         params.push(body.sku?.trim() ?? null); }
  if (body.active !== undefined)      { updates.push('active = ?');      params.push(body.active); }

  if (updates.length === 0) return res.status(400).json({ error: 'No se proporcionaron campos a actualizar' });

  updates.push("updated_at = datetime('now')");
  params.push(req.params.id);

  try {
    db.run(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`, params);
    const updated = db.get<Product>(`
      SELECT p.*, c.name AS category_name
      FROM products p JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
    `, [req.params.id]);
    return res.json(updated);
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'El SKU ya está en uso' });
    }
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE /api/products/:id  (soft delete)
productsRouter.delete('/:id', (req: Request, res: Response) => {
  const result = db.run(
    "UPDATE products SET active = 0, updated_at = datetime('now') WHERE id = ? AND active = 1",
    [req.params.id]
  );
  if (result.changes === 0) return res.status(404).json({ error: 'Producto no encontrado o ya inactivo' });
  return res.status(204).send();
});
