import { useContext, useState, useRef, useEffect } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useRecoilState } from "recoil";
import { accumulatedPanState, cropSizeState, imageBoundsState } from "./Store";
import {
  GestureHandlerRootView,
  PanGestureHandler,
  State,
} from "react-native-gesture-handler";
import { EditorContext } from "./context/editor";

const horizontalSections = ["top", "middle", "bottom"];
const verticalSections = ["left", "middle", "right"];

const ImageCropOverlay = () => {
  const [selectedFrameSection, setSelectedFrameSection] = useState("");
  const [cropSize, setCropSize] = useRecoilState(cropSizeState);
  const [imageBounds] = useRecoilState(imageBoundsState);
  const [accumulatedPan, setAccumulatedPan] =
    useRecoilState(accumulatedPanState);
  const { fixedAspectRatio, minimumCropDimensions } = useContext(EditorContext);
  const [animatedCropSize] = useState({
    width: new Animated.Value(cropSize.width),
    height: new Animated.Value(cropSize.height),
  });
  const panX = useRef(new Animated.Value(imageBounds.x));
  const panY = useRef(new Animated.Value(imageBounds.y));

  useEffect(() => {
    checkCropBounds({
      translationX: 0,
      translationY: 0,
    });
    animatedCropSize.height.setValue(cropSize.height);
    animatedCropSize.width.setValue(cropSize.width);
  }, [cropSize]);

  useEffect(() => {
    let newSize = { width: 0, height: 0 };
    const { width, height } = imageBounds;
    const imageAspectRatio = width / height;

    console.log("fixedAspectRatio", fixedAspectRatio);
    if (fixedAspectRatio !== null && fixedAspectRatio !== undefined) {
      if (fixedAspectRatio < imageAspectRatio) {
        newSize.height = height;
        newSize.width = height * fixedAspectRatio;
      } else {
        newSize.width = width;
        newSize.height = width / fixedAspectRatio;
      }
    } else {
      newSize = { width, height };
    }

    setCropSize(newSize);
  }, [imageBounds]);

  const isMovingSection = () =>
    selectedFrameSection === "topmiddle" ||
    selectedFrameSection === "middleleft" ||
    selectedFrameSection === "middleright" ||
    selectedFrameSection === "middlemiddle" ||
    selectedFrameSection === "bottommiddle";

  const isLeft = selectedFrameSection.endsWith("left");
  const isTop = selectedFrameSection.startsWith("top");

  const onOverlayMove = ({ nativeEvent }) => {
    if (selectedFrameSection !== "") {
      if (isMovingSection()) {
        Animated.event(
          [
            {
              translationX: panX.current,
              translationY: panY.current,
            },
          ],
          { useNativeDriver: false }
        )(nativeEvent);
      } else {
        const { x, y } = getTargetCropFrameBounds(nativeEvent);

        if (isTop) {
          panY.current.setValue(-y);
        }

        if (isLeft) {
          panX.current.setValue(-x);
        }

        animatedCropSize.width.setValue(cropSize.width + x);
        animatedCropSize.height.setValue(cropSize.height + y);
      }
    } else {
      const { x, y } = nativeEvent;
      const { width: initialWidth, height: initialHeight } = cropSize;
      let position = "";

      if (y / initialHeight < 0.333) {
        position = position + "top";
      } else if (y / initialHeight < 0.667) {
        position = position + "middle";
      } else {
        position = position + "bottom";
      }

      if (x / initialWidth < 0.333) {
        position = position + "left";
      } else if (x / initialWidth < 0.667) {
        position = position + "middle";
      } else {
        position = position + "right";
      }

      setSelectedFrameSection(position);
    }
  };

  const getTargetCropFrameBounds = ({ translationX, translationY }) => {
    let x = 0;
    let y = 0;
    if (fixedAspectRatio !== null && fixedAspectRatio !== undefined) {
      if (translationX && translationY) {
        if (translationX < translationY) {
          x = (isLeft ? -1 : 1) * translationX;
          y = x / fixedAspectRatio;
        } else {
          y = (isTop ? -1 : 1) * translationY;
          x = y * fixedAspectRatio;
        }
      }
    } else {
      x = (isLeft ? -1 : 1) * translationX;
      y = (isTop ? -1 : 1) * translationY;
    }

    return { x, y };
  };

  const onOverlayRelease = (nativeEvent) => {
    isMovingSection()
      ? checkCropBounds(nativeEvent)
      : checkResizeBounds(nativeEvent);
    setSelectedFrameSection("");
  };

  const onHandlerStateChange = ({ nativeEvent }) => {
    if (nativeEvent.state === State.END) onOverlayRelease(nativeEvent);
  };

  const checkCropBounds = ({ translationX, translationY }) => {
    let accDx = accumulatedPan.x + translationX;

    if (accDx <= imageBounds.x) {
      accDx = imageBounds.x;
    } else if (accDx + cropSize.width > imageBounds.width + imageBounds.x) {
      accDx = imageBounds.x + imageBounds.width - cropSize.width;
    }

    let accDy = accumulatedPan.y + translationY;

    if (accDy <= imageBounds.y) {
      accDy = imageBounds.y;
    } else if (accDy + cropSize.height > imageBounds.height + imageBounds.y) {
      accDy = imageBounds.y + imageBounds.height - cropSize.height;
    }

    panX.current.setValue(0);
    panY.current.setValue(0);
    setAccumulatedPan({ x: accDx, y: accDy });
  };

  const checkResizeBounds = ({ translationX, translationY }) => {
    let { width: maxWidth, height: maxHeight } = imageBounds;
    const { width: minWidth, height: minHeight } = minimumCropDimensions;
    console.log("debug", maxHeight, maxWidth, minWidth, minHeight);

    if (fixedAspectRatio !== null && fixedAspectRatio !== undefined) {
      const height = maxWidth / fixedAspectRatio;
      if (maxHeight > height) maxHeight = height;

      const width = maxHeight * fixedAspectRatio;
      if (maxWidth > width) maxWidth = width;
    }

    const { x, y } = getTargetCropFrameBounds({ translationX, translationY });
    const animatedWidth = cropSize.width + x;
    const animatedHeight = cropSize.height + y;
    let finalHeight = animatedHeight;
    let finalWidth = animatedWidth;

    if (fixedAspectRatio !== null && fixedAspectRatio !== undefined) {
      if (animatedHeight > maxHeight) {
        finalHeight = maxHeight;
        finalWidth = finalHeight * fixedAspectRatio;
      } else if (animatedHeight < minHeight) {
        finalHeight = minHeight;
        finalWidth = finalHeight * fixedAspectRatio;
      }

      if (animatedWidth > maxWidth) {
        finalWidth = maxWidth;
        finalHeight = maxHeight;
      } else if (animatedWidth < minWidth) {
        finalWidth = minWidth;
        finalHeight = finalWidth / fixedAspectRatio;
      }
    } else {
      if (animatedHeight > maxHeight) {
        finalHeight = maxHeight;
      } else if (animatedHeight < minHeight) {
        finalHeight = minHeight;
      }

      if (animatedWidth > maxWidth) {
        finalWidth = maxWidth;
        finalHeight = maxHeight;
      } else if (animatedWidth < minWidth) {
        finalWidth = minWidth;
      }
    }

    setAccumulatedPan({
      x: accumulatedPan.x + (isLeft ? -x : 0),
      y: accumulatedPan.y + (isTop ? -y : 0),
    });

    panX.current.setValue(0);
    panY.current.setValue(0);

    setCropSize({
      height: finalHeight,
      width: finalWidth,
    });
  };

  return (
    <View style={styles.container}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <PanGestureHandler
          onGestureEvent={onOverlayMove}
          onHandlerStateChange={(e) => onHandlerStateChange(e)}
        >
          <Animated.View
            style={[
              styles.overlay,
              animatedCropSize,
              {
                transform: [
                  { translateX: Animated.add(panX.current, accumulatedPan.x) },
                  { translateY: Animated.add(panY.current, accumulatedPan.y) },
                ],
              },
            ]}
          >
            {horizontalSections.map((horizontalSection) => {
              return (
                <View style={styles.sectionRow} key={horizontalSection}>
                  {verticalSections.map((verticalSection) => {
                    const key = horizontalSection + verticalSection;
                    return (
                      <View style={[styles.defaultSection]} key={key}>
                        {key === "topleft" ||
                        key === "topright" ||
                        key === "bottomleft" ||
                        key === "bottomright" ? (
                          <View
                            style={[
                              styles.cornerMarker,
                              horizontalSection === "top"
                                ? {
                                    top: -4,
                                    borderTopWidth: 7,
                                    borderBottomEndRadius: 0,
                                    borderBottomStartRadius: 0,
                                  }
                                : {
                                    bottom: -4,
                                    borderBottomWidth: 7,
                                    borderTopLeftRadius: 0,
                                    borderTopRightRadius: 0,
                                  },
                              verticalSection === "left"
                                ? {
                                    left: -4,
                                    borderLeftWidth: 7,
                                    borderTopRightRadius: 0,
                                    borderBottomRightRadius: 0,
                                  }
                                : {
                                    right: -4,
                                    borderRightWidth: 7,
                                    borderTopLeftRadius: 0,
                                    borderBottomLeftRadius: 0,
                                  },
                            ]}
                          />
                        ) : null}
                      </View>
                    );
                  })}
                </View>
              );
            })}
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </View>
  );
};

export { ImageCropOverlay };

const styles = StyleSheet.create({
  container: {
    height: "100%",
    width: "100%",
    position: "absolute",
  },
  overlay: {
    height: 40,
    width: 40,
    backgroundColor: "#33333355",
    borderColor: "#ffffff88",
    // borderWidth: 1,
    borderWidth: 0,
  },
  sectionRow: {
    flexDirection: "row",
    flex: 1,
  },
  defaultSection: {
    flex: 1,
    // borderWidth: 0.5,
    borderWidth: 0,
    borderColor: "#ffffff88",
    justifyContent: "center",
    alignItems: "center",
  },
  cornerMarker: {
    position: "absolute",
    borderColor: "#ffffff",
    height: 30,
    width: 30,
    borderRadius: 15,
  },
});
