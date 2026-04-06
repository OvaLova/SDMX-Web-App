import React from "react";
import { Stack, Chip } from "@mui/material";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import StoreIcon from "@mui/icons-material/Store";
import { useAppTheme } from "../../contexts/ThemeContext";

interface ShowcaseChipsProps {
  allProviders: string[];
  activeProviders: string[];
}

export const ShowcaseChips: React.FC<ShowcaseChipsProps> = ({
  allProviders,
  activeProviders,
}) => {
  const { getIconStyle } = useAppTheme();
  const iconStyle = getIconStyle();
  return (
    <Stack direction="row" spacing={1}>
      <Chip
        icon={<StoreIcon sx={iconStyle} />}
        label={`${allProviders.length} total providers`}
        variant="outlined"
      />
      <Chip
        icon={<AccountBalanceIcon sx={iconStyle} />}
        label={`${activeProviders.length} default providers`}
        variant="outlined"
      />
    </Stack>
  );
};
