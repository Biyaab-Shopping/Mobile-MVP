import { TouchableOpacity } from "react-native";
import { Icon } from "./Icon";

export function IconButton({
  text,
  iconID,
  size,
  color,
  type,
  className,
  ...buttonProps
}) {
  const iconProps = { text, iconID, size, color, type };
  return (
    <TouchableOpacity className={className} {...buttonProps}>
      <Icon {...iconProps} />
    </TouchableOpacity>
  );
}
