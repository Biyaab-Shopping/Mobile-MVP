import * as config from "../../../config/main-config";
import { Alert } from "react-native";
import _ from "lodash";

import countryToCurrency from "country-to-currency";

// import currencyData from "../../../constant/currency-symbols-main.json";
import CountryData from "../../../constant/google-countries.json";
import CurrencyData from "../../../constant/currency-symbols.json";

import axios from "axios";

export const getLocationInfo = ({ latitude, longitude, rates }) => {
  return new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${config.apiKey}`
      );
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        // Extract the country from the first result
        let country = "",
          // locality = "",
          // area = "",
          pointName = "";
        for (const ele of data.results) {
          for (const component of ele.address_components) {
            if (component.types.includes("country")) {
              // country = component.long_name;
              country = CountryData.find(
                (el) => el.country_code === component.short_name.toLowerCase()
              ).country_name;
            }
            // if (component.types.includes("locality")) {
            //   locality = component.long_name;
            // }
            // if (
            //   component.types.includes("administrative_area_level_1") ||
            //   component.types.includes("administrative_area_level_2") ||
            //   component.types.includes("administrative_area_level_3")
            // ) {
            //   area = component.long_name;
            // }

            // if (country !== "" && locality !== "" && area !== "") break;
            if (country !== "") {
              pointName = ele.formatted_address;
              break;
            }
          }
          if (country !== "") break;

          // if (country !== "" && locality !== "" && area !== "") {
          //   pointName = `${area}, ${locality}, ${country}`;
          //   break;
          // }
        }

        const countryInfo = await getCountryInfo(country, rates);

        resolve({
          coordinate: {
            latitude,
            longitude,
          },
          pointName,
          ...countryInfo,
        });
      } else {
        Alert.alert("Location not found", "Please enter a valid location name");
      }
    } catch (error) {
      console.error("Error fetching geocode data:", error);
      Alert.alert("Error", "An error occurred while fetching location data");
      reject(false);
    }
  });
};

export const getCoordinateFromAddress = (address) => {
  return new Promise(async (resolve, reject) => {
    try {
      console.log(address);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
          address
        )}&key=${config.apiKey}`
      );
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        const { lat, lng } = data.results[0].geometry.location;
        resolve({
          latitude: lat,
          longitude: lng,
        });
      } else {
        Alert.alert("Location not found", "Please enter a valid location name");
      }
    } catch (error) {
      console.error("Error fetching geocode data:", error);
      Alert.alert("Error", "An error occurred while fetching location data");
      reject(false);
    }
  });
};

const getCountryInfo = async (countryFullName, rates) => {
  try {
    // const response = await axios.get(
    //   `https://restcountries.com/v3.1/name/${countryFullName}`
    // );
    // const countryInfo = response.data.find(
    //   (e) => e.name.common === countryFullName
    // );
    // const currencyName = JSON.stringify(countryInfo.currencies)
    //   .split(":")[0]
    //   .slice(2)
    //   .slice(0, -1);

    const countryCode =
      countryFullName === "United Kingdom"
        ? "gb"
        : CountryData.reverse().find((el) =>
            el.country_name.includes(countryFullName)
          ).country_code;
    const currencyCode = countryToCurrency[countryCode.toUpperCase()];
    const currencySymbol = CurrencyData[currencyCode];

    return {
      // country: countryInfo.name.common,
      country: countryFullName,
      // currency: {
      //   name: currencyName,
      //   symbol: countryInfo.currencies[currencyName].symbol,
      //   rate: rates[currencyName],
      // },
      currency: {
        name: currencyCode,
        symbol: currencySymbol,
        rate: rates[currencyCode],
      },
    };
  } catch (error) {
    console.log("get currency info - error", error);
  }
};
