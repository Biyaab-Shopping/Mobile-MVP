import { ImageEditor } from "./imageCropper/index";

export default function ImageCropper({ image, onCancelCrop, onChangeCrop }) {
  return (
    <ImageEditor
      imageUri={image.uri}
      fixedAspectRatio={null}
      minimumCropDimensions={{
        width: 50,
        height: 50,
      }}
      onEditingCancel={() => {
        console.log("onEditingCancel");
        onCancelCrop();
      }}
      // onEditingComplete={(image) => {
      //   console.log(image);
      // }}
      onCropChnage={(croppedImage) => {
        console.log("crop is changed: ", croppedImage);
        onChangeCrop(croppedImage);
      }}
    />
  );
}
