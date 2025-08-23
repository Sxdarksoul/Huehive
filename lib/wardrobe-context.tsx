"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useAuth } from "./auth-context"

export interface ClothingItem {
  id: string
  category:
    | "shirt"
    | "top"
    | "bottomwear"
    | "jeans"
    | "shorts"
    | "skirts"
    | "trousers"
    | "shoes"
    | "boots"
    | "dress"
    | "heels"
    | "jackets"
    | "sweatshirts"
    | "hoodies"
    | "bag"
    | "earrings"
    | "necklace"
    | "bracelet"
    | "watch"
  color: string
  colors?: string[] // For multi-color items like "brown-white" -> ["brown", "white"]
  gender: "male" | "female" | "unisex"
  season?: "summer" | "winter" | "spring" | "rainy" | "all-season"
  imageUrl: string
  userId: string
}

interface WardrobeContextType {
  items: ClothingItem[]
  addItem: (item: Omit<ClothingItem, "id" | "userId">) => void
  removeItem: (id: string) => void
  getItemsByCategory: (category: string) => ClothingItem[]
  getItemsByGender: (gender: "male" | "female" | "unisex") => ClothingItem[]
  getItemsByGenderAndCategory: (gender: "male" | "female" | "unisex", category?: string) => ClothingItem[]
  getStats: () => {
    total: number
    shirts: number
    tops: number
    bottomwear: number
    shoes: number
    boots: number
    dresses: number
    heels: number
    jackets: number
    sweatshirts: number
    hoodies: number
    bags: number
    accessories: number
    byGender: {
      male: number
      female: number
      unisex: number
    }
  }
  recommendedOutfit: ClothingItem[] | null
  setRecommendedOutfit: (outfit: ClothingItem[] | null) => void
  parseColors: (colorString: string) => string[]
}

const WardrobeContext = createContext<WardrobeContextType | undefined>(undefined)

export function WardrobeProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ClothingItem[]>([])
  const [recommendedOutfit, setRecommendedOutfit] = useState<ClothingItem[] | null>(null)
  const { user } = useAuth()

  const parseColors = (colorString: string): string[] => {
    const separators = ["-", "/", "&", "and", ",", " "]
    let colors = [colorString.toLowerCase().trim()]

    for (const sep of separators) {
      if (colorString.toLowerCase().includes(sep)) {
        colors = colorString
          .toLowerCase()
          .split(sep)
          .map((c) => c.trim())
          .filter((c) => c.length > 0)
        break
      }
    }

    return colors
  }

  useEffect(() => {
    if (user) {
      console.log("Loading wardrobe for user:", user.username)
      const wardrobeKey = `huehive-wardrobe-${user.id}`
      const outfitKey = `huehive-outfit-${user.id}`

      try {
        const savedItems = localStorage.getItem(wardrobeKey)
        if (savedItems) {
          const parsedItems = JSON.parse(savedItems)
          console.log("Loaded wardrobe items:", parsedItems.length)
          setItems(parsedItems)
        } else {
          console.log("No saved wardrobe items found")
          setItems([])
        }

        const savedOutfit = localStorage.getItem(outfitKey)
        if (savedOutfit) {
          const parsedOutfit = JSON.parse(savedOutfit)
          console.log("Loaded recommended outfit:", parsedOutfit.length)
          setRecommendedOutfit(parsedOutfit)
        } else {
          setRecommendedOutfit(null)
        }
      } catch (error) {
        console.error("Error loading wardrobe data:", error)
        setItems([])
        setRecommendedOutfit(null)
      }
    } else {
      console.log("No user, clearing wardrobe data")
      setItems([])
      setRecommendedOutfit(null)
    }
  }, [user])

  const addItem = (item: Omit<ClothingItem, "id" | "userId">) => {
    if (!user) return

    const colors = parseColors(item.color)
    const newItem: ClothingItem = {
      ...item,
      id: Date.now().toString(),
      userId: user.id,
      colors: colors.length > 1 ? colors : undefined,
    }

    console.log("Adding new item:", newItem.category, newItem.color, newItem.gender, newItem.colors)
    const updatedItems = [...items, newItem]
    setItems(updatedItems)
    localStorage.setItem(`huehive-wardrobe-${user.id}`, JSON.stringify(updatedItems))
  }

  const removeItem = (id: string) => {
    if (!user) return

    console.log("Removing item:", id)
    const updatedItems = items.filter((item) => item.id !== id)
    setItems(updatedItems)
    localStorage.setItem(`huehive-wardrobe-${user.id}`, JSON.stringify(updatedItems))
  }

  const getItemsByCategory = (category: string) => {
    return items.filter((item) => item.category === category)
  }

  const getItemsByGender = (gender: "male" | "female" | "unisex") => {
    return items.filter((item) => item.gender === gender || item.gender === "unisex")
  }

  const getItemsByGenderAndCategory = (gender: "male" | "female" | "unisex", category?: string) => {
    let filtered = items.filter((item) => item.gender === gender || item.gender === "unisex")
    if (category) {
      filtered = filtered.filter((item) => item.category === category)
    }
    return filtered
  }

  const getStats = () => {
    const accessories = items.filter((item) =>
      ["earrings", "necklace", "bracelet", "watch"].includes(item.category),
    ).length

    const bottomwear = items.filter((item) =>
      ["bottomwear", "jeans", "shorts", "skirts", "trousers"].includes(item.category),
    ).length

    return {
      total: items.length,
      shirts: items.filter((item) => item.category === "shirt").length,
      tops: items.filter((item) => item.category === "top").length,
      bottomwear,
      shoes: items.filter((item) => item.category === "shoes").length,
      boots: items.filter((item) => item.category === "boots").length,
      dresses: items.filter((item) => item.category === "dress").length,
      heels: items.filter((item) => item.category === "heels").length,
      jackets: items.filter((item) => item.category === "jackets").length,
      sweatshirts: items.filter((item) => item.category === "sweatshirts").length,
      hoodies: items.filter((item) => item.category === "hoodies").length,
      bags: items.filter((item) => item.category === "bag").length,
      accessories,
      byGender: {
        male: items.filter((item) => item.gender === "male").length,
        female: items.filter((item) => item.gender === "female").length,
        unisex: items.filter((item) => item.gender === "unisex").length,
      },
    }
  }

  const updateRecommendedOutfit = (outfit: ClothingItem[] | null) => {
    console.log("Updating recommended outfit:", outfit?.length || 0, "items")
    setRecommendedOutfit(outfit)
    if (user) {
      if (outfit) {
        localStorage.setItem(`huehive-outfit-${user.id}`, JSON.stringify(outfit))
      } else {
        localStorage.removeItem(`huehive-outfit-${user.id}`)
      }
    }
  }

  return (
    <WardrobeContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        getItemsByCategory,
        getItemsByGender,
        getItemsByGenderAndCategory,
        getStats,
        recommendedOutfit,
        setRecommendedOutfit: updateRecommendedOutfit,
        parseColors,
      }}
    >
      {children}
    </WardrobeContext.Provider>
  )
}

export function useWardrobe() {
  const context = useContext(WardrobeContext)
  if (context === undefined) {
    throw new Error("useWardrobe must be used within a WardrobeProvider")
  }
  return context
}
