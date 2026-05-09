import { Router } from 'express';
import type { Request, Response } from 'express';
import { fornecedoresStore } from '../store/index.js';
import {
  createFornecedorSchema,
  updateFornecedorSchema,
  validate,
} from '../services/validation.service.js';

export const fornecedoresRouter = Router();

fornecedoresRouter.get('/', (_req: Request, res: Response) => {
  res.json(fornecedoresStore.findAll());
});

fornecedoresRouter.get('/:id', (req: Request, res: Response) => {
  const fornecedor = fornecedoresStore.findById(req.params['id']!);
  if (!fornecedor) return res.status(404).json({ error: 'Fornecedor não encontrado' });
  return res.json(fornecedor);
});

fornecedoresRouter.post('/', (req: Request, res: Response) => {
  try {
    const dto = validate(createFornecedorSchema, req.body);
    const fornecedor = fornecedoresStore.create(dto);
    res.status(201).json(fornecedor);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

fornecedoresRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const dto = validate(updateFornecedorSchema, req.body);
    const fornecedor = fornecedoresStore.update(req.params['id']!, dto);
    if (!fornecedor) return res.status(404).json({ error: 'Fornecedor não encontrado' });
    return res.json(fornecedor);
  } catch (err) {
    return res.status(400).json({ error: String(err) });
  }
});

fornecedoresRouter.delete('/:id', (req: Request, res: Response) => {
  const deleted = fornecedoresStore.delete(req.params['id']!);
  if (!deleted) return res.status(404).json({ error: 'Fornecedor não encontrado' });
  return res.status(204).send();
});
