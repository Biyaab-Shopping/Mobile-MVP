import { atom } from "recoil";

export const locationInfosState = atom({
  key: "locationInfosState",
  default: [],
});

export const ratesState = atom({
  key: "ratesState",
  default: {},
});

export const searchResultState = atom({
  key: "searchResultState",
  default: {
    shopping_results: [],
    image_related_results: [],
  },
});
