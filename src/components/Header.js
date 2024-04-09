import { Image, TouchableOpacity, View } from "react-native";

import searchIcon from "../../assets/images/search.png";
import biyaabMark from "../../assets/images/BiYaab Search Globally With No Restrictions.png";
export default function Header({ onToogleModalVisible = () => {} }) {
  return (
    <View className="h-[150px] p-[10px] pt-[20px] flex justify-center w-screen items-center shadow">
      <TouchableOpacity
        className="absolute top-[30px] left-[10px]"
        onPress={onToogleModalVisible}
      >
        <Image
          source={searchIcon}
          alt="search icon"
          className="w-[30px] h-[30px]"
        ></Image>
      </TouchableOpacity>
      <Image source={biyaabMark} className="w-[300px] h-[80px]"></Image>
    </View>
  );
}
