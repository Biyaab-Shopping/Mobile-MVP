import axios from "axios";
import * as setting from "../../../config/main-config";

export const fetchRateData = async () => {
  try {
    const currencyInfoResponse = await axios.get(
      `https://openexchangerates.org/api/latest.json?app_id=${setting.open_ex_AppId}`
    );

    return currencyInfoResponse.data.rates;
  } catch (error) {
    console.log();
  }
};
