import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { Category } from '../types';

export const categoriesRouter = Router();

// GET /api/categories
categoriesRouter.get('/', (_req: Request, res: Response) => {
  const rows = db.all<Category>('SELECT * FROM categories ORDER BY name');
  res.json(rows);
});

// GET /api/categories/:id
categoriesRouter.get('/:id', (req: Request, res: Response) => {
  const row = db.get<Category>('SELECT * FROM categories WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Categoría no encontrada' });
  return res.json(row);
});

// POST /api/categories
categoriesRouter.post('/', (req: Request, res: Response) => {
  const { name } = req.body as { name: string };
  if (!name?.trim()) return res.status(400).json({ error: 'El campo "name" es requerido' });

  try {
    const result = db.run('INSERT INTO categories (name) VALUES (?)', [name.trim()]);
    const created = db.get<Category>('SELECT * FROM categories WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json(created);
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });
    }
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE /api/categories/:id
categoriesRouter.delete('/:id', (req: Request, res: Response) => {
  const inUse = db.get<{ c: number }>('SELECT COUNT(*) as c FROM products WHERE category_id = ?', [req.params.id]);
  if (inUse && inUse.c > 0) {
    return res.status(409).json({ error: 'No se puede eliminar una categoría con productos asociados' });
  }
  const result = db.run('DELETE FROM categories WHERE id = ?', [req.params.id]);
  if (result.changes === 0) return res.status(404).json({ error: 'Categoría no encontrada' });
  return res.status(204).send();
});
