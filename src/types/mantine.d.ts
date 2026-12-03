import type { DefaultMantineColor } from "@mantine/core";

type CustomColors =
  | "danger"
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | DefaultMantineColor;

declare module "@mantine/core" {
  export interface MantineThemeColorsOverride {
    colors: Record<CustomColors, MantineColorsTuple>;
  }
}
