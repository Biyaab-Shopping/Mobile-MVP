import { useContext, useEffect } from "react";

import { Text, View } from "react-native";
//components
import { IconButton } from "../IconButton";
import { DropdownComponent1 } from "../Dropdown";
import ProductItem from "./product";
//context
import { HomePageContext } from "../../context/home";

export default function ProductsPart() {
  const soterBys = [
    { label: "Price", value: "price" },
    { label: "Rating", value: "rating" },
    { label: "Reviews", value: "reviews" },
    { label: "Source", value: "source" },
  ];

  const {
    loading,
    setLoading,
    displayData,
    setDisplayData,
    mode,
    sorterByFunc,
    sorter,
    setSorter,
    sorterBy,
    setSorterBy,
  } = useContext(HomePageContext);

  useEffect(() => {
    sorterByFunc();
    // eslint-disable-next-line
  }, [sorterBy, sorter]);

  const onChangeSorterBy = (item) => {
    if (displayData.length > 0) {
      setLoading(true);
      setDisplayData([]);
      setSorterBy(item.value);
    }
  };

  const onToogleSorter = () => {
    if (displayData.length > 0) {
      setLoading(true);
      setDisplayData([]);
      setSorter(!sorter);
    }
  };

  return (
    <View className="px-2 pb-5">
      <View className="w-[100%] flex-row gap-2 items-center justify-end">
        <IconButton
          iconID={
            sorter
              ? "sort-alphabetical-ascending"
              : "sort-alphabetical-descending"
          }
          size={24}
          color="black"
          type={"MaterialCommunityIcons"}
          onPress={onToogleSorter}
          disable={loading}
        />
        <View className="w-[50%]">
          <DropdownComponent1
            dropdownData={soterBys}
            placeholder="Select Sorter"
            defaultValue={"price"}
            dropdownLabel="Sorter by"
            onChange={onChangeSorterBy}
            disable={loading}
          />
        </View>
      </View>
      <View className="w-full py-2 px-3">
        {loading === true ? (
          <View className="w-full">
            <Text className="text-center text-lg">Loading...</Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between grid grid-flow-dense">
            {displayData.map((el, index) => (
              <View className="w-[48%]" key={index}>
                <ProductItem
                  el={el}
                  index={el.title + "-" + index}
                  mode={mode}
                />
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
