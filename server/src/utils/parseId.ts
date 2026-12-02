import { AppError } from "../errors/AppError.js";

export function parseIdParam(
  rawId: string | string[] | undefined,
  resourceName = "recurso"
): number {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`ID de ${resourceName} inválido.`, 400);
  }
  return id;
}
