export function contrastRatio(foreground, background) {
  const channel = (hex, index) => {
    const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance = (hex) =>
    0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

export const THEME_COLORS = {
  customGrey: "#2e2e2e",
  customBlue: "#00539c",
  customClearBlue: "#eaf0f6",
  white: "#ffffff",
  black: "#000000",
  gray800: "#262626"
};
