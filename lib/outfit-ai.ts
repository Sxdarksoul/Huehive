import type { ClothingItem } from "./wardrobe-context"
import { analyzeColor, getAdvancedColorHarmony, getOutfitColorRecommendations } from "./color-theory"

export interface OutfitScore {
  total: number
  colorHarmony: number
  seasonalAppropriate: number
  styleCoherence: number
  occasionFit: number
  balanceScore: number
}

export interface OutfitRecommendation {
  items: ClothingItem[]
  score: OutfitScore
  reasoning: string[]
  confidence: number
}

export type StyleType = "casual" | "business-casual" | "formal" | "sporty" | "bohemian" | "minimalist"
export type OccasionType = "work" | "date" | "party" | "casual-outing" | "formal-event" | "workout"

// Style compatibility matrix
const styleCompatibility: Record<string, Record<string, number>> = {
  shirt: { bottomwear: 90, jeans: 85, trousers: 95, skirts: 80, shorts: 70 },
  top: { bottomwear: 85, jeans: 90, trousers: 85, skirts: 85, shorts: 80 },
  dress: { jacket: 85, cardigan: 80, blazer: 90 },
  jacket: { shirt: 95, top: 85, dress: 85, bottomwear: 90, jeans: 80, trousers: 95 },
  blazer: { shirt: 95, top: 70, bottomwear: 95, trousers: 95, skirts: 90 },
  sweater: { bottomwear: 85, jeans: 90, trousers: 85, skirts: 80 },
  hoodie: { jeans: 95, bottomwear: 70, shorts: 85 },
  sweatshirt: { jeans: 90, bottomwear: 75, shorts: 80 },
}

// Season-appropriate clothing
const seasonalClothing = {
  summer: {
    preferred: ["top", "shirt", "dress", "shorts", "sandals", "sneakers"],
    avoid: ["jacket", "hoodie", "sweatshirt", "boots", "coat"],
    weight: { light: 1.0, medium: 0.7, heavy: 0.3 },
  },
  winter: {
    preferred: ["jacket", "hoodie", "sweatshirt", "bottomwear", "jeans", "trousers", "boots", "coat"],
    avoid: ["shorts", "sandals", "tank-top"],
    weight: { light: 0.4, medium: 0.8, heavy: 1.0 },
  },
  spring: {
    preferred: ["shirt", "top", "jacket", "bottomwear", "jeans", "trousers", "sneakers"],
    avoid: ["heavy-coat", "thick-sweater"],
    weight: { light: 0.8, medium: 1.0, heavy: 0.6 },
  },
  rainy: {
    preferred: ["jacket", "bottomwear", "jeans", "trousers", "boots", "hoodie"],
    avoid: ["sandals", "shorts", "light-fabric"],
    weight: { light: 0.5, medium: 0.9, heavy: 1.0 },
  },
  "all-season": {
    preferred: ["shirt", "top", "jeans", "trousers", "bottomwear", "shoes", "sneakers"],
    avoid: [],
    weight: { light: 0.8, medium: 0.9, heavy: 0.7 },
  },
}

