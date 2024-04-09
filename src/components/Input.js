import { useState } from "react";
import { Image, TouchableOpacity, TextInput, View } from "react-native";

import zoomInIcon from "../../assets/images/zoom_icon.png";

export default function SearchInput({
  onHandleSearch,
  addiontionalButton,
  className = "",
  width = 300,
  ...props
}) {
  const [inputValue, setInputValue] = useState("");

  const onHandleInputValue = () => {
    onHandleSearch(inputValue);
  };

  return (
    <View
      className={`flex flex-row gap-2 hover:shadow-2xl hover:shadow-indigo-600 outline-indigo-600 border border-indigo-600 pb-2 px-[10px] items-center rounded-[8px] w-[${width}px] ${className}`}
    >
      <TextInput
        value={inputValue}
        onChangeText={setInputValue}
        className={`h-[30px] grow w-[${width - 90}px]`}
        onSubmitEditing={onHandleInputValue}
      ></TextInput>
      <TouchableOpacity onPress={onHandleInputValue}>
        <Image
          source={zoomInIcon}
          alt="zoom icon"
          className="w-[20px] h-[20px]"
        ></Image>
      </TouchableOpacity>
      {addiontionalButton}
    </View>
  );
}
