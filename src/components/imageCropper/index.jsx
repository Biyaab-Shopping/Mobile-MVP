import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View, StatusBar, Modal } from "react-native";
import { ControlBar } from "./ControlBar";
import { EditingWindow } from "./EditingWindow";
import * as ImageManipulator from "expo-image-manipulator";
import { Processing } from "./Processing";
import { useRecoilState, RecoilRoot } from "recoil";
import {
  processingState,
  imageDataState,
  //
  // croppedImageDataState,
  cropSizeState,
  accumulatedPanState,
  // editingModeState,
  readyState,
  // isEditState,
} from "./Store";
import { EditorContext } from "./context/editor";
import { useChangedCrop } from "./customHooks/useChangedCrop";

function ImageEditorCore(props) {
  const {
    minimumCropDimensions = { width: 100, height: 100 },
    fixedAspectRatio = 0.66666666666,
    onEditingCancel = null, //() => {},
    onEditingComplete = null, //() => {},
    onCropChnage = null, //() => {},
    imageUri = null,
  } = props;
  const [imageData, setImageData] = useRecoilState(imageDataState);

  // const [croppedImageData] = useRecoilState(croppedImageDataState);
  const [cropSize] = useRecoilState(cropSizeState);
  const [accumulatedPan] = useRecoilState(accumulatedPanState);

  const [ready, setReady] = useRecoilState(readyState);
  // const [, setEditingMode] = useRecoilState(editingModeState);
  // const [processing, setProcessing] = useRecoilState(processingState);
  const [processing] = useRecoilState(processingState);
  // const [isEdit] = useRecoilState(isEditState);
  const [cropStateString, setCropStateString] = useState("");
  const changedCrop = useChangedCrop();

  const onCropChangeComplete = async () => {
    if (onCropChnage !== null) {
      await new Promise((resolve) => setTimeout(() => resolve(), 100));
      const cropResult = await changedCrop();
      // console.log("crop result:", cropResult);
      await new Promise((resolve) => setTimeout(() => resolve(), 400));
      onCropChnage(cropResult);
    }
  };

  useEffect(() => {
    setCropStateString(JSON.stringify({ ...cropSize, ...accumulatedPan }));
  }, [cropSize, accumulatedPan]);

  useEffect(() => {
    if (!processing && ready) {
      // console.log("crop size:", cropSize);
      onCropChangeComplete();
    }
  }, [cropStateString]);

  const initialise = useCallback(async () => {
    if (imageUri) {
      const { width: pickerWidth, height: pickerHeight } =
        await ImageManipulator.manipulateAsync(imageUri, []);

      setImageData({
        uri: imageUri,
        width: pickerWidth,
        height: pickerHeight,
      });

      setReady(true);
    }
  }, []);

  const onBackPress = () => {
    // if (!isEdit) {
    //   onEditingCancel();
    // } else {
    //   setProcessing(true);

    //   initialise().then(() => {
    //     setEditingMode("crop");
    //     setProcessing(false);
    //   });
    // }
    onEditingCancel();
  };

  // const onSave = () => {
  //   onEditingComplete(imageData);
  // };
  const onSave = (image) => {
    if (onEditingComplete !== null) {
      onEditingComplete(image);
    }
  };

  useEffect(() => {
    initialise().catch(console.error);
  }, [imageUri]);

  return (
    <EditorContext.Provider
      value={{
        minimumCropDimensions,
        fixedAspectRatio,
        onBackPress,
        onSave,
        imageUri,
      }}
    >
      {/* <StatusBar hidden={true} /> */}
      <ImageEditorView
        controlBarVisible={!onEditingCancel && !onEditingComplete}
      />
    </EditorContext.Provider>
  );
}

export function ImageEditorView({ controlBarVisible }) {
  const [ready] = useRecoilState(readyState);
  const [processing] = useRecoilState(processingState);

  return (
    <>
      {ready ? (
        <View style={styles.container}>
          {controlBarVisible && <ControlBar />}
          <EditingWindow />
        </View>
      ) : null}
      {processing ? <Processing /> : null}
    </>
  );
}

export function ImageEditor(props) {
  return (
    // <Modal visible={true} style={{ flex: 1, zIndex: 1 }}>
    //   <RecoilRoot>
    //     <ImageEditorCore {...props} />
    //   </RecoilRoot>
    // </Modal>
    <View className={`w-full h-full ${props.className}`}>
      <RecoilRoot>
        <ImageEditorCore {...props} />
      </RecoilRoot>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#222",
  },
});
