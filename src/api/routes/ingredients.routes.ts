import { Router } from 'express';
import type { Request, Response } from 'express';
import { ingredientsStore } from '../store/index.js';
import {
  createIngredientSchema,
  updateIngredientSchema,
  validate,
} from '../services/validation.service.js';

export const ingredientsRouter = Router();

ingredientsRouter.get('/', (req: Request, res: Response) => {
  const { categoryId, search } = req.query;
  if (search && typeof search === 'string') {
    return res.json(ingredientsStore.search(search));
  }
  res.json(ingredientsStore.findAll(categoryId as string | undefined));
});

ingredientsRouter.get('/low-stock', (_req: Request, res: Response) => {
  res.json(ingredientsStore.findLowStock());
});

ingredientsRouter.get('/:id', (req: Request, res: Response) => {
  const ingredient = ingredientsStore.findById(req.params['id']!);
  if (!ingredient) return res.status(404).json({ error: 'Ingrediente não encontrado' });
  return res.json(ingredient);
});

ingredientsRouter.post('/', (req: Request, res: Response) => {
  try {
    const dto = validate(createIngredientSchema, req.body);
    const ingredient = ingredientsStore.create(dto);
    res.status(201).json(ingredient);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

ingredientsRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const dto = validate(updateIngredientSchema, req.body);
    const ingredient = ingredientsStore.update(req.params['id']!, dto);
    if (!ingredient) return res.status(404).json({ error: 'Ingrediente não encontrado' });
    return res.json(ingredient);
  } catch (err) {
    return res.status(400).json({ error: String(err) });
  }
});

ingredientsRouter.delete('/:id', (req: Request, res: Response) => {
  const deleted = ingredientsStore.delete(req.params['id']!);
  if (!deleted) return res.status(404).json({ error: 'Ingrediente não encontrado' });
  return res.status(204).send();
});
