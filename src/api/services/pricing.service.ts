import type { RecipeItem, PriceCalculation, IngredientCostBreakdown } from '../models/product.model.js';
import { ingredientsStore } from '../store/index.js';
import { roundTo } from '../../utils/helpers.js';

interface PricingInput {
  recipe: RecipeItem[];
  yieldQuantity: number;
  markupPercentage: number;
  laborCost: number;
  overheadCost: number;
}

class PricingService {
  calculate(input: PricingInput): PriceCalculation {
    const breakdown: IngredientCostBreakdown[] = [];
    let ingredientsCost = 0;

    for (const item of input.recipe) {
      const ingredient = ingredientsStore.findById(item.ingredientId);
      const ingredientName = ingredient?.name ?? `Ingrediente ${item.ingredientId}`;
      const unitCost = ingredient?.unitCost ?? 0;
      const totalCost = unitCost * item.quantity;

      ingredientsCost += totalCost;
      breakdown.push({
        ingredientId: item.ingredientId,
        ingredientName,
        quantity: item.quantity,
        unitCost,
        totalCost: roundTo(totalCost, 4),
      });
    }

    const totalCostPrice = ingredientsCost + input.laborCost + input.overheadCost;
    const yieldQty = input.yieldQuantity > 0 ? input.yieldQuantity : 1;
    const unitCostPrice = totalCostPrice / yieldQty;
    const salePrice = unitCostPrice * (1 + input.markupPercentage / 100);
    const profitMargin =
      salePrice > 0 ? ((salePrice - unitCostPrice) / salePrice) * 100 : 0;

    return {
      ingredientsCost: roundTo(ingredientsCost, 2),
      laborCost: roundTo(input.laborCost, 2),
      overheadCost: roundTo(input.overheadCost, 2),
      totalCostPrice: roundTo(totalCostPrice, 2),
      unitCostPrice: roundTo(unitCostPrice, 4),
      salePrice: roundTo(salePrice, 2),
      markup: input.markupPercentage,
      profitMargin: roundTo(profitMargin, 2),
      breakdown,
    };
  }

  suggestPrice(costPrice: number, desiredMargin: number): number {
    if (desiredMargin >= 100) throw new Error('Margem deve ser menor que 100%');
    return roundTo(costPrice / (1 - desiredMargin / 100), 2);
  }
}

export const pricingService = new PricingService();