// Smart occasion-style mapping for better recommendations
const occasionStyleMapping = {
  "casual-outing": {
    casual: {
      preferred: ["top", "shirt", "jeans", "bottomwear", "shorts", "sneakers", "shoes"],
      avoid: ["dress", "blazer", "heels", "formal-shirt"],
      dressWeight: 0.1, // Very low preference for dresses in casual outings
    },
    formal: {
      preferred: ["blazer", "dress-shirt", "trousers", "heels", "dress"],
      avoid: ["jeans", "sneakers", "hoodie"],
      dressWeight: 0.6,
    },
  },
  work: {
    casual: {
      preferred: ["shirt", "blazer", "trousers", "jeans", "shoes"],
      avoid: ["hoodie", "shorts", "sandals"],
      dressWeight: 0.3,
    },
    "business-casual": {
      preferred: ["blazer", "dress-shirt", "trousers", "dress", "heels"],
      avoid: ["jeans", "sneakers", "shorts"],
      dressWeight: 0.5,
    },
  },
  date: {
    casual: {
      preferred: ["top", "jeans", "dress", "heels", "shoes"],
      avoid: ["hoodie", "shorts"],
      dressWeight: 0.4,
    },
    formal: {
      preferred: ["dress", "blazer", "heels", "trousers"],
      avoid: ["jeans", "sneakers"],
      dressWeight: 0.7,
    },
  },
  party: {
    casual: {
      preferred: ["top", "jeans", "dress", "heels", "shoes"],
      avoid: ["blazer", "formal-shirt"],
      dressWeight: 0.5,
    },
    formal: {
      preferred: ["dress", "heels", "blazer"],
      avoid: ["jeans", "sneakers"],
      dressWeight: 0.8,
    },
  },
  "formal-event": {
    formal: {
      preferred: ["dress", "blazer", "heels", "trousers", "dress-shirt"],
      avoid: ["jeans", "sneakers", "hoodie", "shorts"],
      dressWeight: 0.9,
    },
  },
  workout: {
    sporty: {
      preferred: ["top", "shorts", "sneakers", "hoodie"],
      avoid: ["dress", "heels", "blazer"],
      dressWeight: 0.0,
    },
  },
}

export class OutfitAI {
  private items: ClothingItem[]
  private preferences: {
    season: string
    occasion: OccasionType
    style: StyleType
    colorPreference?: string
  }

  constructor(items: ClothingItem[], preferences: any) {
    this.items = items
    this.preferences = preferences
  }

  // Generate multiple outfit recommendations
  generateRecommendations(count = 3): OutfitRecommendation[] {
    const recommendations: OutfitRecommendation[] = []

    for (let i = 0; i < count * 3; i++) {
      // Generate more to filter best
      const outfit = this.generateSingleOutfit()
      if (outfit && outfit.score.total > 60) {
        // Only keep good outfits
        recommendations.push(outfit)
      }
    }

    // Sort by score and return top recommendations
    return recommendations.sort((a, b) => b.score.total - a.score.total).slice(0, count)
  }

  generateUniqueRecommendations(count = 3): OutfitRecommendation[] {
    const recommendations: OutfitRecommendation[] = []
    const usedCombinations = new Set<string>()
    const maxAttempts = count * 10 // Prevent infinite loops

    let attempts = 0
    while (recommendations.length < count && attempts < maxAttempts) {
      const outfit = this.generateSingleOutfit()

      if (outfit && outfit.score.total > 60) {
        // Create a unique identifier for this outfit combination
        const outfitSignature = outfit.items
          .map((item) => `${item.category}-${item.color}-${item.id}`)
          .sort()
          .join("|")

        // Only add if this combination hasn't been used before
        if (!usedCombinations.has(outfitSignature)) {
          usedCombinations.add(outfitSignature)
          recommendations.push(outfit)
        }
      }
      attempts++
    }

    // Sort by score and return unique recommendations
    return recommendations.sort((a, b) => b.score.total - a.score.total)
  }

  generateVariedRecommendations(count = 3, generationSeed = 0): OutfitRecommendation[] {
    const recommendations: OutfitRecommendation[] = []
    const usedCombinations = new Set<string>()
    const maxAttempts = count * 20

    let attempts = 0
    while (recommendations.length < count && attempts < maxAttempts) {
      const varietyBoost = generationSeed * 0.4 + attempts * 0.15
      const outfit = this.generateSingleOutfitWithVariety(varietyBoost)

      if (outfit && outfit.score.total > 45) {
        // Create a unique identifier for this outfit combination
        const outfitSignature = outfit.items
          .map((item) => `${item.category}-${item.color}-${item.id}`)
          .sort()
          .join("|")

        // Only add if this combination hasn't been used before
        if (!usedCombinations.has(outfitSignature)) {
          usedCombinations.add(outfitSignature)
          recommendations.push(outfit)
        }
      }
      attempts++
    }

    // Sort by score but keep variety
    return recommendations.sort((a, b) => b.score.total - a.score.total)
  }

