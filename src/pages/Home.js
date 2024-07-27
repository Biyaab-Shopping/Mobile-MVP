import { useContext, useEffect, useRef, useState } from "react";
import "react-native-gesture-handler";
import { useRecoilState } from "recoil";
import _ from "lodash";

import { StatusBar } from "expo-status-bar";
import {
  Alert,
  Image,
  TouchableOpacity,
  ScrollView,
  View,
  Platform,
} from "react-native";
// import { useScrollToTop } from "@react-navigation/native";
//components
import Header from "../components/Header";
import SearchInput from "../components/Input";
import ImageSearch from "../components/ImageSearch";
import LocationSelect from "../components/SetLocation";
import ProductsPart from "../components/Products";
//context
import { HomePageContext } from "../context/home";
//action
import { fetchRateData } from "../store/action/currency";
import {
  locationInfosState,
  ratesState,
  searchResultState,
} from "../store/store";
import { fetchProductsfromText } from "../store/action/shopping";
//styles
import "../../assets/main.css";
//images
import lensIcon from "../../assets/images/lens.png";
import mapImage from "../../assets/images/map.png";
// import { StatusBar } from "react-native";

function Home() {
  const [locationInfos] = useRecoilState(locationInfosState);
  const [searchResult, setSearchResult] = useRecoilState(searchResultState);
  const {
    setLoading,
    setDisplayData,
    mode,
    setMode,
    sorterByFunc,
    loadingReset,
  } = useContext(HomePageContext);

  const [searchProduct, setSearchProduct] = useState("");
  const [modalVisible, setModalVisible] = useState(false);

  const scrollRef = useRef(null);

  // useScrollToTop(scrollRef);

  // useEffect(() => {
  //   Platform.OS == 'android' && StatusBar.setBackgroundColor(modalVisible ? "rgba(0,0,0,0.5)" : "transparent");
  // }, [modalVisible])

  const onToogleModalVisible = () => {
    setModalVisible(!modalVisible);
  };
  const onToogleMode = () => {
    setSearchProduct("");
    loadingReset();
    setMode(mode === "text" ? "image" : "text");
  };

  const onHandleSearch = async (value) => {
    if (value === "") {
      Alert.alert("Note", "Please type any word and then search");
      return;
    }
    if (locationInfos.length === 0) {
      Alert.alert("Note", "Please choose over one locaiton and then search.");
      return;
    }

    setSearchProduct(value);
    fetchProductsfromText(
      loadingReset,
      setLoading,
      value,
      sorterByFunc,
      locationInfos
    );
  };

  useEffect(() => {
    if (mode === "text" && searchResult.shopping_results.length > 0) {
      setDisplayData(searchResult.shopping_results);
      setLoading(false);
    }
    if (mode === "image" && searchResult.image_related_results.length > 0) {
      setDisplayData(searchResult.image_related_results);
      setLoading(false);
    }
  }, [searchResult]);

  return (
    <ScrollView
      className="w-screen h-screen relative"
      ref={scrollRef}
      bounces={false}
    >
      {modalVisible && (
        <LocationSelect
          isVisible={modalVisible}
          onToogleModalVisible={onToogleModalVisible}
        />
      )}
      <StatusBar hidden={false} style="dark" />
      {mode === "text" && (
        <>
          <Header onToogleModalVisible={onToogleModalVisible} />
          <View className="flex flex-row justify-center">
            {mode === "text" && (
              <SearchInput
                className=""
                onHandleSearch={onHandleSearch}
                addiontionalButton={
                  <TouchableOpacity onPress={onToogleMode}>
                    <Image
                      source={lensIcon}
                      alt="zoom icon"
                      className="w-[20px] h-[20px]"
                    ></Image>
                  </TouchableOpacity>
                }
              />
            )}
          </View>
        </>
      )}
      {mode === "text" && searchProduct === "" && (
        <View className="flex flex-row justify-center mt-[50px]">
          <Image
            source={mapImage}
            alt="map image"
            className="w-[350px] h-[175px]"
          ></Image>
        </View>
      )}
      {mode === "text" && searchProduct !== "" && <ProductsPart />}
      {mode !== "text" && <ImageSearch onToogleMode={onToogleMode} />}
    </ScrollView>
  );
}

export default HomeContextWrapper = () => {
  const [currentRegion, setCurrentRegion] = useState({
    latitude: 37.78825,
    // latitudeDelta: 0.05426,
    longitude: -122.4324,
    // longitudeDelta: 0.109061
  });
  const [, setRates] = useRecoilState(ratesState);
  const [searchResult, setSearchResult] = useRecoilState(searchResultState);

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("text");
  const [displayData, setDisplayData] = useState([]);
  const [sorter, setSorter] = useState(true);
  const [sorterBy, setSorterBy] = useState("price");

  useEffect(() => {
    setMounted(true);
  }, []);

  const getRatesFunc = async () => {
    const rateData = await fetchRateData();
    setRates({ ...rateData });
  };

  useEffect(() => {
    if (mounted) {
      console.log("mounted");
      getRatesFunc();
    }
  }, [mounted]);

  const sorterByFunc = (
    data1 = mode === "text"
      ? searchResult.shopping_results
      : searchResult.image_related_results
  ) => {
    if (data1) {
      let data = [...data1];
      if (sorterBy === "price") {
        data = data.sort((a, b) =>
          sorter ? a.usd_price - b.usd_price : b.usd_price - a.usd_price
        );
        // data = _.sortBy(data, "usd_price");
      } else {
        // data = data.sort((a, b) =>
        //   sorter ? a[sorterBy] - b[sorterBy] : b[sorterBy] - a[sorterBy]
        // );
        data = sorter
          ? _.sortBy(data, sorterBy)
          : _.reverse(_.sortBy(data, sorterBy));
      }
      if (mode === "text") {
        setSearchResult({ shopping_results: data, image_related_results: [] });
      } else {
        setSearchResult({ shopping_results: [], image_related_results: data });
      }
    }
  };

  const loadingReset = () => {
    setDisplayData([]);
    setSearchResult({
      shopping_results: [],
      image_related_results: [],
    });
  };

  return (
    <HomePageContext.Provider
      value={{
        loading,
        setLoading,
        mode,
        setMode,
        displayData,
        setDisplayData,
        sorter,
        setSorter,
        sorterBy,
        setSorterBy,
        currentRegion,
        setCurrentRegion,
        sorterByFunc,
        loadingReset,
      }}
    >
      <Home />
    </HomePageContext.Provider>
  );
};
