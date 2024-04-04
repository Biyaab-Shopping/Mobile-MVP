import { useContext, useEffect, useState } from "react";

import { StatusBar } from "expo-status-bar";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import "react-native-gesture-handler";

import Header from "../components/Header";
import SearchInput from "../components/Input";
import ImageSearch from "../components/ImageSearch";
import LocationSelect from "../components/SetLocation";

import lensIcon from "../../assets/images/lens.png";
import mapImage from "../../assets/images/map.png";

import "../../assets/main.css";
import { HomePageContext } from "../context/home";
import { fetchRateData } from "../store/action/currency";
import { useRecoilState } from "recoil";
import { ratesState } from "../store/store";

function Home() {
  const [searchProduct, setSearchProduct] = useState("");
  const [mode, setMode] = useState("text");
  const [modalVisible, setModalVisible] = useState(false);

  const onToogleModalVisible = () => {
    setModalVisible(!modalVisible);
  };
  const onToogleMode = () => {
    setMode(mode === "text" ? "image" : "text");
  };

  const onHandleSearch = (value) => {
    setSearchProduct(value);
  };

  return (
    <ScrollView className="w-screen h-screen relative">
      <LocationSelect
        isVisible={modalVisible}
        onToogleModalVisible={onToogleModalVisible}
      />
      <StatusBar style={mode === "text" ? "auto" : "light"} hidden />
      {mode === "text" && (
        <>
          <Header onToogleModalVisible={onToogleModalVisible} />
          <View className="flex flex-row justify-center">
            {mode === "text" && (
              <SearchInput
                className=""
                onHandleSearch={onHandleSearch}
                addiontionalButton={
                  <Pressable onPress={onToogleMode}>
                    <Image
                      source={lensIcon}
                      alt="zoom icon"
                      className="w-[20px] h-[20px]"
                    ></Image>
                  </Pressable>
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
      {mode !== "text" && <ImageSearch onToogleMode={onToogleMode} />}
    </ScrollView>
  );
}

export default HomeContextWrapper = () => {
  const [currentRegion, setCurrentRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
  });
  const [, setRates] = useRecoilState(ratesState);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getRatesFunc = async () => {
    const rateData = await fetchRateData();
    setRates({ ...rateData });
  };

  useEffect(() => {
    if (mounted) {
      getRatesFunc();
    }
  }, [mounted]);
  return (
    <HomePageContext.Provider
      value={{
        currentRegion,
        setCurrentRegion,
      }}
    >
      <Home />
    </HomePageContext.Provider>
  );
};
