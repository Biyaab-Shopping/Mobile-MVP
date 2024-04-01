import React, { useState, useEffect } from "react";
import {
  Button,
  Image,
  View,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera, CameraType } from "expo-camera";
import ImageCropper from "./imageCropper";

import cameraIcon from "../../assets/images/loupe.png";
import closeIcon from "../../assets/images/cross.png";
import folderOpenIcon from "../../assets/images/open-folder.png";
// import SelectImage from "./test";

export default function ImageUpload({ onToogleMode }) {
  const [image, setImage] = useState(null);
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

  return (
    <View className="absolute top-0 left-0 z-30">
      {/* <Pressable
        onPress={pickImage}
        className="w-full rounded-[10px] border-dashed border-white border-[2px] h-[100px] p-2 flex justify-center items-center"
      >
        <Text className="text-white">Pick an image from camera roll.</Text>
      </Pressable> */}
      {image === null && (
        <>
          <Pressable
            className="absolute top-[30px] left-[10px] z-50"
            onPress={onToogleMode}
          >
            <Image source={closeIcon} className="w-[25px] h-[25px]"></Image>
          </Pressable>
          <View className="absolute bottom-0 left-0 w-screen flex justify-center flex-row items-center pb-[20px] z-10">
            <Pressable
              onPress={pickImage}
              className="absolute top-[20px] left-[30px]"
            >
              <Image
                source={folderOpenIcon}
                className="w-[40px] h-[40px] float-start"
              ></Image>
            </Pressable>
            <Pressable
              onPress={takePicture}
              className="p-6 rounded-full bg-zinc-400 opacity-85 border-slate-100 border-4"
            >
              <View className>
                <Image
                  source={cameraIcon}
                  className="w-[20px] h-[20px]"
                ></Image>
              </View>
            </Pressable>
          </View>
          <Camera
            className="w-screen h-screen z-0"
            type={type}
            ref={(ref) => setCamera(ref)}
          ></Camera>
        </>
      )}
      {image && <ImageCropper uri={image} onCancelCrop={onCancelCrop} />}
      {/* {image && <SelectImage imageUri={image} onCancelCrop={onCancelCrop} />} */}
    </View>
  );
}
