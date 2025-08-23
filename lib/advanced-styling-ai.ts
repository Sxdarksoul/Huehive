export interface StyleProfile {
  bodyType: "pear" | "apple" | "hourglass" | "rectangle" | "inverted-triangle"
  colorSeason: "spring" | "summer" | "autumn" | "winter"
  stylePreference: "minimalist" | "bohemian" | "classic" | "edgy" | "romantic" | "sporty"
  lifestyle: "professional" | "casual" | "student" | "creative" | "active"
}

export interface OutfitSuggestion {
  items: Array<{
    category: string
    color: string
    description: string
    inWardrobe: boolean
    alternatives?: string[]
    purchaseLinks?: string[]
  }>
  confidence: number
  reasoning: string
  occasion: string
  styleNotes: string[]
  colorHarmony: string
  missingItems: Array<{
    category: string
    color: string
    description: string
    priority: "high" | "medium" | "low"
    alternatives: string[]
  }>
}

export class AdvancedStylingAI {
  private colorPalettes = {
    spring: ["coral", "peach", "yellow", "mint green", "sky blue", "lavender"],
    summer: ["soft pink", "powder blue", "lavender", "mint", "rose", "periwinkle"],
    autumn: ["rust", "golden yellow", "olive green", "burgundy", "burnt orange", "chocolate"],
    winter: ["black", "white", "royal blue", "emerald", "magenta", "silver"],
  }

  private styleRules = {
    minimalist: {
      colors: ["black", "white", "grey", "navy", "beige"],
      patterns: ["solid", "subtle stripes"],
      silhouettes: ["clean lines", "structured", "tailored"],
    },
    bohemian: {
      colors: ["earth tones", "jewel tones", "warm colors"],
      patterns: ["floral", "paisley", "ethnic prints"],
      silhouettes: ["flowy", "layered", "relaxed"],
    },
    classic: {
      colors: ["navy", "black", "white", "camel", "burgundy"],
      patterns: ["stripes", "plaid", "solid"],
      silhouettes: ["tailored", "structured", "timeless"],
    },
    edgy: {
      colors: ["black", "dark colors", "metallic accents"],
      patterns: ["geometric", "animal print", "bold graphics"],
      silhouettes: ["asymmetrical", "fitted", "structured"],
    },
    romantic: {
      colors: ["pastels", "soft pinks", "cream", "blush"],
      patterns: ["floral", "lace", "delicate prints"],
      silhouettes: ["flowing", "feminine", "soft"],
    },
    sporty: {
      colors: ["bright colors", "neutrals", "bold accents"],
      patterns: ["stripes", "color blocking", "athletic prints"],
      silhouettes: ["fitted", "comfortable", "functional"],
    },
  }

  private occasionRequirements = {
    "work/professional": {
      formality: "high",
      required: ["top", "bottom", "shoes"],
      optional: ["jacket", "accessories"],
      avoid: ["too casual", "revealing", "overly trendy"],
    },
    "casual/everyday": {
      formality: "low",
      required: ["top", "bottom", "shoes"],
      optional: ["jacket", "accessories"],
      avoid: ["too formal", "uncomfortable"],
    },
    "date night": {
      formality: "medium-high",
      required: ["top", "bottom", "shoes"],
      optional: ["dress", "accessories", "jacket"],
      avoid: ["too casual", "uncomfortable"],
    },
    "party/event": {
      formality: "high",
      required: ["statement piece", "shoes", "accessories"],
      optional: ["jacket", "bag"],
      avoid: ["too casual", "boring"],
    },
    "workout/gym": {
      formality: "low",
      required: ["activewear top", "activewear bottom", "sneakers"],
      optional: ["jacket", "accessories"],
      avoid: ["restrictive", "non-breathable"],
    },
  }

  generateAdvancedRecommendation(
    wardrobeItems: any[],
    preferences: {
      occasion: string
      season: string
      style: string
      colorPreference?: string
    },
    userProfile?: StyleProfile,
  ): OutfitSuggestion {
    console.log("[huehive] Advanced AI generating recommendation for:", preferences)

    // Analyze wardrobe gaps
    const wardrobeAnalysis = this.analyzeWardrobe(wardrobeItems)
    console.log("[huehive] Wardrobe analysis:", wardrobeAnalysis)

    // Generate outfit based on available items
    const baseOutfit = this.createBaseOutfit(wardrobeItems, preferences)
    console.log("[huehive] Base outfit created:", baseOutfit)

    // Identify missing pieces for better styling
    const missingItems = this.identifyMissingItems(wardrobeAnalysis, preferences)
    console.log("[huehive] Missing items identified:", missingItems)

    // Generate style recommendations
    const styleNotes = this.generateStyleNotes(preferences, userProfile)

    // Calculate color harmony
    const colorHarmony = this.analyzeColorHarmony(baseOutfit.map((item) => item.color))

    return {
      items: baseOutfit.map((item) => ({
        category: item.category,
        color: item.color,
        description: this.generateItemDescription(item),
        inWardrobe: true,
        alternatives: this.suggestAlternatives(item),
      })),
      confidence: this.calculateConfidence(baseOutfit, missingItems),
      reasoning: this.generateReasoning(baseOutfit, preferences, missingItems),
      occasion: preferences.occasion,
      styleNotes,
      colorHarmony,
      missingItems,
    }
  }