  private generateSingleOutfit(): OutfitRecommendation | null {
    const { season, occasion, style } = this.preferences

    const contextPrefs = this.getOccasionStylePreferences()

    // Filter items by season and availability
    const availableItems = this.items.filter(
      (item) => !item.season || item.season === season || item.season === "all-season",
    )

    const smartFilteredItems = this.filterItemsByContext(availableItems, contextPrefs)

    const dresses = smartFilteredItems.filter((item) => item.category === "dress")
    const tops = smartFilteredItems.filter((item) =>
      ["shirt", "top", "jacket", "sweatshirt", "hoodie", "blazer"].includes(item.category),
    )
    const bottoms = smartFilteredItems.filter((item) =>
      ["bottomwear", "jeans", "skirts", "shorts", "trousers", "pants"].includes(item.category),
    )
    const footwear = smartFilteredItems.filter((item) =>
      ["shoes", "heels", "boots", "sneakers", "sandals"].includes(item.category),
    )
    const accessories = smartFilteredItems.filter((item) =>
      ["bag", "earrings", "necklace", "bracelet", "watch", "belt"].includes(item.category),
    )

    console.log("[huehive] DEBUG - Filtered items:", {
      dresses: dresses.length,
      tops: tops.length,
      bottoms: bottoms.length,
      footwear: footwear.length,
      bottomCategories: bottoms.map((b) => b.category),
    })

    if (footwear.length === 0) {
      return null
    }

    const canMakeDressOutfit = dresses.length > 0
    const canMakeTopBottomOutfit = tops.length > 0 && bottoms.length > 0

    if (!canMakeDressOutfit && !canMakeTopBottomOutfit) {
      return null
    }

    let outfit: ClothingItem[] = []

    const dressWeight = contextPrefs.dressWeight || 0.4

    const adjustedDressWeight =
      occasion === "casual-outing" && style === "casual" ? Math.min(dressWeight * 0.2, 0.15) : dressWeight

    const useDress = canMakeDressOutfit && (Math.random() < adjustedDressWeight || !canMakeTopBottomOutfit)

    console.log("[huehive] DEBUG - Outfit decision:", {
      canMakeDressOutfit,
      canMakeTopBottomOutfit,
      dressWeight,
      adjustedDressWeight,
      useDress,
      occasion,
      style,
    })

    if (useDress) {
      const selectedDress = this.selectBestItem(dresses, "dress")
      const selectedFootwear = this.selectBestItem(footwear, "footwear", [selectedDress])
      outfit = [selectedDress, selectedFootwear]
    } else {
      const selectedTop = this.selectBestItem(tops, "top")

      let compatibleBottoms = bottoms.filter(
        (bottom) => this.getStyleCompatibility(selectedTop.category, bottom.category) > 50,
      )

      if (compatibleBottoms.length === 0) {
        compatibleBottoms = bottoms.filter(
          (bottom) => this.getStyleCompatibility(selectedTop.category, bottom.category) > 30,
        )
      }

      if (compatibleBottoms.length === 0) {
        compatibleBottoms = bottoms
      }

      const selectedBottom = this.selectBestItem(compatibleBottoms, "bottom", [selectedTop])
      const selectedFootwear = this.selectBestItem(footwear, "footwear", [selectedTop, selectedBottom])

      outfit = [selectedTop, selectedBottom, selectedFootwear]
    }

    if (accessories.length > 0 && Math.random() < 0.7) {
      const selectedAccessories = this.selectAccessories(accessories, outfit)
      outfit.push(...selectedAccessories)
    }

    if (!this.isCompleteOutfit(outfit)) {
      return null
    }

    const score = this.scoreOutfit(outfit)
    const reasoning = this.generateReasoning(outfit, score)
    const confidence = this.calculateConfidence(score)

    return {
      items: outfit,
      score,
      reasoning,
      confidence,
    }
  }

