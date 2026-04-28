import { coerceNumber, inferType, sanitizeText } from "./calc.js";

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const nextCharacter = line[index + 1];

    if (character === '"' && inQuotes && nextCharacter === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (character === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (character === "," && !inQuotes) {
      cells.push(current);
      current = "";
      continue;
    }

    current += character;
  }

  cells.push(current);
  return cells.map((cell) => cell.trim());
}

export function parseCsvOffers(rawText, storeOverride = "") {
  const lines = String(rawText ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return [];
  }

  const headers = parseCsvLine(lines[0]).map((header) => header.toLowerCase());

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));

    return {
      store: sanitizeText(storeOverride || row.store || row.dispensary || row.shop),
      brand: sanitizeText(row.brand || row.vendor),
      product: sanitizeText(row.product || row.name || row.title),
      type: inferType(row.type || row.category),
      weightGrams: coerceNumber(row.weightgrams || row.weight_g || row.grams || row.weight, 0),
      thcPercent: coerceNumber(row.thcpercent || row.thc_percent || row.thc || row.potency, 0),
      price: coerceNumber(row.price || row.amount || row.cost, 0),
      distanceMiles: coerceNumber(row.distancemiles || row.distance_miles || row.distance, 0),
      driveMinutes: coerceNumber(row.driveminutes || row.drive_minutes || row.drive, 0)
    };
  }).filter((offer) => offer.product);
}

function quoteCsv(value) {
  const text = String(value ?? "");
  if (!/[",\n]/.test(text)) {
    return text;
  }
  return `"${text.replaceAll('"', '""')}"`;
}

export function exportCsvOffers(offers) {
  const headers = [
    "store",
    "brand",
    "product",
    "type",
    "weightGrams",
    "thcPercent",
    "price",
    "distanceMiles",
    "driveMinutes"
  ];

  const rows = offers.map((offer) => headers.map((header) => quoteCsv(offer[header])).join(","));
  return [headers.join(","), ...rows].join("\n");
}
