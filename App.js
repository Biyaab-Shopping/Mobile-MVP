import { View } from "react-native";
import { ModalPortal } from "react-native-modals";
import Home from "./src/pages/Home";
import { RecoilRoot } from "recoil";

export default function App() {
  return (
    <View className="flex-1">
      <RecoilRoot>
        <Home />
      </RecoilRoot>
      <ModalPortal />
    </View>
  );
}
