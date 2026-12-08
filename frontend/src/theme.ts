// Palette sampled from the Expo icon template: deep indigo, vivid violet, cyan.
export const colors = {
  ink: "#080121", // page background (bottom of the icon gradient)
  plum: "#270750", // top of the icon gradient
  surface: "rgba(255,255,255,0.04)", // inputs and chips
  line: "rgba(196,181,253,0.18)", // hairlines and borders
  violet: "#5B18E2", // main brand colour
  violetBright: "#8A4DFF",
  blueViolet: "#4439C5",
  lilac: "#C4B5FD", // links and soft text
  cyan: "#69E0E8", // the one accent: focus, links, small details
  text: "#F5F2FF",
  textDim: "#A99FD1",
  danger: "#FF7A90",
  // Used only for tiny details (a line, a ring). The app itself stays violet and cyan.
  pride: ["#FF5F6D", "#FFA23E", "#FFE156", "#4BD68B", "#4DA3FF", "#A06BFF"] as [string, string, ...string[]],
};

export const fonts = {
  display: "Fraunces_600SemiBold",
  displayItalic: "Fraunces_400Regular_Italic",
  body: "DMSans_400Regular",
  bodyMedium: "DMSans_500Medium",
  bodyBold: "DMSans_700Bold",
};

// One place for every text size, so the whole app stays small and consistent (Notion-like).
export const type = {
  wordmark: 30,
  title: 26,
  subtitle: 14.5,
  body: 14,
  input: 15,
  label: 12.5,
  button: 15,
  small: 12.5,
  tiny: 11.5,
};

export const radius = { field: 10, button: 12, chip: 999 };
