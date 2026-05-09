import { IngredientsStore } from '../../src/api/store/ingredients.store';

describe('IngredientsStore', () => {
  let store: IngredientsStore;

  beforeEach(() => { store = new IngredientsStore(); });

  it('cria ingrediente com ID único', () => {
    const ing = store.create({ name: 'Açúcar', unit: 'g', unitCost: 0.004 });
    expect(ing.id).toBeDefined();
    expect(ing.name).toBe('Açúcar');
    expect(ing.active).toBe(true);
  });

  it('busca por ID', () => {
    const created = store.create({ name: 'Manteiga', unit: 'g', unitCost: 0.05 });
    const found = store.findById(created.id);
    expect(found).toBeDefined();
    expect(found?.name).toBe('Manteiga');
  });

  it('retorna undefined para ID inexistente', () => {
    expect(store.findById('id-inexistente')).toBeUndefined();
  });

  it('soft delete mantém o registro', () => {
    const ing = store.create({ name: 'Fermento', unit: 'g', unitCost: 0.03 });
    store.delete(ing.id);
    expect(store.findById(ing.id)?.active).toBe(false);
    expect(store.findAll()).toHaveLength(0);
  });

  it('busca por texto', () => {
    store.create({ name: 'Farinha de Trigo', unit: 'g', unitCost: 0.005 });
    store.create({ name: 'Farinha de Arroz', unit: 'g', unitCost: 0.008 });
    store.create({ name: 'Açúcar Refinado', unit: 'g', unitCost: 0.004 });

    const result = store.search('farinha');
    expect(result).toHaveLength(2);
  });

  it('identifica estoque baixo', () => {
    store.create({ name: 'Chocolate', unit: 'g', unitCost: 0.04, stock: 100, minimumStock: 200 });
    const lowStock = store.findLowStock();
    expect(lowStock).toHaveLength(1);
    expect(lowStock[0]?.name).toBe('Chocolate');
  });
});
