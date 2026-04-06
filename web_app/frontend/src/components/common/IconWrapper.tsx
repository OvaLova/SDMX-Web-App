// components/common/IconWrapper.tsx
import React from "react";
import { SvgIconProps } from "@mui/material";
import { useAppTheme } from "../../contexts/ThemeContext";

interface IconWrapperProps extends SvgIconProps {
  icon: React.ElementType;
  size?: string;
}

export const IconWrapper: React.FC<IconWrapperProps> = ({
  icon: Icon,
  size = "1.2rem",
  sx,
  ...props
}) => {
  const { getIconStyle } = useAppTheme();

  return (
    <Icon
      sx={{
        ...getIconStyle(size),
        ...sx,
      }}
      {...props}
    />
  );
};
