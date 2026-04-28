import { coerceNumber, inferType, sanitizeText } from "../calc.js";

export function parseDutchieMenu(rawText, storeOverride = "") {
  const payload = JSON.parse(rawText);
  const items = payload.menu ?? payload.products ?? payload.items ?? [];

  return items.map((item) => {
    const variant = item.variants?.[0] ?? item.option_list?.[0] ?? {};
    return {
      store: sanitizeText(storeOverride || payload.store?.name || payload.dispensary?.name || item.storeName),
      brand: sanitizeText(item.brandName || item.brand?.name || item.brand),
      product: sanitizeText(item.name || item.productName || item.display_name),
      type: inferType(item.category || item.type || item.kind),
      weightGrams: coerceNumber(
        variant.weight_grams || variant.weightGrams || item.weight_grams || item.weightGrams || item.grams || item.weight,
        0
      ),
      thcPercent: coerceNumber(
        variant.thc_percent || variant.thcPercent || item.thc_percent || item.thcPercent || item.thc,
        0
      ),
      price: coerceNumber(
        variant.price || variant.rec_price || item.price || item.rec_price || item.menuPrice,
        0
      ),
      distanceMiles: 0,
      driveMinutes: 0
    };
  }).filter((offer) => offer.product);
}
