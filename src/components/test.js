import { ImageEditor, ImageEditorView } from "expo-image-crop-editor";
import { useEffect, useState } from "react";
import { Button, Image, View } from "react-native";

export default function SelectImage({ imageUri = "", onCancelCrop }) {
  const [imageData, setImageData] = useState(null);
  const [editorVisible, setEditorVisible] = useState(false);

  return (
    <View>
      <ImageEditorView
        allowedTransformOperations={["crop"]}
        visible={imageUri === "" ? false : true}
        onCloseEditor={() => {
          onCancelCrop();
        }}
        imageUri={imageUri}
        fixedCropAspectRatio={1 / 1}
        lockAspectRatio={true}
        minimumCropDimensions={{
          width: 100,
          height: 100,
        }}
        onEditingComplete={(result) => {
          setImageData(result);
          onCancelCrop();
        }}
        mode="full"
      />
    </View>
  );
}
