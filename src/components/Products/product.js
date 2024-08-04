import { MaterialIcons } from "@expo/vector-icons";
import { Image, Linking, Pressable, Text, View } from "react-native";
import { AirbnbRating } from "react-native-ratings";

export default function ProductItem({ el = {}, mode = "text", index = "" }) {
  const onOpenLink = async (link) => {
    if (!link) {
      alert("Url is invalid");
      return;
    }
    Linking.openURL(link).catch((err) => {
      console.log("open link error", err);
    });
  };
  return (
    <View
      className="border-[2px] border-gray-300 py-2 px-3 rounded-[10px] mb-2 flex justify-center"
      key={index + "-child"}
    >
      <Text className="border-b-[1px] border-gray-300 py-1">
        Location: {el.locationInfo}
      </Text>
      <View className="py-1">
        <Pressable
          onPress={() => onOpenLink(el?.product_link || el?.link)}
          className="w-full flex-row justify-center mt-2"
        >
          <Image
            src={el.thumbnail}
            alt={el.title}
            className="w-[100px] h-[100px]"
          ></Image>
        </Pressable>
        <Text className="font-bold mt-2">{el.title}</Text>
        {el.rating !== null && (
          <View className="flex-row gap-1 items-center mt-2 flex-wrap">
            <Text className="text-[12px] font-bold">{el.rating}</Text>
            <View className="mt-1">
              <AirbnbRating
                size={15}
                defaultRating={Math.round(el.rating)}
                showRating={false}
                isDisabled
              />
            </View>
            <Text className="text-[12px] font-bold">{el.reviews}</Text>
            <MaterialIcons name="rate-review" size={15} color="black" />
          </View>
        )}
        {el.usd_price !== 0 && (
          <View className="mt-2">
            {/* <Text>{`Price:`}</Text> */}
            <Text>{`${el.real_price} -> ${el.usd_price} USD`}</Text>
          </View>
        )}
      </View>

      <View className="border-t-[1px] border-gray-300 py-1">
        <Pressable
          onPress={() => onOpenLink(el.link)}
          className="flex-row items-center flex-wrap"
        >
          {mode !== "text" && el.source_icon && (
            <Image
              src={el.source_icon}
              alt="source icon"
              className="w-[20px] h-[20px] mr-[10px]"
            ></Image>
          )}
          <Text className="text-blue-500 text-[15px]">{el.source}</Text>
        </Pressable>
        {mode === "text" && (
          <>
            <Text>{el.delivery}</Text>
            {el.store_rating !== undefined ? (
              <View className="flex-row items-center">
                <Text className=" mr-[10px]">{el.store_rating}/5</Text>
                <View className="">
                  <AirbnbRating
                    size={15}
                    count={1}
                    defaultRating={1}
                    showRating={false}
                    isDisabled
                  />
                </View>
                <Text className=" mx-[10px]">{el.store_reviews}</Text>
                <MaterialIcons name="rate-review" size={15} color="black" />
              </View>
            ) : null}
          </>
        )}
      </View>
      {mode === "text" && el.number_of_comparisons !== null ? (
        <View className="border-t-[1px] border-gray-300 py-1">
          <Pressable
            className="py-1"
            onPress={() => onOpenLink(el.comparison_link)}
          >
            <Text className="text-blue-500">
              Compares prices from {el.number_of_comparisons}
              stores
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
