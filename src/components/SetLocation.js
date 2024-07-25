import {
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Modal as RNModal,
  TouchableWithoutFeedback,
  StatusBar,
  Alert,
} from "react-native";
// import MapView, { Marker } from "react-native-maps";
import {
  Modal,
  ModalFooter,
  ModalTitle,
  ModalContent,
  ModalButton,
} from "react-native-modals";

import { useRecoilState } from "recoil";

import { locationInfosState, ratesState } from "../store/store";
import { useContext, useEffect, useMemo, useState } from "react";
import { HomePageContext } from "../context/home";
import MapComponent from "./Map/map.js";
import {
  getCoordinateFromAddress,
  getLocationInfo,
} from "../store/action/location.js";
import { IconButton } from "./IconButton/index.jsx";

export default function LocationSelect({
  isVisible = false,
  onToogleModalVisible,
}) {
  const [locationInfos, setLocationInfos] = useRecoilState(locationInfosState);
  const [rates] = useRecoilState(ratesState);
  const { currentRegion, setCurrentRegion } = useContext(HomePageContext);

  const [countryName, setCountryName] = useState("");
  const [pointLocationName, setPointLocationName] = useState("");
  const [currencyRate, setCurrencyRate] = useState(null);
  const [locationInfo, setLocationInfo] = useState({});
  const [locationInfoLoading, setLocationInfoLoading] = useState(false);

  const onSearchLocation = async (e) => {
    const locationName = e.nativeEvent.text;
    const { latitude, longitude } = await getCoordinateFromAddress(
      locationName
    );
    setCurrentRegion({
      latitude,
      longitude,
    });
  };

  const onChooseLocation = () => {
    if (locationInfoLoading) return;
    // console.log("chosen location info", locationInfo);
    if (locationInfos.findIndex(loc => loc.coordinate.latitude == locationInfo.coordinate.latitude || loc.coordinate.longitude == locationInfo.coordinate.longitude) !== -1) {
      Alert.alert("Alert", "Location already added");
      return;
    }
    setLocationInfos([...locationInfos, locationInfo]);
  };

  const getLocationInfoFunc = async () => {
    if (currentRegion.latitude !== null) {
      try {
        const locationInfo = await getLocationInfo({
          latitude: currentRegion.latitude,
          longitude: currentRegion.longitude,
          rates,
        });
        console.log("selected location info", locationInfo);
        setCountryName(locationInfo.country);
        setPointLocationName(locationInfo.pointName);
        locationInfo.currency
          ? setCurrencyRate(locationInfo.currency.rate)
          : setCurrencyRate("");
        setLocationInfo(locationInfo);
      } catch (err) {
        console.error("Error getting location info:", err);
      } finally {
        setLocationInfoLoading(false);
      }
    }
  };

  const removeLocationInfo = (index) => {
    let locationsData = [...locationInfos];
    locationsData.splice(index, 1);
    setLocationInfos([...locationsData]);
  };

  useEffect(() => {
    if (isVisible) {
      setLocationInfoLoading(true);
      getLocationInfoFunc();
    }
  }, [currentRegion, isVisible]);

  const locationPart = useMemo(() => {
    return locationInfos.map((el, index) => {
      return (
        <View
          className="flex-row items-center w-full border-b-2 py-1"
          key={`location info - ${index}`}
        >
          <Text>{index + 1}.</Text>
          <View className="mr-auto ml-2">
            <Text>{el.pointName}</Text>
            <Text>{`currency: 1 USD -> ${rates[el.currency.name]} ${
              el.currency.name
            }`}</Text>
          </View>
          <Pressable>
            <IconButton
              type="EvilIcons"
              size={20}
              iconID={"close"}
              color="black"
              onPress={() => removeLocationInfo(index)}
            ></IconButton>
          </Pressable>
        </View>
      );
    });
  }, [locationInfos]);

  return (
    <RNModal
      onRequestClose={onToogleModalVisible}
      transparent
      animationType="fade"
      style={{
        backgroundColor: "rgba(0,0,0,0.5)",
      }}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <View
          style={{
            width: "90%",
            backgroundColor: "white",
            borderRadius: 10,
          }}
        >
          <View
            style={{
              paddingVertical: 15,
              paddingHorizontal: 20,
              borderBottomWidth: 1,
              borderBottomColor: "#dad9dc",
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: "600",
              }}
            >
              Choose the location
            </Text>
          </View>
          <View
            style={{
              paddingTop: 10,
              paddingHorizontal: 20,
            }}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              className="w-full max-h-[50vh] bg-white"
            >
              <View className="mt-2">
                <TextInput
                  className="w-full border-2 border-indigo-500 rounded shadow p-1"
                  placeholder="Please input location name..."
                  onSubmitEditing={onSearchLocation}
                ></TextInput>
              </View>
              <MapComponent
                setCurrentRegion={setCurrentRegion}
                currentRegion={currentRegion}
              />
              <TouchableOpacity activeOpacity={1}>
                <View className="mt-2">
                  <View className="flex-row">
                    <Text className="font-bold">Country: </Text>
                    <Text>{countryName}</Text>
                  </View>
                  <Text className="font-bold">Point Location Name:</Text>
                  <Text>{pointLocationName}</Text>
                  <View className="flex-row">
                    <Text className="font-bold">Currency:</Text>
                    <Text>
                      {" "}
                      1 USD{" "}
                      {currencyRate &&
                        `-> ${currencyRate} ${locationInfo?.currency?.name}`}
                    </Text>
                  </View>
                </View>

                <View className="w-full mt-4">{locationPart}</View>
              </TouchableOpacity>
              <View style={{height: 20}} />
            </ScrollView>
          </View>
          <View style={{
            flexDirection: 'row',
          }}>
            {
              ["Choose", "Close"].map((btn, index) => {
                const isDisabled = index == 0 && locationInfoLoading;
                const onPress = index == 0 ? onChooseLocation : onToogleModalVisible;
                return (
                  <TouchableWithoutFeedback key={index} disabled={isDisabled} onPress={() => onPress()}>
                    <View style={{
                      height: 60,
                      width: '50%',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderColor: "#f3f4f6",
                      borderTopWidth: 1,
                      borderLeftWidth: index == 1 ? 1 : 0,
                    }}>
                      <Text style={{
                        color: "#084de0",
                        fontWeight: '600',
                        fontSize: 18
                      }}>{btn}</Text>
                    </View>
                  </TouchableWithoutFeedback>
                )
              })
            }
          </View>
        </View>
      </View>
    </RNModal>
  );

  // return (
  //   <Modal
  //     width={0.9}
  //     visible={isVisible}
  //     rounded
  //     // overlayBackgroundColor="white"
  //     actionsBordered
  //     onTouchOutside={onToogleModalVisible}
  //     modalTitle={
  //       <ModalTitle
  //         title="Choose the location"
  //         align="left"
  //         className="border-b-2"
  //       />
  //     }
  //     footer={
  //       <ModalFooter>
  //         <ModalButton
  //           text="Choose"
  //           disabled={locationInfoLoading}
  //           bordered
  //           onPress={() => {
  //             console.log("Choose button pressed");
  //             onChooseLocation();
  //           }}
  //           key="button-1"
  //         />
  //         <ModalButton
  //           text="Close"
  //           bordered
  //           onPress={onToogleModalVisible}
  //           key="button-2"
  //         />
  //       </ModalFooter>
  //     }
  //     className="z-10"
  //   >
  //     <ModalContent className="bg-[#fff]">
  //       {/* <SafeAreaView className=""> */}
  //       <ScrollView
  //         showsVerticalScrollIndicator={false}
  //         className="w-full max-h-[50vh] bg-white"
  //       >
  //         <View className="mt-2">
  //           <TextInput
  //             className="w-full border-2 border-indigo-500 rounded shadow p-1"
  //             placeholder="Please input location name..."
  //             onSubmitEditing={onSearchLocation}
  //           ></TextInput>
  //         </View>
  //         <MapComponent
  //           setCurrentRegion={setCurrentRegion}
  //           currentRegion={currentRegion}
  //         />
  //         <TouchableOpacity activeOpacity={1}>
  //           <View className="mt-2">
  //             <View className="flex-row">
  //               <Text className="font-bold">Country: </Text>
  //               <Text>{countryName}</Text>
  //             </View>
  //             <Text className="font-bold">Point Location Name:</Text>
  //             <Text>{pointLocationName}</Text>
  //             <View className="flex-row">
  //               <Text className="font-bold">Currency:</Text>
  //               <Text>
  //                 {" "}
  //                 1 USD{" "}
  //                 {currencyRate &&
  //                   `-> ${currencyRate} ${locationInfo?.currency?.name}`}
  //               </Text>
  //             </View>
  //           </View>

  //           <View className="w-full mt-4">{locationPart}</View>
  //         </TouchableOpacity>
  //       </ScrollView>
  //       {/* </SafeAreaView> */}
  //     </ModalContent>
  //   </Modal>
  // );
}
