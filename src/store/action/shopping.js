import axios from "axios";

import * as setting from "../../../config/main-config";
import countryData from "../../../constant/google-countries.json";
import lensCountryData from "../../../constant/google-lens-countries.json";
import currencyData from "../../../constant/currency-symbols-main.json";
import _ from "lodash";
import { Alert } from "react-native";

export async function fetchProductsfromText(
  loadingReset,
  setLoading,
  searchName,
  sorterByFunc,
  locationInfos = [],
  page = 1,
  num = 80,
  tbs = null
) {
  let data = [];
  if (searchName !== "") {
    try {
      loadingReset();
      setLoading(true);
      for (let i = 0; i < locationInfos.length; i++) {
        console.log(locationInfos[i]);
        const countryCode = countryData.find((el) =>
          el.country_name.includes(locationInfos[i].country)
        ).country_code;
        let response;
        try {
          response = await axios.get(
            `${setting.backend}/shopping/${countryCode}/${
              locationInfos[i].pointName
            }/${encodeURIComponent(searchName)}?start=${
              (page - 1) * num
            }&num=${num}${tbs !== null ? `&tbs=${tbs}` : ""}`
          );
          if (response.data.error) throw response.data.error;
          let shopping_results = response.data.shopping_results.map((el) => {
            return {
              ...el,
              rating: el.rating ? el.rating : 0,
              reviews: el.reviews ? el.reviews : 0,
              usd_price:
                el.extracted_price !== null
                  ? Number(
                      (
                        el.extracted_price / locationInfos[i].currency.rate
                      ).toFixed(2)
                    )
                  : "",
              real_price: el.extracted_price
                ? el.extracted_price.toString() +
                  " " +
                  locationInfos[i].currency.name
                : "",
              locationInfo: i + 1,
            };
          });
          data = [...data, ...shopping_results];
        } catch (error) {
          const errorMessage = error.response
            ? error.response.data.error
            : `Google doesn't support "${locationInfos[i].pointName}".`;
          console.log(errorMessage);
          Alert.alert("Fetch Products Error", errorMessage);
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      sorterByFunc(data);
      setLoading(false);
    }
  }
}

export async function fetchImageRelatedData(
  loadingResetImage,
  setLoading,
  rateData,
  sorterByFunc,
  locationInfos = [],
  sendData
) {
  let data = [];
  try {
    loadingResetImage();
    setLoading(true);
    for (let i = 0; i < locationInfos.length; i++) {
      const countryCode = _.findKey(lensCountryData, function (o) {
        return o === locationInfos[i].country;
      });
      try {
        const uri = `${setting.backend}/shopping/${countryCode}/${locationInfos[i].pointName}`;
        console.log("request url", uri);
        let response = await axios.post(uri, sendData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        if (response.data.error) {
          throw response.data.error;
        }
        if (
          response.data.visual_matches !== undefined &&
          response.data.visual_matches.length > 0
        ) {
          let visual_matches = response.data.visual_matches.map((el) => {
            return {
              ...el,
              rating: el.rating !== undefined ? el.rating : 0,
              reviews: el.reviews !== undefined ? el.reviews : 0,
              usd_price:
                el.price !== undefined
                  ? Number(
                      (
                        el.price.extracted_value /
                        rateData[
                          _.findKey(currencyData, function (o) {
                            return (
                              o.symbol === el.price.currency ||
                              o.symbol === el.price.value.split(" ")[0]
                            );
                          })
                        ]
                      ).toFixed(2)
                    )
                  : Number(0),
              real_price: el.price !== undefined ? el.price.value : "",
              locationInfo: i + 1,
            };
          });
          data = [...data, ...visual_matches];
        }
      } catch (error) {
        console.log("fetch error", error);
        const errorMessage =
          typeof error === "string"
            ? error
            : error.response
            ? error.response.data.error
            : `Google doesn't support "${locationInfos[i].pointName}".`;
        Alert.alert("Fetch Products Error", errorMessage);
      }
    }
  } catch (error) {
    console.log(error);
  } finally {
    // setSearchResult({ image_related_results: data });
    // setTimeout(() => {
    console.log(data);
    sorterByFunc(data);
    // setLoading(false);
    // }, 150);
  }
}
