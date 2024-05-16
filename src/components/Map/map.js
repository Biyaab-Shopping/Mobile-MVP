import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { useContext, useEffect, useRef, useState } from "react";
import { HomePageContext } from "../../context/home";

export default function MapComponent({ currentRegion, setCurrentRegion }) {
  // const { currentRegion, setCurrentRegion } = useContext(HomePageContext);
  const [markerCoordinate, setMarkerCoordinate] = useState({
    latitude: currentRegion.latitude,
    longitude: currentRegion.longitude,
  });

  const [currentMapRegion, setCurrentMapRegion] = useState({
    ...currentRegion,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const [mounted, setMounted] = useState(false)
  const mapRef = useRef(null);

  const onRegionChange = (region, gesture) => {
    console.log("current region", region);
    setCurrentMapRegion({ ...currentMapRegion, ...region });
  };
  const onClickPoiMap = (event) => {
    const { coordinate, name } = event.nativeEvent;
    console.log("Clicked POI Name: ", name);
    console.log("Clicked POI Coordinate: ", coordinate);
    const { latitude, longitude } = coordinate;
    setCurrentRegion({ latitude, longitude });
  };

  const onPressMap = (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    console.log("Clicked Latitude: ", latitude);
    console.log("Clicked Longitude: ", longitude);
    // setMarkerCoordinate({ latitude: latitude, longitude: longitude });
    setCurrentRegion({ latitude, longitude });
    // Do something with the coordinates, such as updating state
  };

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return;
    console.log("debug", {
      ...currentMapRegion,
      ...currentRegion
    })
    mapRef.current.animateToRegion({
      ...currentMapRegion,
      ...currentRegion,
    });
    setMarkerCoordinate({
      latitude: currentRegion.latitude,
      longitude: currentRegion.longitude,
    });
  }, [currentRegion, mounted]);


  return (
    <MapView
      className="w-[100%] h-[200px] mt-2"
      onRegionChangeComplete={onRegionChange}
      ref={mapRef}
      initialRegion={{
        ...currentMapRegion,
      }}
      onPoiClick={onClickPoiMap}
      onPress={onPressMap}
      toolbarEnabled={false}
      pitchEnabled={false}
      cacheEnabled={false}
      userLocationCalloutEnabled={false}
      provider={PROVIDER_GOOGLE}
    >
      <Marker coordinate={{ ...markerCoordinate }} />
    </MapView>
  );
}
