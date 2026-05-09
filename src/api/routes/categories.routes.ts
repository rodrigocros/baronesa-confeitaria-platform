import { Router } from 'express';
import type { Request, Response } from 'express';
import { categoriesStore } from '../store/index.js';
import {
  createCategorySchema,
  updateCategorySchema,
  validate,
} from '../services/validation.service.js';
import type { CategoryType } from '../models/category.model.js';

export const categoriesRouter = Router();

categoriesRouter.get('/', (req: Request, res: Response) => {
  const type = req.query['type'] as CategoryType | undefined;
  res.json(categoriesStore.findAll(type));
});

categoriesRouter.get('/:id', (req: Request, res: Response) => {
  const category = categoriesStore.findById(req.params['id']!);
  if (!category) return res.status(404).json({ error: 'Categoria não encontrada' });
  return res.json(category);
});

categoriesRouter.post('/', (req: Request, res: Response) => {
  try {
    const dto = validate(createCategorySchema, req.body);
    const category = categoriesStore.create(dto);
    res.status(201).json(category);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

categoriesRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const dto = validate(updateCategorySchema, req.body);
    const category = categoriesStore.update(req.params['id']!, dto);
    if (!category) return res.status(404).json({ error: 'Categoria não encontrada' });
    return res.json(category);
  } catch (err) {
    return res.status(400).json({ error: String(err) });
  }
});

categoriesRouter.delete('/:id', (req: Request, res: Response) => {
  const deleted = categoriesStore.delete(req.params['id']!);
  if (!deleted) return res.status(404).json({ error: 'Categoria não encontrada' });
  return res.status(204).send();
});
