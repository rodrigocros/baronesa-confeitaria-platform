import { v4 as uuidv4 } from 'uuid';
import type {
  Product,
  CreateProductDTO,
  UpdateProductDTO,
} from '../models/product.model.js';
import { pricingService } from '../services/pricing.service.js';

export class ProductsStore {
  private readonly store = new Map<string, Product>();

  create(dto: CreateProductDTO): Product {
    const now = new Date();
    const pricing = pricingService.calculate({
      recipe: dto.recipe,
      yieldQuantity: dto.yieldQuantity,
      markupPercentage: dto.markupPercentage,
      laborCost: dto.laborCost ?? 0,
      overheadCost: dto.overheadCost ?? 0,
    });

    const product: Product = {
      id: uuidv4(),
      name: dto.name,
      description: dto.description,
      categoryId: dto.categoryId,
      recipe: dto.recipe,
      yieldQuantity: dto.yieldQuantity,
      yieldUnit: dto.yieldUnit,
      markupPercentage: dto.markupPercentage,
      laborCost: dto.laborCost ?? 0,
      overheadCost: dto.overheadCost ?? 0,
      costPrice: pricing.totalCostPrice,
      unitCostPrice: pricing.unitCostPrice,
      salePrice: pricing.salePrice,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    this.store.set(product.id, product);
    return product;
  }

  findById(id: string): Product | undefined {
    return this.store.get(id);
  }

  findAll(categoryId?: string): Product[] {
    const all = Array.from(this.store.values()).filter((p) => p.active);
    return categoryId ? all.filter((p) => p.categoryId === categoryId) : all;
  }

  search(query: string): Product[] {
    const lower = query.toLowerCase();
    return Array.from(this.store.values()).filter(
      (p) => p.active && p.name.toLowerCase().includes(lower)
    );
  }

  update(id: string, dto: UpdateProductDTO): Product | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;

    const merged = { ...existing, ...dto };
    const pricing = pricingService.calculate({
      recipe: merged.recipe,
      yieldQuantity: merged.yieldQuantity,
      markupPercentage: merged.markupPercentage,
      laborCost: merged.laborCost,
      overheadCost: merged.overheadCost,
    });

    const updated: Product = {
      ...merged,
      costPrice: pricing.totalCostPrice,
      unitCostPrice: pricing.unitCostPrice,
      salePrice: pricing.salePrice,
      updatedAt: new Date(),
    };
    this.store.set(id, updated);
    return updated;
  }

  recalculateAll(): void {
    this.store.forEach((product, id) => {
      this.update(id, {});
    });
  }

  delete(id: string): boolean {
    const existing = this.store.get(id);
    if (!existing) return false;
    this.store.set(id, { ...existing, active: false, updatedAt: new Date() });
    return true;
  }

  count(): number {
    return Array.from(this.store.values()).filter((p) => p.active).length;
  }
}
