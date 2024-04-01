import { useEffect, useState } from "react";

import { StatusBar } from "expo-status-bar";
import { Image, Pressable, Text, View } from "react-native";
import "react-native-gesture-handler";

import Header from "./src/components/Header";
import SearchInput from "./src/components/Input";
import ImageSearch from "./src/components/ImageSearch";

import lensIcon from "./assets/images/lens.png";
import mapImage from "./assets/images/map.png";
import "./assets/main.css";

export default function App() {
  const [searchProduct, setSearchProduct] = useState("");
  const [mode, setMode] = useState("text");

  const onToogleMode = () => {
    setMode(mode === "text" ? "image" : "text");
  };

  const onHandleSearch = (value) => {
    setSearchProduct(value);
  };

  return (
    <View className="w-full relative">
      {mode === "text" && (
        <>
          <Header />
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
      <StatusBar style={mode === "text" ? "auto" : "light"} hidden />
    </View>
  );
}
