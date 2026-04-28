import { coerceNumber, inferType, sanitizeText } from "../calc.js";

export function parseJaneMenu(rawText, storeOverride = "") {
  const payload = JSON.parse(rawText);
  const items = payload.products ?? payload.results ?? payload.menu ?? [];

  return items.map((item) => {
    const firstWeight = item.weights?.[0] ?? item.variants?.[0] ?? {};
    return {
      store: sanitizeText(storeOverride || payload.dispensary?.name || payload.store?.name || item.storeName),
      brand: sanitizeText(item.brand?.name || item.brand || item.vendor),
      product: sanitizeText(item.name || item.product_name || item.display_name),
      type: inferType(item.kind || item.type || item.root_type || item.category),
      weightGrams: coerceNumber(
        firstWeight.grams || firstWeight.weight_grams || item.net_weight_grams || item.weight_grams || item.grams || item.weight,
        0
      ),
      thcPercent: coerceNumber(
        firstWeight.thc_percent || item.thc_percent || item.thcPotency?.percent || item.thc,
        0
      ),
      price: coerceNumber(
        firstWeight.price || firstWeight.med_price || item.price || item.med_price || item.rec_price,
        0
      ),
      distanceMiles: 0,
      driveMinutes: 0
    };
  }).filter((offer) => offer.product);
}
