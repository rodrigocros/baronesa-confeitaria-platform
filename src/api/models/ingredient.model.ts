export type IngredientUnit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 'un'
  | 'colher_sopa'
  | 'colher_cha'
  | 'xicara';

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
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateIngredientDTO {
  name: string;
  unit: IngredientUnit;
  unitCost: number;
  supplierId?: string;
  categoryId?: string;
  stock?: number;
  minimumStock?: number;
}

export interface UpdateIngredientDTO {
  name?: string;
  unit?: IngredientUnit;
  unitCost?: number;
  supplierId?: string;
  categoryId?: string;
  stock?: number;
  minimumStock?: number;
  active?: boolean;
}

export const UNIT_LABELS: Record<IngredientUnit, string> = {
  g: 'Gramas (g)',
  kg: 'Quilogramas (kg)',
  ml: 'Mililitros (ml)',
  l: 'Litros (L)',
  un: 'Unidade',
  colher_sopa: 'Colher de Sopa',
  colher_cha: 'Colher de Chá',
  xicara: 'Xícara',
};
