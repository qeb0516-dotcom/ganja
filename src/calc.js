export function coerceNumber(value, fallback = 0) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function sanitizeText(value, maxLength = 120) {
  return String(value ?? "").trim().replace(/\s+/g, " ").slice(0, maxLength);
}

export function normalizeProductKey(offer) {
  const brand = sanitizeText(offer.brand).toLowerCase();
  const product = sanitizeText(offer.product).toLowerCase();
  const type = sanitizeText(offer.type).toLowerCase();
  const weight = Number.parseFloat(offer.weightGrams ?? 0).toFixed(2);
  return [brand, product, type, weight].filter(Boolean).join(" | ");
}

export function inferType(rawValue) {
  const value = sanitizeText(rawValue).toLowerCase();
  if (value.includes("flower")) return "flower";
  if (value.includes("vape") || value.includes("cart")) return "vape";
  if (value.includes("edible") || value.includes("gummy")) return "edible";
  if (value.includes("pre-roll") || value.includes("preroll") || value.includes("joint")) return "pre-roll";
  if (value.includes("concentrate") || value.includes("wax") || value.includes("shatter")) return "concentrate";
  return value || "other";
}

export function computeMetrics(offer, settings) {
  const basePrice = Math.max(0, coerceNumber(offer.price));
  const weightGrams = Math.max(0.01, coerceNumber(offer.weightGrams, 0.01));
  const thcPercent = Math.max(0, coerceNumber(offer.thcPercent));
  const distanceMiles = Math.max(0, coerceNumber(offer.distanceMiles));
  const driveMinutes = Math.max(0, coerceNumber(offer.driveMinutes));
  const taxRate = Math.max(0, coerceNumber(settings.taxRate)) / 100;
  const vehicleMpg = Math.max(1, coerceNumber(settings.vehicleMpg, 1));
  const gasPrice = Math.max(0, coerceNumber(settings.gasPrice));
  const hourlyValue = Math.max(0, coerceNumber(settings.hourlyValue));

  const totalPrice = basePrice * (1 + taxRate);
  const driveCost = (distanceMiles / vehicleMpg) * gasPrice * 2;
  const timeCost = (driveMinutes / 60) * hourlyValue * 2;
  const allInCost = totalPrice + driveCost + timeCost;
  const thcMilligrams = weightGrams * 1000 * (thcPercent / 100);

  return {
    basePrice,
    totalPrice,
    driveCost,
    timeCost,
    allInCost,
    thcMilligrams,
    thcPerGram: thcMilligrams / weightGrams,
    thcMgPerDollar: thcMilligrams / Math.max(allInCost, 0.01)
  };
}
