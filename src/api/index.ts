import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import { ingredientsRouter } from './routes/ingredients.routes.js';
import { productsRouter } from './routes/products.routes.js';
import { categoriesRouter } from './routes/categories.routes.js';
import { deployRouter } from './routes/deploy.routes.js';
import { fornecedoresRouter } from './routes/fornecedores.routes.js';
import { seedDefaultData, ingredientsStore, productsStore, categoriesStore } from './store/index.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const app = express();
const PORT = parseInt(process.env['PORT'] ?? '3001', 10);

const allowedOrigins = (process.env['CORS_ORIGIN'] ?? 'http://localhost:5173').split(',');
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use('/api/ingredients', ingredientsRouter);
app.use('/api/products', productsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/fornecedores', fornecedoresRouter);
app.use('/api/deploy', deployRouter);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    name: 'Baronesa Confeitaria API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/dashboard', (_req, res) => {
  res.json({
    totalIngredients: ingredientsStore.count(),
    totalProducts: productsStore.count(),
    totalCategories: categoriesStore.count(),
    lowStockIngredients: ingredientsStore.findLowStock().length,
  });
});

seedDefaultData();
logger.info('Dados iniciais carregados com sucesso');

app.listen(PORT, () => {
  logger.info(`🍰 Baronesa Confeitaria API rodando na porta ${PORT}`);
  logger.info(`   Health: http://localhost:${PORT}/api/health`);
  logger.info(`   Produtos: http://localhost:${PORT}/api/products`);
  logger.info(`   Ingredientes: http://localhost:${PORT}/api/ingredients`);
});

export default app;
