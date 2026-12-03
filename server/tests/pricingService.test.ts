import { describe, expect, it } from "vitest";
import { calculateOrderPricing } from "../src/services/pricingService.js";
import { AppError } from "../src/errors/AppError.js";

describe("pricingService", () => {
  it("calculates base price for sacola-de-papel with Nylon handle and front-only logo", () => {
    const result = calculateOrderPricing({
      bagType: "sacola-de-papel",
      size: "11,5x9,5x4",
      quantity: 50,
      handleType: "Nylon",
      logoColorsCount: 1,
      logoFront: true,
      logoBack: false,
    });

    expect(result).toEqual({
      unitPrice: 1.5,
      baseBagTotal: 75,
      handleExtraTotal: 0,
      logoExtraTotal: 0,
      totalAmount: 75,
    });
  });

  it("adds handle and front+back logo extras for papel-kraft with Gorgurão", () => {
    const result = calculateOrderPricing({
      bagType: "papel-kraft",
      size: "16x22x6",
      quantity: 100,
      handleType: "Gorgurão",
      logoColorsCount: 2,
      logoFront: true,
      logoBack: true,
    });

    expect(result).toEqual({
      unitPrice: 2.2,
      baseBagTotal: 220,
      handleExtraTotal: 50,
      logoExtraTotal: 50,
      totalAmount: 320,
    });
  });

  it("adds multi-color logo extra for boca-de-palhaco", () => {
    const result = calculateOrderPricing({
      bagType: "boca-de-palhaco",
      size: "20x30",
      quantity: 200,
      handleType: "Sem alça",
      logoColorsCount: 2,
      logoFront: true,
      logoBack: false,
    });

    expect(result).toEqual({
      unitPrice: 0.9,
      baseBagTotal: 180,
      handleExtraTotal: 0,
      logoExtraTotal: 140,
      totalAmount: 320,
    });
  });

  it("rejects quantities below model minimum", () => {
    expect(() =>
      calculateOrderPricing({
        bagType: "boca-de-palhaco",
        size: "15x20",
        quantity: 50,
        handleType: "Sem alça",
        logoColorsCount: 1,
        logoFront: true,
        logoBack: false,
      })
    ).toThrowError(AppError);
  });

  it("rejects unknown bag types or invalid sizes", () => {
    expect(() =>
      calculateOrderPricing({
        bagType: "inexistente",
        size: "15x20",
        quantity: 100,
        handleType: "Nylon",
        logoColorsCount: 1,
        logoFront: true,
        logoBack: false,
      })
    ).toThrowError("Tipo de sacola inválido.");

    expect(() =>
      calculateOrderPricing({
        bagType: "alca-fita",
        size: "99x99",
        quantity: 100,
        handleType: "Nylon",
        logoColorsCount: 1,
        logoFront: true,
        logoBack: false,
      })
    ).toThrowError("Tamanho inválido para o tipo de sacola selecionado.");
  });
});
