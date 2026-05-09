export type IngredientUnit = 'g' | 'kg' | 'ml' | 'l' | 'un' | 'colher_sopa' | 'colher_cha' | 'xicara';
export type CategoryType = 'ingredient' | 'product';

export interface Category {
  id: string;
  name: string;
  description?: string;
  type: CategoryType;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Fornecedor {
  id: string;
  name: string;
  cnpj?: string;
  phone?: string;
  email?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: IngredientUnit;
  unitCost: number;
  supplierId?: string;
  categoryId?: string;
  stock?: number;
  minimumStock?: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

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
  createdAt: string;
  updatedAt: string;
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
  breakdown: Array<{
    ingredientId: string;
    ingredientName: string;
    quantity: number;
    unitCost: number;
    totalCost: number;
  }>;
}

export interface DashboardStats {
  totalIngredients: number;
  totalProducts: number;
  totalCategories: number;
  lowStockIngredients: number;
}

export const UNIT_LABELS: Record<IngredientUnit, string> = {
  g: 'g',
  kg: 'kg',
  ml: 'ml',
  l: 'L',
  un: 'un',
  colher_sopa: 'col. sopa',
  colher_cha: 'col. chá',
  xicara: 'xícara',
};
