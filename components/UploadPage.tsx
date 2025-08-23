"use client"

import type React from "react"
import { useState } from "react"
import { useWardrobe } from "@/lib/wardrobe-context"

export default function UploadPage() {
  const [category, setCategory] = useState<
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
  >("shirt")
  const [season, setSeason] = useState<"summer" | "winter" | "spring" | "rainy" | "all-season">("summer")
  const [color, setColor] = useState("")
  const [gender, setGender] = useState<"male" | "female" | "unisex">("unisex")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const { addItem } = useWardrobe()

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!imageFile || !color) return

    setLoading(true)

    const reader = new FileReader()
    reader.onload = () => {
      const imageUrl = reader.result as string

      addItem({
        category,
        color: color.toLowerCase(),
        gender,
        season: [
          "shirt",
          "top",
          "dress",
          "jackets",
          "sweatshirts",
          "hoodies",
          "bottomwear",
          "jeans",
          "shorts",
          "skirts",
          "trousers",
        ].includes(category)
          ? season
          : ["shoes", "boots", "heels"].includes(category)
            ? "all-season"
            : undefined,
        imageUrl,
      })

      setCategory("shirt")
      setSeason("summer")
      setGender("unisex")
      setColor("")
      setImageFile(null)
      setImagePreview("")
      setLoading(false)

      alert("Item uploaded successfully!")
    }
    reader.readAsDataURL(imageFile)
  }

  const clearForm = () => {
    setCategory("shirt")
    setSeason("summer")
    setGender("unisex")
    setColor("")
    setImageFile(null)
    setImagePreview("")
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-gray-300">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">
          Let's Add some clothing Item into Your Virtual Wardrobe :
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="w-full h-14 px-6 rounded-lg border-2 border-gray-300 font-medium appearance-none cursor-pointer bg-white text-gray-900 focus:border-gray-600 focus:outline-none transition-all"
              >
                <optgroup label="Clothing">
                  <option value="shirt">Shirt</option>
                  <option value="top">Top</option>
                  <option value="dress">Dress</option>
                  <option value="jackets">Jackets</option>
                  <option value="sweatshirts">Sweatshirts</option>
                  <option value="hoodies">Hoodies</option>
                </optgroup>
                <optgroup label="Bottomwear">
                  <option value="bottomwear">Bottomwear (General)</option>
                  <option value="jeans">Jeans</option>
                  <option value="trousers">Trousers</option>
                  <option value="shorts">Shorts</option>
                  <option value="skirts">Skirts</option>
                </optgroup>
                <optgroup label="Footwear">
                  <option value="shoes">Shoes</option>
                  <option value="boots">Boots</option>
                  <option value="heels">Heels</option>
                </optgroup>
                <optgroup label="Accessories">
                  <option value="bag">Bag</option>
                  <option value="earrings">Earrings</option>
                  <option value="necklace">Necklace</option>
                  <option value="bracelet">Bracelet</option>
                  <option value="watch">Watch</option>
                </optgroup>
              </select>
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
            <div className="relative">
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as typeof gender)}
                className="w-full h-14 px-6 rounded-lg border-2 border-gray-300 font-medium appearance-none cursor-pointer bg-white text-gray-900 focus:border-gray-600 focus:outline-none transition-all"
              >
                <option value="unisex">Unisex</option>
                <option value="male">Men's</option>
                <option value="female">Women's</option>
              </select>
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          {[
            "shirt",
            "top",
            "dress",
            "jackets",
            "sweatshirts",
            "hoodies",
            "bottomwear",
            "jeans",
            "shorts",
            "skirts",
            "trousers",
          ].includes(category) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Season</label>
              <div className="relative">
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value as typeof season)}
                  className="w-full h-14 px-6 rounded-lg border-2 border-gray-300 font-medium appearance-none cursor-pointer bg-white text-gray-900 focus:border-gray-600 focus:outline-none transition-all"
                >
                  <option value="all-season">All Season</option>
                  <option value="summer">Summer</option>
                  <option value="winter">Winter</option>
                  <option value="spring">Spring</option>
                  <option value="rainy">Rainy Season</option>
                </select>
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color
              <span className="text-xs text-gray-500 ml-2">
                (For multi-color items, use formats like "brown-white" or "red/blue")
              </span>
            </label>
            <input
              placeholder="e.g., Navy Blue, Red, Black, brown-white, red/blue"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-14 px-6 rounded-lg border-2 border-gray-300 font-medium bg-white text-gray-900 placeholder-gray-500 focus:border-gray-600 focus:outline-none transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
                required
              />
              <label htmlFor="image-upload" className="cursor-pointer">
                {imagePreview ? (
                  <div className="space-y-4">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
                      className="max-w-xs max-h-48 mx-auto rounded-lg shadow-lg border-2 border-gray-300"
                    />
                    <p className="text-sm text-gray-600">Click to change image</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <svg
                      className="w-12 h-12 text-gray-400 mx-auto"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <div>
                      <p className="text-lg font-medium text-gray-700">Click to select image</p>
                      <p className="text-sm text-gray-500">PNG, JPG up to 10MB</p>
                    </div>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading || !imageFile || !color}
              className="flex-1 h-14 px-8 rounded-lg font-medium text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 bg-gray-800 hover:bg-black flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              {loading ? "Adding..." : "Add to Wardrobe"}
            </button>
            <button
              type="button"
              onClick={clearForm}
              className="h-14 px-6 rounded-lg font-medium text-gray-700 border-2 border-gray-300 hover:bg-gray-50 transition-all duration-300"
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
