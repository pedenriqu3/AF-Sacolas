import { AppError } from "../errors/AppError.js";

interface BagPricingRule {
  minQuantity: number;
  hasHandleExtra: boolean;
  sizes: Record<string, number>;
}

const BAG_PRICING_RULES: Record<string, BagPricingRule> = {
  "boca-de-palhaco": {
    minQuantity: 100,
    hasHandleExtra: false,
    sizes: {
      "15x20": 0.8,
      "20x30": 0.9,
      "25x35": 1.1,
      "30x45": 1.3,
      "40x50": 2,
      "50x60": 2.5,
    },
  },
  "alca-fita": {
    minQuantity: 50,
    hasHandleExtra: false,
    sizes: {
      "27x40": 2.3,
      "30x35": 2.5,
      "36x36": 2.6,
      "40x50": 3,
    },
  },
  "sacola-de-papel": {
    minQuantity: 50,
    hasHandleExtra: true,
    sizes: {
      "11,5x9,5x4": 1.5,
      "15x13x5": 1.7,
      "16x16x6": 1.9,
      "16x22x6": 2.2,
      "22x20x8": 2.5,
      "27x22x9": 2.8,
      "35x24x10": 3.1,
      "38x27x12": 3.8,
    },
  },
  "papel-kraft": {
    minQuantity: 50,
    hasHandleExtra: true,
    sizes: {
      "11,5x9,5x4": 1.5,
      "15x13x5": 1.7,
      "16x16x6": 1.9,
      "16x22x6": 2.2,
      "22x20x8": 2.5,
      "27x22x9": 2.8,
      "35x24x10": 3.1,
      "38x27x12": 3.8,
    },
  },
};

const HANDLE_EXTRA_BY_TYPE: Record<string, number> = {
  Nylon: 0,
  "Gorgurão": 0.5,
};

export interface OrderPricingInput {
  bagType: string;
  size: string;
  quantity: number;
  handleType: string;
  logoColorsCount: number;
  logoFront: boolean;
  logoBack: boolean;
}

export interface OrderPricingResult {
  unitPrice: number;
  baseBagTotal: number;
  handleExtraTotal: number;
  logoExtraTotal: number;
  totalAmount: number;
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Calculates order pricing on the server using the official bag table rules.
 */
export function calculateOrderPricing(input: OrderPricingInput): OrderPricingResult {
  const rule = BAG_PRICING_RULES[input.bagType];
  if (!rule) {
    throw new AppError("Tipo de sacola inválido.", 400);
  }

  const unitPrice = rule.sizes[input.size];
  if (unitPrice === undefined) {
    throw new AppError("Tamanho inválido para o tipo de sacola selecionado.", 400);
  }

  if (!Number.isInteger(input.quantity) || input.quantity < rule.minQuantity) {
    throw new AppError(
      `A quantidade mínima para este modelo é ${rule.minQuantity} unidades.`,
      400
    );
  }

  const baseBagTotal = roundCurrency(input.quantity * unitPrice);
  const handleExtraUnit = rule.hasHandleExtra ? HANDLE_EXTRA_BY_TYPE[input.handleType] ?? 0 : 0;
  const handleExtraTotal = roundCurrency(input.quantity * handleExtraUnit);

  const logoExtraTotal = roundCurrency(
    rule.hasHandleExtra
      ? input.logoFront && input.logoBack
        ? input.quantity * 0.5
        : 0
      : input.logoColorsCount > 1
        ? input.quantity * 0.7
        : 0
  );

  return {
    unitPrice,
    baseBagTotal,
    handleExtraTotal,
    logoExtraTotal,
    totalAmount: roundCurrency(baseBagTotal + handleExtraTotal + logoExtraTotal),
  };
}
