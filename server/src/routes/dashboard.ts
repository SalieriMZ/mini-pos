import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { DashboardData } from '../types';

export const dashboardRouter = Router();

const LOW_STOCK_THRESHOLD = 5;

// GET /api/dashboard
dashboardRouter.get('/', (_req: Request, res: Response) => {
  const todayStats = db.get<{ today_sales_count: number; today_total: number }>(`
    SELECT
      COUNT(*)  AS today_sales_count,
      COALESCE(SUM(total), 0) AS today_total
    FROM sales
    WHERE date(created_at) = date('now')
  `);

  const topProducts = db.all<DashboardData['top_products'][number]>(`
    SELECT
      si.product_id,
      p.name,
      SUM(si.quantity) AS total_sold
    FROM sale_items si
    JOIN products p ON p.id = si.product_id
    GROUP BY si.product_id
    ORDER BY total_sold DESC
    LIMIT 5
  `);

  const lowStock = db.all<DashboardData['low_stock'][number]>(`
    SELECT id, name, stock
    FROM products
    WHERE active = 1 AND stock <= ?
    ORDER BY stock ASC
  `, [LOW_STOCK_THRESHOLD]);

  const data: DashboardData = {
    today_sales_count: todayStats?.today_sales_count ?? 0,
    today_total:       todayStats?.today_total ?? 0,
    top_products:      topProducts,
    low_stock:         lowStock,
  };

  res.json(data);
});
