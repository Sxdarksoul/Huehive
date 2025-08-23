export interface ColorHSL {
  h: number // hue (0-360)
  s: number // saturation (0-100)
  l: number // lightness (0-100)
}

export interface ColorAnalysis {
  primary: ColorHSL
  temperature: "warm" | "cool" | "neutral"
  intensity: "light" | "medium" | "dark"
  season: "spring" | "summer" | "autumn" | "winter"
}

// Convert color name to HSL values
export const colorToHSL = (colorName: string): ColorHSL => {
  const colorMap: Record<string, ColorHSL> = {
    // Neutrals
    white: { h: 0, s: 0, l: 100 },
    black: { h: 0, s: 0, l: 0 },
    grey: { h: 0, s: 0, l: 50 },
    gray: { h: 0, s: 0, l: 50 },
    charcoal: { h: 0, s: 0, l: 25 },
    cream: { h: 60, s: 25, l: 95 },
    "off-white": { h: 60, s: 10, l: 95 },
    beige: { h: 60, s: 25, l: 85 },
    tan: { h: 30, s: 35, l: 70 },
    sand: { h: 45, s: 30, l: 80 },

    // Blues
    "navy blue": { h: 220, s: 100, l: 25 },
    "light blue": { h: 195, s: 53, l: 79 },
    "sky blue": { h: 197, s: 71, l: 73 },
    "powder blue": { h: 187, s: 52, l: 80 },
    "denim blue": { h: 210, s: 44, l: 49 },
    teal: { h: 180, s: 100, l: 25 },
    "slate grey": { h: 210, s: 13, l: 50 },

    // Greens
    "olive green": { h: 60, s: 25, l: 35 },
    "mint green": { h: 150, s: 60, l: 80 },
    "forest green": { h: 120, s: 61, l: 34 },
    "olive brown": { h: 60, s: 20, l: 30 },

    // Reds/Pinks
    red: { h: 0, s: 100, l: 50 },
    "baby pink": { h: 350, s: 100, l: 88 },
    "dusty rose": { h: 330, s: 38, l: 62 },
    coral: { h: 16, s: 100, l: 66 },
    peach: { h: 28, s: 100, l: 86 },
    burgundy: { h: 345, s: 63, l: 39 },
    maroon: { h: 0, s: 100, l: 25 },

    // Yellows/Oranges
    yellow: { h: 60, s: 100, l: 50 },
    "light yellow": { h: 60, s: 100, l: 90 },
    mustard: { h: 51, s: 100, l: 50 },
    rust: { h: 18, s: 100, l: 40 },
    terracotta: { h: 14, s: 70, l: 56 },

    // Browns
    brown: { h: 30, s: 59, l: 41 },
    camel: { h: 33, s: 43, l: 69 },
    khaki: { h: 54, s: 25, l: 65 },

    // Purples
    lavender: { h: 240, s: 67, l: 94 },
    mauve: { h: 300, s: 24, l: 71 },
  }

  return colorMap[colorName.toLowerCase()] || { h: 0, s: 0, l: 50 }
}

// Analyze color properties
export const analyzeColor = (colorName: string): ColorAnalysis => {
  const hsl = colorToHSL(colorName)

  const temperature = (() => {
    if (hsl.s < 10) return "neutral" // Low saturation = neutral
    if (hsl.h >= 0 && hsl.h <= 60) return "warm" // Red to yellow
    if (hsl.h >= 240 && hsl.h <= 360) return "warm" // Purple to red
    if (hsl.h >= 90 && hsl.h <= 240) return "cool" // Green to blue
    return "neutral"
  })()

  const intensity = (() => {
    if (hsl.l > 70) return "light"
    if (hsl.l < 30) return "dark"
    return "medium"
  })()

  const season = (() => {
    if (hsl.s > 60 && hsl.l > 60) return "spring" // Bright and light
    if (hsl.s < 40 && hsl.l > 50) return "summer" // Soft and light
    if (hsl.s > 40 && hsl.l < 60) return "autumn" // Rich and deep
    return "winter" // High contrast
  })()

  return { primary: hsl, temperature, intensity, season }
}

