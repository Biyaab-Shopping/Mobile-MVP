import { ImageEditor } from "./imageCropper/index";

export default function ImageCropper({ uri, onCancelCrop }) {
  return (
    <ImageEditor
      imageUri={uri}
      fixedAspectRatio={4 / 3}
      minimumCropDimensions={{
        width: 50,
        height: 50,
      }}
      onEditingCancel={() => {
        console.log("onEditingCancel");
        onCancelCrop();
      }}
      onEditingComplete={(image) => {
        console.log(image);
      }}
      onCropChnage={(image) => {
        console.log("crop is changed: ", image);
      }}
    />
  );
}
