import { atom } from "recoil";

export const locationInfosState = atom({
  key: "locationInfosState",
  default: [],
});

export const ratesState = atom({
  key: "currencyRates",
  default: {},
});