  private generateSingleOutfitWithVariety(varietyBoost = 0): OutfitRecommendation | null {
    const { season, occasion, style } = this.preferences

    const contextPrefs = this.getOccasionStylePreferences()

    // Filter items by season and availability
    const availableItems = this.items.filter(
      (item) => !item.season || item.season === season || item.season === "all-season",
    )

    const smartFilteredItems = this.filterItemsByContext(availableItems, contextPrefs, varietyBoost)

    const dresses = smartFilteredItems.filter((item) => item.category === "dress")
    const tops = smartFilteredItems.filter((item) =>
      ["shirt", "top", "jacket", "sweatshirt", "hoodie", "blazer"].includes(item.category),
    )
    const bottoms = smartFilteredItems.filter((item) =>
      ["bottomwear", "jeans", "skirts", "shorts", "trousers", "pants"].includes(item.category),
    )
    const footwear = smartFilteredItems.filter((item) =>
      ["shoes", "heels", "boots", "sneakers", "sandals"].includes(item.category),
    )
    const accessories = smartFilteredItems.filter((item) =>
      ["bag", "earrings", "necklace", "bracelet", "watch", "belt"].includes(item.category),
    )

    if (footwear.length === 0) {
      return null
    }

    const canMakeDressOutfit = dresses.length > 0
    const canMakeTopBottomOutfit = tops.length > 0 && bottoms.length > 0

    if (!canMakeDressOutfit && !canMakeTopBottomOutfit) {
      return null
    }

    let outfit: ClothingItem[] = []

    const baseDressWeight = contextPrefs.dressWeight || 0.4
    const casualAdjustment = occasion === "casual-outing" && style === "casual" ? 0.1 : 1.0
    const adjustedDressWeight = Math.max(0.05, baseDressWeight * casualAdjustment - varietyBoost * 0.3)
    const useDress = canMakeDressOutfit && (Math.random() < adjustedDressWeight || !canMakeTopBottomOutfit)

    if (useDress) {
      const selectedDress = this.selectItemWithVariety(dresses, "dress", [], varietyBoost)
      const selectedFootwear = this.selectItemWithVariety(footwear, "footwear", [selectedDress], varietyBoost)
      outfit = [selectedDress, selectedFootwear]
    } else {
      const selectedTop = this.selectItemWithVariety(tops, "top", [], varietyBoost)

      let compatibleBottoms = bottoms.filter(
        (bottom) => this.getStyleCompatibility(selectedTop.category, bottom.category) > 40,
      )

      if (compatibleBottoms.length === 0) {
        compatibleBottoms = bottoms.filter(
          (bottom) => this.getStyleCompatibility(selectedTop.category, bottom.category) > 20,
        )
      }

      if (compatibleBottoms.length === 0) {
        compatibleBottoms = bottoms
      }

      const selectedBottom = this.selectItemWithVariety(compatibleBottoms, "bottom", [selectedTop], varietyBoost)
      const selectedFootwear = this.selectItemWithVariety(
        footwear,
        "footwear",
        [selectedTop, selectedBottom],
        varietyBoost,
      )

      outfit = [selectedTop, selectedBottom, selectedFootwear]
    }

    if (accessories.length > 0 && Math.random() < 0.6) {
      const selectedAccessories = this.selectAccessoriesWithVariety(accessories, outfit, varietyBoost)
      outfit.push(...selectedAccessories)
    }

    if (!this.isCompleteOutfit(outfit)) {
      return null
    }

    const score = this.scoreOutfit(outfit)
    const reasoning = this.generateReasoning(outfit, score)
    const confidence = this.calculateConfidence(score)

    return {
      items: outfit,
      score,
      reasoning,
      confidence,
    }
  }

  private getOccasionStylePreferences() {
    const { occasion, style } = this.preferences
    const mapping = occasionStyleMapping[occasion as keyof typeof occasionStyleMapping]

    if (!mapping) {
      return {
        preferred: [],
        avoid: [],
        dressWeight: 0.4,
      }
    }

    return (
      mapping[style as keyof typeof mapping] ||
      mapping[Object.keys(mapping)[0] as keyof typeof mapping] || {
        preferred: [],
        avoid: [],
        dressWeight: 0.4,
      }
    )
  }

