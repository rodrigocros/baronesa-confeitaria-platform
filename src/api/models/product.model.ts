export interface RecipeItem {
  ingredientId: string;
  quantity: number;
  note?: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  categoryId?: string;
  recipe: RecipeItem[];
  yieldQuantity: number;
  yieldUnit: string;
  markupPercentage: number;
  laborCost: number;
  overheadCost: number;
  costPrice: number;
  unitCostPrice: number;
  salePrice: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductDTO {
  name: string;
  description?: string;
  categoryId?: string;
  recipe: RecipeItem[];
  yieldQuantity: number;
  yieldUnit: string;
  markupPercentage: number;
  laborCost?: number;
  overheadCost?: number;
}

export interface UpdateProductDTO {
  name?: string;
  description?: string;
  categoryId?: string;
  recipe?: RecipeItem[];
  yieldQuantity?: number;
  yieldUnit?: string;
  markupPercentage?: number;
  laborCost?: number;
  overheadCost?: number;
  active?: boolean;
}

export interface PriceCalculation {
  ingredientsCost: number;
  laborCost: number;
  overheadCost: number;
  totalCostPrice: number;
  unitCostPrice: number;
  salePrice: number;
  markup: number;
  profitMargin: number;
  breakdown: IngredientCostBreakdown[];
}

export interface IngredientCostBreakdown {
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
}
