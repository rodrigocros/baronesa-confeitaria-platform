import { z } from 'zod';

export const ingredientUnitSchema = z.enum([
  'g', 'kg', 'ml', 'l', 'un', 'colher_sopa', 'colher_cha', 'xicara',
]);

export const createIngredientSchema = z.object({
  name: z.string().min(2).max(100),
  unit: ingredientUnitSchema,
  unitCost: z.number().positive(),
  supplierId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  stock: z.number().nonnegative().optional(),
  minimumStock: z.number().nonnegative().optional(),
});

export const updateIngredientSchema = createIngredientSchema.partial().extend({
  active: z.boolean().optional(),
});

export const recipeItemSchema = z.object({
  ingredientId: z.string().uuid(),
  quantity: z.number().positive(),
  note: z.string().max(200).optional(),
});

export const createProductSchema = z.object({
  name: z.string().min(2).max(150),
  description: z.string().max(500).optional(),
  categoryId: z.string().uuid().optional(),
  recipe: z.array(recipeItemSchema).min(1),
  yieldQuantity: z.number().positive(),
  yieldUnit: z.string().min(1).max(50),
  markupPercentage: z.number().min(0).max(1000),
  laborCost: z.number().nonnegative().optional(),
  overheadCost: z.number().nonnegative().optional(),
});

export const updateProductSchema = createProductSchema.partial().extend({
  active: z.boolean().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(300).optional(),
  type: z.enum(['ingredient', 'product']),
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  active: z.boolean().optional(),
});

export const createFornecedorSchema = z.object({
  name: z.string().min(2).max(100),
  cnpj: z.string().max(20).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().max(100).optional(),
});

export const updateFornecedorSchema = createFornecedorSchema.partial().extend({
  active: z.boolean().optional(),
});

export function validate<T>(schema: z.ZodType<T>, data: unknown): T {
  return schema.parse(data);
}
