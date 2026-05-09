import { v4 as uuidv4 } from 'uuid';
import type {
  Ingredient,
  CreateIngredientDTO,
  UpdateIngredientDTO,
} from '../models/ingredient.model.js';

export class IngredientsStore {
  private readonly store = new Map<string, Ingredient>();

  create(dto: CreateIngredientDTO): Ingredient {
    const now = new Date();
    const ingredient: Ingredient = {
      id: uuidv4(),
      name: dto.name,
      unit: dto.unit,
      unitCost: dto.unitCost,
      supplierId: dto.supplierId,
      categoryId: dto.categoryId,
      stock: dto.stock,
      minimumStock: dto.minimumStock,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    this.store.set(ingredient.id, ingredient);
    return ingredient;
  }

  findById(id: string): Ingredient | undefined {
    return this.store.get(id);
  }

  findAll(categoryId?: string): Ingredient[] {
    const all = Array.from(this.store.values()).filter((i) => i.active);
    return categoryId ? all.filter((i) => i.categoryId === categoryId) : all;
  }

  search(query: string): Ingredient[] {
    const lower = query.toLowerCase();
    return Array.from(this.store.values()).filter(
      (i) => i.active && i.name.toLowerCase().includes(lower)
    );
  }

  update(id: string, dto: UpdateIngredientDTO): Ingredient | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;
    const updated: Ingredient = {
      ...existing,
      ...dto,
      updatedAt: new Date(),
    };
    this.store.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    const existing = this.store.get(id);
    if (!existing) return false;
    this.store.set(id, { ...existing, active: false, updatedAt: new Date() });
    return true;
  }

  findLowStock(): Ingredient[] {
    return Array.from(this.store.values()).filter(
      (i) =>
        i.active &&
        i.stock !== undefined &&
        i.minimumStock !== undefined &&
        i.stock <= i.minimumStock
    );
  }

  count(): number {
    return Array.from(this.store.values()).filter((i) => i.active).length;
  }
}
