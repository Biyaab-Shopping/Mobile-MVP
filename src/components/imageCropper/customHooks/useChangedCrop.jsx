import { useRecoilState } from "recoil";
import {
  accumulatedPanState,
  cropSizeState,
  imageBoundsState,
  imageDataState,
  imageScaleFactorState,
  processingState,
} from "../Store";
import * as ImageManipulator from "expo-image-manipulator";
import { Alert } from "react-native";

export const useChangedCrop = () => {
  const [accumulatedPan] = useRecoilState(accumulatedPanState);
  const [imageBounds] = useRecoilState(imageBoundsState);
  const [imageScaleFactor] = useRecoilState(imageScaleFactorState);
  const [cropSize] = useRecoilState(cropSizeState);
  const [, setProcessing] = useRecoilState(processingState);
  const [imageData] = useRecoilState(imageDataState);

  return async () => {
    try {
      const croppingBounds = {
        originX: Math.round(
          (accumulatedPan.x - imageBounds.x) * imageScaleFactor
        ),
        originY: Math.round(
          (accumulatedPan.y - imageBounds.y) * imageScaleFactor
        ),
        width: Math.round(cropSize.width * imageScaleFactor),
        height: Math.round(cropSize.height * imageScaleFactor),
      };
      setProcessing(true);

      const cropResult = await ImageManipulator.manipulateAsync(imageData.uri, [
        { crop: croppingBounds },
      ]);
      setProcessing(false);
      return { ...cropResult };
    } catch (error) {
      setProcessing(false);
      Alert.alert("An error occurred while editing.");
    }
  };
};
