export type CategoryType = 'ingredient' | 'product';

export interface Category {
  id: string;
  name: string;
  description?: string;
  type: CategoryType;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCategoryDTO {
  name: string;
  description?: string;
  type: CategoryType;
}

export interface UpdateCategoryDTO {
  name?: string;
  description?: string;
  active?: boolean;
}

export const DEFAULT_INGREDIENT_CATEGORIES = [
  { name: 'Farinhas e Amidos', type: 'ingredient' as CategoryType },
  { name: 'Açúcares e Adoçantes', type: 'ingredient' as CategoryType },
  { name: 'Laticínios', type: 'ingredient' as CategoryType },
  { name: 'Gorduras e Óleos', type: 'ingredient' as CategoryType },
  { name: 'Ovos', type: 'ingredient' as CategoryType },
  { name: 'Fermentos e Leveduras', type: 'ingredient' as CategoryType },
  { name: 'Chocolates e Cacau', type: 'ingredient' as CategoryType },
  { name: 'Frutas e Polpas', type: 'ingredient' as CategoryType },
  { name: 'Essências e Aromas', type: 'ingredient' as CategoryType },
  { name: 'Corantes', type: 'ingredient' as CategoryType },
];

export const DEFAULT_PRODUCT_CATEGORIES = [
  { name: 'Bolos', type: 'product' as CategoryType },
  { name: 'Tortas', type: 'product' as CategoryType },
  { name: 'Doces Finos', type: 'product' as CategoryType },
  { name: 'Brigadeiros e Trufas', type: 'product' as CategoryType },
  { name: 'Pães e Massas', type: 'product' as CategoryType },
  { name: 'Biscoitos e Cookies', type: 'product' as CategoryType },
];
