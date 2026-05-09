import { v4 as uuidv4 } from 'uuid';
import type {
  Category,
  CreateCategoryDTO,
  UpdateCategoryDTO,
  CategoryType,
} from '../models/category.model.js';

export class CategoriesStore {
  private readonly store = new Map<string, Category>();

  create(dto: CreateCategoryDTO): Category {
    const now = new Date();
    const category: Category = {
      id: uuidv4(),
      name: dto.name,
      description: dto.description,
      type: dto.type,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    this.store.set(category.id, category);
    return category;
  }

  findById(id: string): Category | undefined {
    return this.store.get(id);
  }

  findAll(type?: CategoryType): Category[] {
    const all = Array.from(this.store.values()).filter((c) => c.active);
    return type ? all.filter((c) => c.type === type) : all;
  }

  update(id: string, dto: UpdateCategoryDTO): Category | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;
    const updated: Category = {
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

  count(): number {
    return Array.from(this.store.values()).filter((c) => c.active).length;
  }
}