  private analyzeWardrobe(items: any[]) {
    const categories = {}
    const colors = {}
    const seasons = {}

    items.forEach((item) => {
      categories[item.category] = (categories[item.category] || 0) + 1
      colors[item.color] = (colors[item.color] || 0) + 1
      if (item.season) {
        seasons[item.season] = (seasons[item.season] || 0) + 1
      }
    })

    return { categories, colors, seasons, totalItems: items.length }
  }

  private createBaseOutfit(items: any[], preferences: any) {
    const occasion = this.occasionRequirements[preferences.occasion] || this.occasionRequirements["casual/everyday"]
    const outfit = []

    // Try to fulfill required items
    for (const requiredCategory of occasion.required) {
      const categoryItems = this.findItemsByCategory(items, requiredCategory, preferences)
      if (categoryItems.length > 0) {
        outfit.push(this.selectBestItem(categoryItems, preferences))
      }
    }

    // Add optional items if available
    for (const optionalCategory of occasion.optional) {
      const categoryItems = this.findItemsByCategory(items, optionalCategory, preferences)
      if (categoryItems.length > 0 && outfit.length < 4) {
        outfit.push(this.selectBestItem(categoryItems, preferences))
      }
    }

    return outfit
  }

  private findItemsByCategory(items: any[], category: string, preferences: any) {
    const categoryMap = {
      top: ["shirt", "top", "blouse"],
      bottom: ["pants", "jeans", "skirt"],
      shoes: ["shoes", "boots", "heels", "sneakers"],
      jacket: ["jackets", "blazer", "cardigan"],
      dress: ["dress"],
      accessories: ["bag", "earrings", "necklace", "bracelet", "watch"],
    }

    const validCategories = categoryMap[category] || [category]
    return items.filter(
      (item) =>
        validCategories.includes(item.category) &&
        (!preferences.season || !item.season || item.season === preferences.season),
    )
  }

  private selectBestItem(items: any[], preferences: any) {
    // Score items based on color preference, season, and style compatibility
    return items.reduce((best, current) => {
      const currentScore = this.scoreItem(current, preferences)
      const bestScore = this.scoreItem(best, preferences)
      return currentScore > bestScore ? current : best
    })
  }

  private scoreItem(item: any, preferences: any) {
    let score = 0

    // Color preference match
    if (preferences.colorPreference && item.color.toLowerCase().includes(preferences.colorPreference.toLowerCase())) {
      score += 30
    }

    // Season match
    if (preferences.season && item.season === preferences.season) {
      score += 20
    }

    // Style compatibility
    const styleColors = this.styleRules[preferences.style]?.colors || []
    if (styleColors.some((color) => item.color.toLowerCase().includes(color.toLowerCase()))) {
      score += 25
    }

    return score
  }

  private identifyMissingItems(analysis: any, preferences: any) {
    const occasion = this.occasionRequirements[preferences.occasion] || this.occasionRequirements["casual/everyday"]
    const missing = []

    // Check for missing required items
    for (const required of occasion.required) {
      if (!this.hasCategory(analysis.categories, required)) {
        missing.push({
          category: required,
          color: this.suggestColor(preferences),
          description: this.generateMissingItemDescription(required, preferences),
          priority: "high" as const,
          alternatives: this.suggestCategoryAlternatives(required),
        })
      }
    }

    // Suggest style-enhancing items
    if (analysis.totalItems < 20) {
      missing.push({
        category: "statement accessory",
        color: "complementary to wardrobe",
        description: "A statement piece to elevate your outfits",
        priority: "medium" as const,
        alternatives: ["bold necklace", "colorful scarf", "designer bag"],
      })
    }

    return missing
  }

