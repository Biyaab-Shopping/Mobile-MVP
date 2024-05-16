import React, { useContext, useState } from "react";
import { useRecoilState } from "recoil";

import { locationInfosState, ratesState } from "../store/store";

import { HomePageContext } from "../context/home";
import { ImageSearchContext } from "../context/imageSearch";

import {
  View,
  Text,
  Platform,
  Alert,
  ScrollView,
  StatusBar,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera, CameraType } from "expo-camera";
import { IconButton } from "./IconButton";

import ImageCropper from "./imageCropper";
import { fetchImageRelatedData } from "../store/action/shopping";
import BottomDrawer from "./BottomDrawer/bottom-drawer";
import ProductsPart from "./Products";

export default function ImageSearch({ onToogleMode }) {
  const { setLoading, sorterByFunc, loadingReset } =
    useContext(HomePageContext);
  const [rates] = useRecoilState(ratesState);
  const [locationInfos] = useRecoilState(locationInfosState);

  const [image, setImage] = useState(null);
  const [croppedImage, setCroppedImage] = useState(null);
  const [type] = useState(CameraType.back);
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [camera, setCamera] = useState(null);

  // function toggleCameraType() {
  //   alert(type);
  //   setType((current) =>
  //     current === CameraType.back ? CameraType.front : CameraType.back
  //   );
  // }

  const pickImage = async () => {
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: false,
        // aspect: [4, 3],
        // quality: 1,
      });
      console.log(result);

      if (!result.canceled) {
        setImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert(
        "Warning",
        "The image isn't loaded. Please use another image."
      );
      console.log(error);
    }
    // No permissions request is necessary for launching the image library
  };

  // useEffect(() => {
  //   pickImage();
  // }, []);

  const takePicture = async () => {
    if (camera) {
      const data = await camera.takePictureAsync(null);
      console.log(data);
      setImage(data);
    }
  };
  const onCancelCrop = () => {
    setImage(null);
    loadingReset();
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

  const onSearch = async () => {
    console.log(croppedImage);
    const data = new FormData();

    const uploadImageData = {
      name: croppedImage.uri.split("/").slice(-1)[0],
      // height: croppedImage.height,
      // width: croppedImage.width,
      // mimeType: "image/jpeg",
      type: "image/jpeg",
      uri:
        Platform.OS === "ios"
          ? croppedImage.uri.replace("file://", "")
          : croppedImage.uri,
    };
    console.log(uploadImageData);
    data.append("object", uploadImageData);
    if (locationInfos.length === 0) {
      Alert.alert("Note", "Please choose over one locaiton and then search.");
      return;
    }
    fetchImageRelatedData(
      loadingReset,
      setLoading,
      rates,
      sorterByFunc,
      locationInfos,
      data
    );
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
          <>
            <View
              className={`pt-[${
                Platform.OS === "android" ? "80px" : "20px"
              }] pb-[120px] px-5`}
            >
              <ImageCropper
                image={image}
                onCancelCrop={onCancelCrop}
                onChangeCrop={onChangeCrop}
              />
            </View>
            <BottomDrawer>
              <ScrollView className="w-full h-full pb-2" bounces={false}>
                <ProductsPart />
              </ScrollView>
            </BottomDrawer>
          </>
        )}

        <View
          className={`absolute top-[0px] left-0 w-full flex-row  items-center z-[2] px-2 ${
            image === null && "bg-[#000000a0]"
          }  ${Platform.OS === "android" ? "pt-[40px]" : "pt-[70px]"}`}
        >
          <IconButton
            type={image === null ? "Feather" : "MaterialIcons"}
            iconID={image === null ? "x" : "arrow-back"}
            onPress={
              image === null
                ? () => {
                    onToogleMode();
                  }
                : onCancelCrop
            }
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
        <StatusBar hidden={false} barStyle={"light-content"} />
      </View>
    </ImageSearchContext.Provider>
  );
}