// Calculate color harmony score (0-100)
export const calculateColorHarmony = (color1: string, color2: string): number => {
  const hsl1 = colorToHSL(color1)
  const hsl2 = colorToHSL(color2)

  const hueDiff = Math.abs(hsl1.h - hsl2.h)
  const adjustedHueDiff = Math.min(hueDiff, 360 - hueDiff)

  // Complementary colors (opposite on color wheel)
  if (adjustedHueDiff >= 150 && adjustedHueDiff <= 210) return 95

  // Analogous colors (adjacent on color wheel)
  if (adjustedHueDiff <= 30) return 90

  // Triadic colors (120 degrees apart)
  if (adjustedHueDiff >= 110 && adjustedHueDiff <= 130) return 85

  // Neutral combinations
  if (hsl1.s < 20 || hsl2.s < 20) return 80

  // Split complementary
  if ((adjustedHueDiff >= 120 && adjustedHueDiff <= 150) || (adjustedHueDiff >= 210 && adjustedHueDiff <= 240))
    return 75

  // Monochromatic (same hue, different saturation/lightness)
  if (adjustedHueDiff <= 15) {
    const satDiff = Math.abs(hsl1.s - hsl2.s)
    const lightDiff = Math.abs(hsl1.l - hsl2.l)
    return Math.max(70 - satDiff / 2 - lightDiff / 2, 40)
  }

  // Poor combinations
  if (adjustedHueDiff >= 60 && adjustedHueDiff <= 120) return 30

  return 50 // Average compatibility
}

// Get recommended color combinations
export const getColorRecommendations = (baseColor: string): string[] => {
  const baseHSL = colorToHSL(baseColor)
  const recommendations: string[] = []

  // Always include neutrals
  recommendations.push("white", "black", "grey", "cream")

  // Add colors based on harmony rules
  const allColors = Object.keys(colorToHSL("white")) // Get all available colors

  return recommendations.filter((color) => calculateColorHarmony(baseColor, color) >= 70).slice(0, 8)
}

// Enhanced color combinations with more nuanced color relationships
export const getAdvancedColorHarmony = (color1: string, color2: string, color3?: string): number => {
  const hsl1 = colorToHSL(color1)
  const hsl2 = colorToHSL(color2)
  const hsl3 = color3 ? colorToHSL(color3) : null

  // Two-color harmony
  if (!hsl3) {
    return calculateEnhancedColorHarmony(hsl1, hsl2)
  }

  // Three-color harmony (triadic analysis)
  const harmony12 = calculateEnhancedColorHarmony(hsl1, hsl2)
  const harmony13 = calculateEnhancedColorHarmony(hsl1, hsl3)
  const harmony23 = calculateEnhancedColorHarmony(hsl2, hsl3)

  // Check for perfect triadic (120° apart)
  const angles = [hsl1.h, hsl2.h, hsl3.h].sort((a, b) => a - b)
  const diff1 = Math.abs(angles[1] - angles[0])
  const diff2 = Math.abs(angles[2] - angles[1])
  const diff3 = Math.abs(360 - angles[2] + angles[0])

  if (Math.abs(diff1 - 120) < 15 && Math.abs(diff2 - 120) < 15 && Math.abs(diff3 - 120) < 15) {
    return 98 // Perfect triadic
  }

  return (harmony12 + harmony13 + harmony23) / 3
}

