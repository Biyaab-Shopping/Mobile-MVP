import { TouchableOpacity } from "react-native";
import { Icon } from "./Icon";

export function IconButton(props) {
  const { text, iconID, size, color, type, className, ...buttonProps } = props;
  console.log("className", props);
  const iconProps = { text, iconID, size, color, type };
  return (
    <TouchableOpacity className={className} {...buttonProps}>
      <Icon {...iconProps} />
    </TouchableOpacity>
  );
}
