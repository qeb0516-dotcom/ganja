import { parseCsvOffers } from "../csv.js";
import { parseJaneMenu } from "./jane.js";
import { parseDutchieMenu } from "./dutchie.js";

const providerMap = {
  "generic-csv": parseCsvOffers,
  "jane-json": parseJaneMenu,
  "dutchie-json": parseDutchieMenu
};

export function parseProviderPayload(providerId, rawText, storeOverride = "") {
  const parser = providerMap[providerId];
  if (!parser) {
    throw new Error(`Unsupported provider: ${providerId}`);
  }

  return parser(rawText, storeOverride);
}
