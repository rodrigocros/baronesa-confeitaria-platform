import { IngredientsStore } from './ingredients.store.js';
import { ProductsStore } from './products.store.js';
import { CategoriesStore } from './categories.store.js';
import { FornecedoresStore } from './fornecedores.store.js';
import {
  DEFAULT_INGREDIENT_CATEGORIES,
  DEFAULT_PRODUCT_CATEGORIES,
} from '../models/category.model.js';

export const ingredientsStore = new IngredientsStore();
export const productsStore = new ProductsStore();
export const categoriesStore = new CategoriesStore();
export const fornecedoresStore = new FornecedoresStore();

export function seedDefaultData(): void {
  [...DEFAULT_INGREDIENT_CATEGORIES, ...DEFAULT_PRODUCT_CATEGORIES].forEach((cat) => {
    categoriesStore.create(cat);
  });

  const moinho = fornecedoresStore.create({ name: 'Moinho Santo Antonio', phone: '(11) 98888-1111', email: 'contato@moinhoSantoAntonio.com.br' });
  const uniao = fornecedoresStore.create({ name: 'União', cnpj: '01.838.723/0001-27' });
  const aviacao = fornecedoresStore.create({ name: 'Aviação', phone: '(11) 97777-2222' });
  const granjaLocal = fornecedoresStore.create({ name: 'Granja Local', phone: '(11) 96666-3333' });
  const nestle = fornecedoresStore.create({ name: 'Moça / Nestlé', cnpj: '60.543.816/0001-81' });
  const callebaut = fornecedoresStore.create({ name: 'Callebaut', email: 'vendas@callebaut.com' });

  const cats = categoriesStore.findAll();
  const farinhaCat = cats.find((c) => c.name === 'Farinhas e Amidos');
  const acucarCat = cats.find((c) => c.name === 'Açúcares e Adoçantes');
  const laticiniosCat = cats.find((c) => c.name === 'Laticínios');
  const gordurasCat = cats.find((c) => c.name === 'Gorduras e Óleos');
  const ovosCat = cats.find((c) => c.name === 'Ovos');
  const chocolateCat = cats.find((c) => c.name === 'Chocolates e Cacau');

  const farinha = ingredientsStore.create({
    name: 'Farinha de Trigo',
    unit: 'g',
    unitCost: 0.005,
    supplierId: moinho.id,
    categoryId: farinhaCat?.id,
    stock: 10000,
    minimumStock: 2000,
  });

  const acucar = ingredientsStore.create({
    name: 'Açúcar Refinado',
    unit: 'g',
    unitCost: 0.004,
    supplierId: uniao.id,
    categoryId: acucarCat?.id,
    stock: 5000,
    minimumStock: 1000,
  });

  const manteiga = ingredientsStore.create({
    name: 'Manteiga sem Sal',
    unit: 'g',
    unitCost: 0.05,
    supplierId: aviacao.id,
    categoryId: gordurasCat?.id,
    stock: 2000,
    minimumStock: 500,
  });

  const ovo = ingredientsStore.create({
    name: 'Ovo Caipira',
    unit: 'un',
    unitCost: 1.2,
    supplierId: granjaLocal.id,
    categoryId: ovosCat?.id,
    stock: 60,
    minimumStock: 12,
  });

  const leiteCond = ingredientsStore.create({
    name: 'Leite Condensado',
    unit: 'g',
    unitCost: 0.02,
    supplierId: nestle.id,
    categoryId: laticiniosCat?.id,
    stock: 3000,
    minimumStock: 500,
  });

  const chocolatePo = ingredientsStore.create({
    name: 'Chocolate em Pó 50%',
    unit: 'g',
    unitCost: 0.04,
    supplierId: callebaut.id,
    categoryId: chocolateCat?.id,
    stock: 1000,
    minimumStock: 200,
  });

  const fermentoCat = cats.find((c) => c.name === 'Fermentos e Leveduras');
  const fermento = ingredientsStore.create({
    name: 'Fermento em Pó',
    unit: 'g',
    unitCost: 0.03,
    categoryId: fermentoCat?.id,
    stock: 500,
    minimumStock: 100,
  });

  const productCatBolo = cats.find((c) => c.name === 'Bolos');
  const productCatBrigadeiro = cats.find((c) => c.name === 'Brigadeiros e Trufas');

  productsStore.create({
    name: 'Bolo de Chocolate Baronesa',
    description: 'Bolo de chocolate húmido com cobertura ganache - receita clássica da Baronesa',
    categoryId: productCatBolo?.id,
    recipe: [
      { ingredientId: farinha.id, quantity: 300 },
      { ingredientId: acucar.id, quantity: 250 },
      { ingredientId: manteiga.id, quantity: 150 },
      { ingredientId: ovo.id, quantity: 4 },
      { ingredientId: chocolatePo.id, quantity: 100 },
      { ingredientId: fermento.id, quantity: 15 },
    ],
    yieldQuantity: 12,
    yieldUnit: 'fatias',
    markupPercentage: 80,
    laborCost: 25.0,
    overheadCost: 5.0,
  });

  productsStore.create({
    name: 'Brigadeiro Gourmet',
    description: 'Brigadeiro tradicional com chocolate belga',
    categoryId: productCatBrigadeiro?.id,
    recipe: [
      { ingredientId: leiteCond.id, quantity: 395 },
      { ingredientId: chocolatePo.id, quantity: 60 },
      { ingredientId: manteiga.id, quantity: 20 },
    ],
    yieldQuantity: 30,
    yieldUnit: 'unidades',
    markupPercentage: 150,
    laborCost: 15.0,
    overheadCost: 3.0,
  });
}
