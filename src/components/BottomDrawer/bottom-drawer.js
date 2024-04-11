import { styled } from "nativewind";
import React, { useRef } from "react";
import { Animated, Dimensions, PanResponder, Platform, View } from "react-native";
import { IconButton } from "../IconButton";

const { height, width } = Dimensions.get("window");

export const DrawerState = {
  Open: Platform.OS === 'android' ? height - 125 : height - 160,
  Peek: 230,
  Closed: 0,
};

// const HorizontalLine = styled(View)`
//   margin: 25px 0px 15px 0px;
//   height: 1px;
//   width: 100%;
//   background-color: #d3d3d3;
// `;

export const animateMove = (y, toValue, callback) => {
  Animated.spring(y, {
    toValue: -toValue,
    tension: 20,
    useNativeDriver: false,
  }).start((finished) => {
    /* Optional: But the purpose is to call this after the the animation has finished. Eg. Fire an event that will be listened to by the parent component */
    finished && callback && callback();
  });
};

export const getNextState = (currentState, val, margin) => {
  switch (currentState) {
    case DrawerState.Peek:
      return val >= currentState + margin
        ? DrawerState.Open
        : val <= DrawerState.Peek - margin
          ? DrawerState.Closed
          : DrawerState.Peek;
    case DrawerState.Open:
      return val >= currentState
        ? DrawerState.Open
        : val <= DrawerState.Peek
          ? DrawerState.Closed
          : DrawerState.Peek;
    case DrawerState.Closed:
      return val >= currentState + margin
        ? val <= DrawerState.Peek + margin
          ? DrawerState.Peek
          : DrawerState.Open
        : DrawerState.Closed;
    default:
      return currentState;
  }
};

const BottomDrawer = ({
  children,
  onDrawerStateChange = (nextState) => {
    console.log(nextState, height);
  },
}) => {
  // const { height } = Dimensions.get("window");
  /* Declare initial value of y. In this case, we want it to be closed when the component is closed */
  const y = React.useRef(new Animated.Value(DrawerState.Closed)).current;
  /* Declare another variable to keep track of the state. We need a separate variable for this because y will also change whilst the user is in the process of moving the drawer up or down */
  const state = React.useRef(new Animated.Value(DrawerState.Closed)).current;
  const margin = 0.05 * height;
  const movementValue = (moveY) => height - moveY;

  /* This event is triggered when the animated view is moving. We want the user to be able to drag/swipe up or down and the drawer should move simultaneously. */
  const onPanResponderMove = (_, { moveY }) => {
    if (Platform.OS === 'android' && moveY < 100) return;
    if (Platform.OS !== 'android' && moveY < 135) return;
    const val = movementValue(moveY);
    animateMove(y, val);
    // y.setValue(val)
  };

  /* Here is where we snap the drawer to the desired state - open, peek or closed */
  const onPanResponderRelease = (_, { moveY }) => {
    const valueToMove = movementValue(moveY);
    const nextState = getNextState(state._value, valueToMove, margin);
    state.setValue(nextState);
    animateMove(y, nextState, onDrawerStateChange(nextState));
  };

  /* This determines if the responder should do something. In this scenario, it is set to true when the distance moved by Y is greater than or equal to 10, or lesser than or equal to -10. */
  const onMoveShouldSetPanResponder = (_, { dy }) => Math.abs(dy) >= 10;

  /* Here we're creating a panResponder object and assigning th event handlers to it. */
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder,
      onStartShouldSetPanResponderCapture: onMoveShouldSetPanResponder,
      onPanResponderMove,
      onPanResponderRelease,
    })
  ).current;

  const borderRadius = y.interpolate({
    inputRange: [-DrawerState.Open, -DrawerState.Peek],
    outputRange: [0, 25],
    extrapolate: "clamp",
  });
  const onScrollBottom = () => {
    console.log('here')
    animateMove(y, DrawerState.Closed)
  }
  return (
    <Animated.View
      style={[
        {
          width: width,
          height: height,
          backgroundColor: "#fff",
          borderRadius: borderRadius,
          position: "absolute",
          bottom: -height + 100,
          /* Refers to y variable which changes as the user performs a gesture */
          transform: [{ translateY: y }],
        },
      ]}
      className='z-[10]'
      /* Refers to the PanResponder created above */
      {...panResponder.panHandlers}
    >
      {/* <HorizontalLine /> */}
      <View className="mt-[50px] mx-0 mb-[15px] h-[1px] w-full bg-[#d3d3d3]" />
      <View className="absolute top-5 left-3 z-[11]">
        <IconButton onPress={onScrollBottom} iconID='down' type='AntDesign' size={24} color={"black"} />
      </View>
      {children}
    </Animated.View>
  );
};

export default BottomDrawer;