  private filterItemsByContext(items: ClothingItem[], contextPrefs: any, varietyBoost = 0): ClothingItem[] {
    if (!contextPrefs.preferred.length && !contextPrefs.avoid.length) {
      return items
    }

    // Score items based on context preferences
    const scoredItems = items.map((item) => {
      let score = 1.0

      if (contextPrefs.preferred.includes(item.category)) {
        score += 0.8
      }

      if (contextPrefs.avoid.includes(item.category)) {
        score -= 0.6
      }

      // Add some randomness for variety
      if (varietyBoost > 0) {
        score += (Math.random() - 0.5) * varietyBoost * 0.4
      }

      return { item, score }
    })

    // Filter out items with very low scores (unless we need variety)
    const threshold = varietyBoost > 0.3 ? 0.2 : 0.4
    return scoredItems
      .filter(({ score }) => score >= threshold)
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item)
  }

  private selectBestItem(items: ClothingItem[], type: string, existingOutfit: ClothingItem[] = []): ClothingItem {
    let bestItem = items[0]
    let bestScore = 0

    for (const item of items) {
      let score = 0

      // Season appropriateness (25%)
      score += this.getSeasonScore(item) * 25

      // Enhanced color preference matching (20%)
      if (this.preferences.colorPreference && this.preferences.colorPreference !== "No Preference") {
        const itemColors = item.colors || [item.color]
        let colorScore = 0
        itemColors.forEach((color) => {
          colorScore += getAdvancedColorHarmony(color, this.preferences.colorPreference!)
        })
        score += (colorScore / itemColors.length) * 0.2
      }

      // Advanced color harmony with existing items (35%)
      if (existingOutfit.length > 0) {
        const existingColors = existingOutfit.flatMap((existing) => existing.colors || [existing.color])
        const itemColors = item.colors || [item.color]
        let harmonySum = 0

        itemColors.forEach((itemColor) => {
          existingColors.forEach((existingColor) => {
            harmonySum += getAdvancedColorHarmony(itemColor, existingColor)
          })
        })

        // Three-color harmony bonus if we have 2+ existing items
        if (existingColors.length >= 2 && itemColors.length > 0) {
          itemColors.forEach((itemColor) => {
            harmonySum += getAdvancedColorHarmony(itemColor, existingColors[0], existingColors[1])
          })
        }

        const totalComparisons =
          itemColors.length * existingColors.length + (existingColors.length >= 2 ? itemColors.length : 0)
        score += (harmonySum / Math.max(1, totalComparisons)) * 0.35
      }

      // Style coherence (15%)
      score += this.getStyleScore(item) * 15

      // Seasonal color palette bonus (5%)
      const itemColors = item.colors || [item.color]
      const seasonalRecommendations = getOutfitColorRecommendations(
        itemColors,
        this.preferences.season,
        this.preferences.occasion,
      )
      const allSeasonalColors = [
        ...seasonalRecommendations.primary,
        ...seasonalRecommendations.accent,
        ...seasonalRecommendations.neutral,
      ]

      let seasonalBonus = 0
      itemColors.forEach((color) => {
        if (allSeasonalColors.includes(color)) {
          seasonalBonus += 5
        }
      })
      score += Math.min(seasonalBonus, 5) // Cap at 5 points

      if (score > bestScore) {
        bestScore = score
        bestItem = item
      }
    }

    return bestItem
  }

  private selectItemWithVariety(
    items: ClothingItem[],
    type: string,
    existingOutfit: ClothingItem[] = [],
    varietyBoost = 0,
  ): ClothingItem {
    // Calculate scores for all items
    const itemScores = items.map((item) => {
      let score = 0

      // Season appropriateness (25%)
      score += this.getSeasonScore(item) * 25

      // Enhanced color preference matching (20%)
      if (this.preferences.colorPreference && this.preferences.colorPreference !== "No Preference") {
        const itemColors = item.colors || [item.color]
        let colorScore = 0
        itemColors.forEach((color) => {
          colorScore += getAdvancedColorHarmony(color, this.preferences.colorPreference!)
        })
        score += (colorScore / itemColors.length) * 0.2
      }

      // Advanced color harmony with existing items (35%)
      if (existingOutfit.length > 0) {
        const existingColors = existingOutfit.flatMap((existing) => existing.colors || [existing.color])
        const itemColors = item.colors || [item.color]
        let harmonySum = 0

        itemColors.forEach((itemColor) => {
          existingColors.forEach((existingColor) => {
            harmonySum += getAdvancedColorHarmony(itemColor, existingColor)
          })
        })

        // Three-color harmony bonus if we have 2+ existing items
        if (existingColors.length >= 2 && itemColors.length > 0) {
          itemColors.forEach((itemColor) => {
            harmonySum += getAdvancedColorHarmony(itemColor, existingColors[0], existingColors[1])
          })
        }

        const totalComparisons =
          itemColors.length * existingColors.length + (existingColors.length >= 2 ? itemColors.length : 0)
        score += (harmonySum / Math.max(1, totalComparisons)) * 0.35
      }

      // Style coherence (15%)
      score += this.getStyleScore(item) * 15

      // Seasonal color palette bonus (5%)
      const itemColors = item.colors || [item.color]
      const seasonalRecommendations = getOutfitColorRecommendations(
        itemColors,
        this.preferences.season,
        this.preferences.occasion,
      )
      const allSeasonalColors = [
        ...seasonalRecommendations.primary,
        ...seasonalRecommendations.accent,
        ...seasonalRecommendations.neutral,
      ]

      let seasonalBonus = 0
      itemColors.forEach((color) => {
        if (allSeasonalColors.includes(color)) {
          seasonalBonus += 5
        }
      })
      score += Math.min(seasonalBonus, 5) // Cap at 5 points

      return { item, score }
    })

    // Sort by score
    itemScores.sort((a, b) => b.score - a.score)

    const varietyThreshold = Math.min(0.6, varietyBoost)
    if (Math.random() < varietyThreshold && itemScores.length > 1) {
      // Pick from top 4 items for more variety
      const topItems = itemScores.slice(0, Math.min(4, itemScores.length))
      const randomIndex = Math.floor(Math.random() * topItems.length)
      return topItems[randomIndex].item
    }

    return itemScores[0].item
  }

  private selectAccessories(accessories: ClothingItem[], outfit: ClothingItem[]): ClothingItem[] {
    const selected: ClothingItem[] = []
    const maxAccessories = 2

    // Prioritize bags, then jewelry
    const bags = accessories.filter((item) => item.category === "bag")
    const jewelry = accessories.filter((item) => ["earrings", "necklace", "bracelet", "watch"].includes(item.category))

    if (bags.length > 0 && selected.length < maxAccessories) {
      selected.push(this.selectBestItem(bags, "accessory", outfit))
    }

    if (jewelry.length > 0 && selected.length < maxAccessories) {
      const bestJewelry = this.selectBestItem(jewelry, "accessory", [...outfit, ...selected])
      selected.push(bestJewelry)
    }

    return selected
  }

  private selectAccessoriesWithVariety(
    accessories: ClothingItem[],
    outfit: ClothingItem[],
    varietyBoost = 0,
  ): ClothingItem[] {
    const selected: ClothingItem[] = []
    const maxAccessories = 2

    // Prioritize bags, then jewelry
    const bags = accessories.filter((item) => item.category === "bag")
    const jewelry = accessories.filter((item) => ["earrings", "necklace", "bracelet", "watch"].includes(item.category))

    if (bags.length > 0 && selected.length < maxAccessories) {
      selected.push(this.selectItemWithVariety(bags, "accessory", outfit, varietyBoost))
    }

    if (jewelry.length > 0 && selected.length < maxAccessories) {
      const bestJewelry = this.selectItemWithVariety(jewelry, "accessory", [...outfit, ...selected], varietyBoost)
      selected.push(bestJewelry)
    }

    return selected
  }

  private scoreOutfit(outfit: ClothingItem[]): OutfitScore {
    const colorHarmony = this.calculateColorHarmonyScore(outfit)
    const seasonalAppropriate = this.calculateSeasonalScore(outfit)
    const styleCoherence = this.calculateStyleCoherenceScore(outfit)
    const occasionFit = this.calculateOccasionScore(outfit)
    const balanceScore = this.calculateBalanceScore(outfit)

    const total =
      colorHarmony * 0.25 + seasonalAppropriate * 0.2 + styleCoherence * 0.25 + occasionFit * 0.15 + balanceScore * 0.15

    return {
      total: Math.round(total),
      colorHarmony: Math.round(colorHarmony),
      seasonalAppropriate: Math.round(seasonalAppropriate),
      styleCoherence: Math.round(styleCoherence),
      occasionFit: Math.round(occasionFit),
      balanceScore: Math.round(balanceScore),
    }
  }

  private calculateColorHarmonyScore(outfit: ClothingItem[]): number {
    if (outfit.length < 2) return 100

    const allColors = outfit.flatMap((item) => item.colors || [item.color])
    let totalHarmony = 0
    let comparisons = 0

    // Two-color combinations
    for (let i = 0; i < allColors.length; i++) {
      for (let j = i + 1; j < allColors.length; j++) {
        totalHarmony += getAdvancedColorHarmony(allColors[i], allColors[j])
        comparisons++
      }
    }

    // Three-color combinations (if applicable)
    if (allColors.length >= 3) {
      for (let i = 0; i < allColors.length - 2; i++) {
        for (let j = i + 1; j < allColors.length - 1; j++) {
          for (let k = j + 1; k < allColors.length; k++) {
            totalHarmony += getAdvancedColorHarmony(allColors[i], allColors[j], allColors[k])
            comparisons++
          }
        }
      }
    }

    // Bonus for seasonal color appropriateness
    const seasonalBonus = this.calculateSeasonalColorBonus(allColors)
    const baseScore = comparisons > 0 ? totalHarmony / comparisons : 100

    return Math.min(100, baseScore + seasonalBonus)
  }

  private calculateSeasonalColorBonus(colors: string[]): number {
    const recommendations = getOutfitColorRecommendations(colors, this.preferences.season, this.preferences.occasion)
    const allRecommended = [...recommendations.primary, ...recommendations.accent, ...recommendations.neutral]

    let bonus = 0
    colors.forEach((color) => {
      if (allRecommended.includes(color)) {
        bonus += 5
      }
    })

    return Math.min(bonus, 15) // Cap bonus at 15 points
  }

  private calculateSeasonalScore(outfit: ClothingItem[]): number {
    const seasonData = seasonalClothing[this.preferences.season as keyof typeof seasonalClothing]
    if (!seasonData) return 70

    let score = 0
    for (const item of outfit) {
      if (seasonData.preferred.includes(item.category)) {
        score += 100
      } else if (seasonData.avoid.includes(item.category)) {
        score += 30
      } else {
        score += 70
      }
    }

    return score / outfit.length
  }

  private calculateStyleCoherenceScore(outfit: ClothingItem[]): number {
    let totalCompatibility = 0
    let comparisons = 0

    for (let i = 0; i < outfit.length; i++) {
      for (let j = i + 1; j < outfit.length; j++) {
        const compatibility = this.getStyleCompatibility(outfit[i].category, outfit[j].category)
        totalCompatibility += compatibility
        comparisons++
      }
    }

    return comparisons > 0 ? totalCompatibility / comparisons : 80
  }

  private calculateOccasionScore(outfit: ClothingItem[]): number {
    const { occasion, style } = this.preferences
    const contextPrefs = this.getOccasionStylePreferences()

    let score = 70 // Base score

    outfit.forEach((item) => {
      if (contextPrefs.preferred.includes(item.category)) {
        score += 15
      } else if (contextPrefs.avoid.includes(item.category)) {
        score -= 20
      }
    })

    if (occasion === "casual-outing" && style === "casual") {
      const casualItems = outfit.filter((item) =>
        ["top", "shirt", "jeans", "bottomwear", "shorts", "sneakers", "shoes"].includes(item.category),
      ).length

      const formalItems = outfit.filter((item) =>
        ["dress", "blazer", "heels", "formal-shirt"].includes(item.category),
      ).length

      // Heavily favor casual items for casual outings
      if (casualItems > formalItems) {
        score += 20
      } else {
        score -= 15
      }
    }

    return Math.max(0, Math.min(100, score))
  }

  private calculateBalanceScore(outfit: ClothingItem[]): number {
    const allColors = outfit.flatMap((item) => item.colors || [item.color])
    const analyzedColors = allColors.map((color) => analyzeColor(color))

    const warmColors = analyzedColors.filter((c) => c.temperature === "warm").length
    const coolColors = analyzedColors.filter((c) => c.temperature === "cool").length
    const neutralColors = analyzedColors.filter((c) => c.temperature === "neutral").length

    // Prefer balanced or neutral-dominant outfits
    if (neutralColors >= allColors.length / 2) return 90
    if (Math.abs(warmColors - coolColors) <= 1) return 85
    return 70
  }

  private getSeasonScore(item: ClothingItem): number {
    const seasonData = seasonalClothing[this.preferences.season as keyof typeof seasonalClothing]
    if (!seasonData) return 0.7

    if (seasonData.preferred.includes(item.category)) return 1.0
    if (seasonData.avoid.includes(item.category)) return 0.3
    return 0.7
  }

  private getStyleScore(item: ClothingItem): number {
    // Simplified style scoring - can be expanded based on style preferences
    return 0.8
  }

  private getStyleCompatibility(category1: string, category2: string): number {
    return styleCompatibility[category1]?.[category2] || styleCompatibility[category2]?.[category1] || 70
  }

  private generateReasoning(outfit: ClothingItem[], score: OutfitScore): string[] {
    const reasons: string[] = []
    const { occasion, style } = this.preferences

    const categories = outfit.map((item) => item.category)
    const hasDress = categories.includes("dress")
    const hasTop = categories.some((cat) => ["shirt", "top", "jacket", "sweatshirt", "hoodie", "blazer"].includes(cat))
    const hasBottom = categories.some((cat) => ["bottomwear", "jeans", "skirts", "shorts", "trousers"].includes(cat))

    if (hasDress) {
      if (occasion === "casual-outing" && style === "casual") {
        reasons.push("Casual dress perfect for relaxed outings")
      } else {
        reasons.push("Complete dress outfit with coordinated footwear")
      }
    } else if (hasTop && hasBottom) {
      if (occasion === "casual-outing" && style === "casual") {
        const hasJeans = categories.includes("jeans")
        const hasCasualTop = categories.some((cat) => ["top", "shirt"].includes(cat))
        if (hasJeans && hasCasualTop) {
          reasons.push("Perfect casual combination for comfortable outings")
        } else {
          reasons.push("Well-balanced casual outfit")
        }
      } else {
        reasons.push("Well-balanced top and bottom combination")
      }
    }

    if (score.colorHarmony > 80) {
      reasons.push("Excellent color harmony creates a cohesive look")
    }

    if (score.seasonalAppropriate > 80) {
      reasons.push(
        `Perfect for ${this.preferences.season === "all-season" ? "year-round wear" : this.preferences.season + " weather"}`,
      )
    }

    if (score.occasionFit > 80) {
      if (occasion === "casual-outing") {
        reasons.push("Ideal for relaxed, comfortable outings")
      } else if (occasion === "work") {
        reasons.push("Professional and appropriate for work settings")
      } else if (occasion === "date") {
        reasons.push("Stylish and perfect for a special occasion")
      }
    }

    const multiColorItems = outfit.filter((item) => item.colors && item.colors.length > 1)
    if (multiColorItems.length > 0) {
      reasons.push("Multi-color pieces add visual interest and versatility")
    }

    return reasons
  }

  private calculateConfidence(score: OutfitScore): number {
    return Math.min(100, Math.max(0, score.total))
  }

  private isCompleteOutfit(outfit: ClothingItem[]): boolean {
    const categories = outfit.map((item) => item.category)

    // Must have footwear
    const hasFootwear = categories.some((cat) => ["shoes", "heels", "boots", "sneakers", "sandals"].includes(cat))

    if (!hasFootwear) return false

    // Check if it's a dress outfit or top+bottom outfit
    const hasDress = categories.includes("dress")
    const hasTop = categories.some((cat) => ["shirt", "top", "jacket", "sweatshirt", "hoodie", "blazer"].includes(cat))
    const hasBottom = categories.some((cat) => ["bottomwear", "jeans", "skirts", "shorts", "trousers"].includes(cat))

    // Valid combinations:
    // 1. Dress + Footwear (+ optional accessories)
    // 2. Top + Bottom + Footwear (+ optional accessories)

    if (hasDress && hasFootwear) return true
    if (hasTop && hasBottom && hasFootwear) return true

    return false
  }
}
