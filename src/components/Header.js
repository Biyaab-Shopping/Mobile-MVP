import { Image, View } from "react-native";

import searchIcon from "../../assets/images/search.png";
import biyaabMark from "../../assets/images/BiYaab Search Globally With No Restrictions.png";
export default function Header() {
  return (
    <View className="fixed h-[150px] p-[10px] pt-[20px] fixed flex justify-center w-screen items-center shadow">
      <Image
        source={searchIcon}
        alt="search icon"
        className="absolute top-[30px] left-[10px] w-[30px] h-[30px]"
      ></Image>
      <Image source={biyaabMark} className="w-[300px] h-[80px]"></Image>
    </View>
  );
}
