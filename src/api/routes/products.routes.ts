import { Router } from 'express';
import type { Request, Response } from 'express';
import { productsStore } from '../store/index.js';
import { pricingService } from '../services/pricing.service.js';
import {
  createProductSchema,
  updateProductSchema,
  validate,
} from '../services/validation.service.js';

export const productsRouter = Router();

productsRouter.get('/', (req: Request, res: Response) => {
  const { categoryId, search } = req.query;
  if (search && typeof search === 'string') {
    return res.json(productsStore.search(search));
  }
  res.json(productsStore.findAll(categoryId as string | undefined));
});

productsRouter.get('/:id', (req: Request, res: Response) => {
  const product = productsStore.findById(req.params['id']!);
  if (!product) return res.status(404).json({ error: 'Produto não encontrado' });
  return res.json(product);
});

productsRouter.get('/:id/pricing', (req: Request, res: Response) => {
  const product = productsStore.findById(req.params['id']!);
  if (!product) return res.status(404).json({ error: 'Produto não encontrado' });
  const pricing = pricingService.calculate({
    recipe: product.recipe,
    yieldQuantity: product.yieldQuantity,
    markupPercentage: product.markupPercentage,
    laborCost: product.laborCost,
    overheadCost: product.overheadCost,
  });
  return res.json(pricing);
});

productsRouter.post('/', (req: Request, res: Response) => {
  try {
    const dto = validate(createProductSchema, req.body);
    const product = productsStore.create(dto);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

productsRouter.post('/recalculate', (_req: Request, res: Response) => {
  productsStore.recalculateAll();
  res.json({ message: 'Todos os preços foram recalculados' });
});

productsRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const dto = validate(updateProductSchema, req.body);
    const product = productsStore.update(req.params['id']!, dto);
    if (!product) return res.status(404).json({ error: 'Produto não encontrado' });
    return res.json(product);
  } catch (err) {
    return res.status(400).json({ error: String(err) });
  }
});

productsRouter.delete('/:id', (req: Request, res: Response) => {
  const deleted = productsStore.delete(req.params['id']!);
  if (!deleted) return res.status(404).json({ error: 'Produto não encontrado' });
  return res.status(204).send();
});
