import { View, Text, StyleSheet } from "react-native";
import {
  AntDesign,
  Entypo,
  EvilIcons,
  Feather,
  FontAwesome,
  FontAwesome5,
  FontAwesome6,
  Fontisto,
  Foundation,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
  Octicons,
  SimpleLineIcons,
  Zocial,
} from "@expo/vector-icons";

export function Icon({
  iconID,
  text = null,
  size = 26,
  color = "white",
  type = "material",
}) {
  const icon = (props) => {
    switch (type) {
      case "AntDesign":
        return <AntDesign {...props} />;
      case "Entypo":
        return <Entypo {...props} />;
      case "EvilIcons":
        return <EvilIcons {...props} />;
      case "Feather":
        return <Feather {...props} />;
      case "FontAwesome":
        return <FontAwesome {...props} />;
      case "FontAwesome5":
        return <FontAwesome5 {...props} />;
      case "FontAwesome6":
        return <FontAwesome6 {...props} />;
      case "Fontisto":
        return <Fontisto {...props} />;
      case "Foundation":
        return <Foundation {...props} />;
      case "Ionicons":
        return <Ionicons {...props} />;
      case "MaterialCommunityIcons":
        return <MaterialCommunityIcons {...props} />;
      case "MaterialIcons":
        return <MaterialIcons {...props} />;
      case "Octicons":
        return <Octicons {...props} />;
      case "SimpleLineIcons":
        return <SimpleLineIcons {...props} />;
      case "Zocial":
        return <Zocial {...props} />;
    }
  };
  return (
    <View style={styles.container}>
      {icon({ size, name: iconID, color })}
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // height: 64,
    // width: 80,
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    // paddingVertical: 8,
  },
  text: {
    color: "#fff",
    textAlign: "center",
  },
});