const calculateEnhancedColorHarmony = (hsl1: ColorHSL, hsl2: ColorHSL): number => {
  const hueDiff = Math.abs(hsl1.h - hsl2.h)
  const adjustedHueDiff = Math.min(hueDiff, 360 - hueDiff)
  const satDiff = Math.abs(hsl1.s - hsl2.s)
  const lightDiff = Math.abs(hsl1.l - hsl2.l)

  // Perfect complementary (180° ± 15°)
  if (adjustedHueDiff >= 165 && adjustedHueDiff <= 195) {
    return 98 - satDiff * 0.1 - lightDiff * 0.05
  }

  // Perfect analogous (30° or less)
  if (adjustedHueDiff <= 30) {
    const baseScore = 95 - adjustedHueDiff * 0.5
    return baseScore - satDiff * 0.1 - lightDiff * 0.1
  }

  // Split complementary (150° ± 15° or 210° ± 15°)
  if ((adjustedHueDiff >= 135 && adjustedHueDiff <= 165) || (adjustedHueDiff >= 195 && adjustedHueDiff <= 225)) {
    return 88 - satDiff * 0.1 - lightDiff * 0.05
  }

  // Triadic (120° ± 15°)
  if (adjustedHueDiff >= 105 && adjustedHueDiff <= 135) {
    return 85 - satDiff * 0.1 - lightDiff * 0.05
  }

  // Neutral combinations (low saturation)
  if (hsl1.s < 25 || hsl2.s < 25) {
    const neutralScore = 85 - Math.abs(hsl1.l - hsl2.l) * 0.2
    return Math.max(neutralScore, 60)
  }

  // Monochromatic (same hue family, ±15°)
  if (adjustedHueDiff <= 15) {
    const monoScore = 80 - satDiff * 0.3 - lightDiff * 0.2
    return Math.max(monoScore, 50)
  }

  // Tetradic relationships (90° ± 15°)
  if (adjustedHueDiff >= 75 && adjustedHueDiff <= 105) {
    return 75 - satDiff * 0.15 - lightDiff * 0.1
  }

  // Avoid clashing combinations (45-75° range)
  if (adjustedHueDiff >= 45 && adjustedHueDiff <= 75) {
    return Math.max(25, 50 - satDiff * 0.2)
  }

  return 50 // Default moderate compatibility
}

export const getSeasonalColorPalette = (season: string): string[] => {
  const palettes = {
    spring: ["light yellow", "peach", "coral", "mint green", "light blue", "lavender", "cream", "white"],
    summer: ["powder blue", "dusty rose", "lavender", "mint green", "light yellow", "white", "grey", "navy blue"],
    autumn: ["rust", "mustard", "terracotta", "olive green", "burgundy", "brown", "camel", "cream"],
    winter: ["navy blue", "black", "white", "red", "forest green", "burgundy", "charcoal", "silver"],
    rainy: ["navy blue", "charcoal", "olive green", "burgundy", "black", "grey", "khaki", "brown"],
  }

  return palettes[season as keyof typeof palettes] || palettes.summer
}

export const getOutfitColorRecommendations = (
  baseColors: string[],
  season: string,
  occasion: string,
): { primary: string[]; accent: string[]; neutral: string[] } => {
  const seasonalPalette = getSeasonalColorPalette(season)
  const recommendations = { primary: [], accent: [], neutral: [] }

  // Always include versatile neutrals
  recommendations.neutral = ["white", "black", "grey", "cream", "beige"]

  // Get colors that harmonize with existing base colors
  const harmonizingColors = new Set<string>()

  baseColors.forEach((baseColor) => {
    seasonalPalette.forEach((seasonColor) => {
      const harmony = calculateColorHarmony(baseColor, seasonColor)
      if (harmony >= 75) {
        harmonizingColors.add(seasonColor)
      }
    })
  })

  recommendations.primary = Array.from(harmonizingColors).slice(0, 6)

  // Add accent colors based on occasion
  if (occasion === "formal-event" || occasion === "work") {
    recommendations.accent = ["navy blue", "burgundy", "charcoal", "forest green"]
  } else if (occasion === "party" || occasion === "date") {
    recommendations.accent = ["coral", "dusty rose", "teal", "lavender"]
  } else {
    recommendations.accent = ["mustard", "rust", "olive green", "powder blue"]
  }

  return recommendations
}
