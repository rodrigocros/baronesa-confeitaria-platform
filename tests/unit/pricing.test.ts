import { pricingService } from '../../src/api/services/pricing.service';
import { ingredientsStore } from '../../src/api/store';

describe('PricingService', () => {
  beforeAll(() => {
    ingredientsStore.create({
      name: 'Farinha de Trigo',
      unit: 'g',
      unitCost: 0.005,
    });
  });

  it('calcula custo corretamente sem ingredientes', () => {
    const result = pricingService.calculate({
      recipe: [],
      yieldQuantity: 10,
      markupPercentage: 80,
      laborCost: 0,
      overheadCost: 0,
    });

    expect(result.ingredientsCost).toBe(0);
    expect(result.totalCostPrice).toBe(0);
    expect(result.unitCostPrice).toBe(0);
    expect(result.salePrice).toBe(0);
  });

  it('calcula markup corretamente', () => {
    const result = pricingService.calculate({
      recipe: [],
      yieldQuantity: 1,
      markupPercentage: 100,
      laborCost: 10,
      overheadCost: 0,
    });

    expect(result.totalCostPrice).toBe(10);
    expect(result.unitCostPrice).toBe(10);
    expect(result.salePrice).toBe(20);
    expect(result.profitMargin).toBe(50);
  });

  it('não divide por zero quando yieldQuantity é 0', () => {
    const result = pricingService.calculate({
      recipe: [],
      yieldQuantity: 0,
      markupPercentage: 80,
      laborCost: 5,
      overheadCost: 0,
    });

    expect(isFinite(result.unitCostPrice)).toBe(true);
    expect(isFinite(result.salePrice)).toBe(true);
  });

  it('calcula margem de lucro corretamente para markup 80%', () => {
    const result = pricingService.calculate({
      recipe: [],
      yieldQuantity: 1,
      markupPercentage: 80,
      laborCost: 10,
      overheadCost: 0,
    });

    const expectedSalePrice = 10 * 1.8;
    expect(result.salePrice).toBeCloseTo(expectedSalePrice, 2);
    const expectedMargin = ((expectedSalePrice - 10) / expectedSalePrice) * 100;
    expect(result.profitMargin).toBeCloseTo(expectedMargin, 1);
  });
});
