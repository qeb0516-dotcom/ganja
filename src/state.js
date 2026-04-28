import { defaultOffers } from "./default-data.js";

export const STORAGE_KEY = "ganja-private-compare:v2";

export function createInitialState() {
  return {
    settings: {
      gasPrice: 3.65,
      vehicleMpg: 28,
      hourlyValue: 20,
      taxRate: 0
    },
    ui: {
      privacyMode: false,
      provider: "generic-csv",
      importMode: "append",
      storeOverride: "",
      productFilter: "",
      typeFilter: ""
    },
    offers: structuredClone(defaultOffers)
  };
}
