"use client"

import { useState } from "react"
import { useWardrobe } from "@/lib/wardrobe-context"

export default function WardrobePage() {
  const { items, removeItem } = useWardrobe()
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const [genderFilter, setGenderFilter] = useState<"all" | "male" | "female" | "unisex">("all")

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this item?")) {
      removeItem(id)
    }
  }

  const filteredItems = genderFilter === "all" ? items : items.filter((item) => item.gender === genderFilter)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Closet Goals ? You Invented them .</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as typeof genderFilter)}
              className="h-10 px-4 rounded-lg border-2 border-gray-300 font-medium appearance-none cursor-pointer bg-white text-gray-900 focus:border-gray-600 focus:outline-none transition-all text-sm"
            >
              <option value="all">All Items</option>
              <option value="unisex">Unisex</option>
              <option value="male">Men's</option>
              <option value="female">Women's</option>
            </select>
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing: {filteredItems.length} / {items.length} items
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-gray-200 text-center">
          <p className="text-gray-500 text-lg">
            {genderFilter === "all"
              ? "Your wardrobe is empty. Start by uploading some clothing items!"
              : `No ${genderFilter === "unisex" ? "unisex" : genderFilter === "male" ? "men's" : "women's"} items found.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-gray-200 transition-all duration-300 hover:shadow-xl hover:scale-105 relative group"
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
            >
              <div className="aspect-square mb-4 rounded-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-300 relative">
                <img
                  src={item.imageUrl || "/placeholder.svg"}
                  alt={`${item.category} - ${item.color}`}
                  className="w-full h-full object-cover"
                />

                {hoveredItem === item.id && (
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110"
                      title="Delete item"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-center">
                  <div className="font-medium text-gray-800 capitalize">{item.name || item.category}</div>
                  <div className="text-sm text-gray-600 capitalize">
                    Color: {item.colors ? item.colors.join(", ") : item.color}
                  </div>
                  <div className="flex justify-center gap-2 mt-2">
                    <div className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                      {item.gender === "unisex" ? "Unisex" : item.gender === "male" ? "Men's" : "Women's"}
                    </div>
                    {item.season && (
                      <div className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                        {item.season === "all-season" ? "All Season" : item.season}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
