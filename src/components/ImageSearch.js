import React, { useState } from "react";
import { View, Text } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera, CameraType } from "expo-camera";
import ImageCropper from "./imageCropper";

import { ImageSearchContext } from "../context/imageSearch";

import { IconButton } from "./IconButton";

export default function ImageSearch({ onToogleMode, onSearch }) {
  const [image, setImage] = useState(null);
  const [croppedImage, setCroppedImage] = useState(null);
  const [type, setType] = useState(CameraType.back);
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [camera, setCamera] = useState(null);

  // function toggleCameraType() {
  //   alert(type);
  //   setType((current) =>
  //     current === CameraType.back ? CameraType.front : CameraType.back
  //   );
  // }

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: false,
      // aspect: [4, 3],
      // quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // useEffect(() => {
  //   pickImage();
  // }, []);

  const takePicture = async () => {
    if (camera) {
      const data = await camera.takePictureAsync(null);
      console.log(data.uri);
      setImage(data.uri);
    }
  };
  const onCancelCrop = () => {
    setImage(null);
  };

  if (!permission) {
    return <View />;
  }
  if (!permission.granted) {
    // return <Text>No access to camera</Text>;
    requestPermission();
  }

  const onChangeCrop = (imageData) => {
    setCroppedImage(imageData);
  };

  return (
    <ImageSearchContext.Provider value={{}}>
      {/* <View className="absolute top-0 left-0 z-0"> */}
      <View className="relative bg-[#222] w-screen h-screen">
        {image === null ? (
          <View className="">
            <Camera
              className="w-full h-full"
              type={type}
              ref={(ref) => setCamera(ref)}
            ></Camera>
          </View>
        ) : (
          <View className=" py-20 pb-[120px] px-5">
            <ImageCropper
              uri={image}
              onCancelCrop={onCancelCrop}
              onChangeCrop={onChangeCrop}
            />
          </View>
        )}

        <View
          className={`absolute top-0 left-0 w-full h-20 flex-row  items-center px-2 ${
            image === null && "bg-[#8d8d8d30]"
          }`}
        >
          <IconButton
            type={image === null ? "Feather" : "MaterialIcons"}
            iconID={image === null ? "x" : "arrow-back"}
            onPress={image === null ? onToogleMode : onCancelCrop}
          />
          <Text className="text-white text-[20px] font-bold mx-auto">
            Biyaab.com - Image Search
          </Text>
          {image === null ? (
            <View className="w-7"></View>
          ) : (
            <IconButton
              type={"MaterialIcons"}
              iconID={"image-search"}
              onPress={onSearch}
            />
          )}
        </View>
        {image === null && (
          <View className="absolute bottom-0 left-0 w-screen flex justify-center flex-row items-center pb-[20px] z-10">
            <View className="absolute top-[20px] left-[30px] p-2 bg-zinc-400 rounded-full">
              <IconButton
                type={"FontAwesome5"}
                iconID={"folder-open"}
                onPress={pickImage}
              />
            </View>
            <View className="p-6 rounded-full bg-zinc-400">
              <IconButton
                type={"MaterialCommunityIcons"}
                size={40}
                iconID={"google-lens"}
                onPress={takePicture}
              />
            </View>
          </View>
        )}
      </View>
    </ImageSearchContext.Provider>
  );
}