  private hasCategory(categories: any, targetCategory: string) {
    const categoryMap = {
      top: ["shirt", "top", "blouse"],
      bottom: ["pants", "jeans", "skirt"],
      shoes: ["shoes", "boots", "heels", "sneakers"],
      jacket: ["jackets", "blazer", "cardigan"],
      dress: ["dress"],
    }

    const validCategories = categoryMap[targetCategory] || [targetCategory]
    return validCategories.some((cat) => categories[cat] > 0)
  }

  private suggestColor(preferences: any) {
    const seasonPalette = this.colorPalettes[preferences.season] || this.colorPalettes.summer
    const styleColors = this.styleRules[preferences.style]?.colors || ["neutral"]

    // Find intersection or default to season palette
    return seasonPalette[0] || styleColors[0] || "neutral"
  }

  private generateMissingItemDescription(category: string, preferences: any) {
    const descriptions = {
      top: `A versatile ${preferences.style} top in ${this.suggestColor(preferences)}`,
      bottom: `Well-fitted ${preferences.style} bottoms for ${preferences.occasion}`,
      shoes: `Comfortable shoes suitable for ${preferences.occasion}`,
      jacket: `A ${preferences.style} jacket for layering`,
      dress: `An elegant dress perfect for ${preferences.occasion}`,
    }

    return descriptions[category] || `A ${category} that complements your style`
  }

  private suggestCategoryAlternatives(category: string) {
    const alternatives = {
      top: ["blouse", "sweater", "t-shirt", "tank top"],
      bottom: ["jeans", "trousers", "skirt", "shorts"],
      shoes: ["sneakers", "boots", "flats", "heels"],
      jacket: ["blazer", "cardigan", "denim jacket", "leather jacket"],
      dress: ["midi dress", "maxi dress", "cocktail dress", "casual dress"],
    }

    return alternatives[category] || [category]
  }

  private generateStyleNotes(preferences: any, userProfile?: StyleProfile) {
    const notes = []

    // Style-specific notes
    const styleRule = this.styleRules[preferences.style]
    if (styleRule) {
      notes.push(`Embrace ${preferences.style} style with ${styleRule.silhouettes.join(", ")} silhouettes`)
      notes.push(`Focus on ${styleRule.colors.join(", ")} color palette`)
    }

    // Occasion-specific notes
    const occasion = this.occasionRequirements[preferences.occasion]
    if (occasion) {
      notes.push(`For ${preferences.occasion}, aim for ${occasion.formality} formality level`)
    }

    // Season-specific notes
    if (preferences.season) {
      notes.push(`${preferences.season} styling: layer appropriately and choose season-appropriate fabrics`)
    }

    return notes
  }

  private analyzeColorHarmony(colors: string[]) {
    if (colors.length < 2) return "monochromatic"

    // Simple color harmony analysis
    const uniqueColors = [...new Set(colors.map((c) => c.toLowerCase()))]

    if (uniqueColors.length === 1) return "monochromatic"
    if (uniqueColors.length === 2) return "complementary"
    if (uniqueColors.length === 3) return "triadic"
    return "complex harmony"
  }

  private calculateConfidence(outfit: any[], missingItems: any[]) {
    let confidence = 70 // Base confidence

    // Boost for complete outfit
    if (outfit.length >= 3) confidence += 20

    // Reduce for missing critical items
    const highPriorityMissing = missingItems.filter((item) => item.priority === "high").length
    confidence -= highPriorityMissing * 15

    // Ensure confidence is between 0-100
    return Math.max(0, Math.min(100, confidence))
  }

  private generateReasoning(outfit: any[], preferences: any, missingItems: any[]) {
    let reasoning = `This ${preferences.style} outfit is perfect for ${preferences.occasion}. `

    if (outfit.length > 0) {
      reasoning += `The combination of ${outfit.map((item) => `${item.color} ${item.category}`).join(", ")} creates a cohesive look. `
    }

    if (missingItems.length > 0) {
      reasoning += `To enhance this outfit, consider adding ${missingItems
        .slice(0, 2)
        .map((item) => item.description)
        .join(" and ")}.`
    }

    return reasoning
  }

  private generateItemDescription(item: any) {
    return `${item.color} ${item.category} - perfect for your style`
  }

  private suggestAlternatives(item: any) {
    const alternatives = {
      shirt: ["blouse", "top", "sweater"],
      top: ["shirt", "blouse", "tank top"],
      pants: ["jeans", "trousers", "leggings"],
      dress: ["skirt + top combo", "jumpsuit"],
      shoes: ["boots", "sneakers", "flats"],
      boots: ["shoes", "ankle boots", "heels"],
    }

    return alternatives[item.category] || [item.category]
  }
}
