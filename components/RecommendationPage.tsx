"use client"

import { useState } from "react"
import { useWardrobe } from "@/lib/wardrobe-context"
import { OutfitAI, type OutfitRecommendation, type StyleType, type OccasionType } from "@/lib/outfit-ai"
import { AdvancedStylingAI, type OutfitSuggestion } from "@/lib/advanced-styling-ai"

export default function RecommendationPage() {
  const [season, setSeason] = useState<"summer" | "winter" | "spring" | "rainy" | "all-season">("summer")
  const [gender, setGender] = useState<"male" | "female" | "unisex">("unisex")
  const [colorPreference, setColorPreference] = useState("No Preference")
  const [occasion, setOccasion] = useState<OccasionType>("casual-outing")
  const [style, setStyle] = useState<StyleType>("casual")
  const [recommendations, setRecommendations] = useState<OutfitRecommendation[]>([])
  const [selectedRecommendation, setSelectedRecommendation] = useState<OutfitRecommendation | null>(null)
  const [advancedSuggestion, setAdvancedSuggestion] = useState<OutfitSuggestion | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showOutfitModal, setShowOutfitModal] = useState(false)
  const [showDetailedAnalysis, setShowDetailedAnalysis] = useState(false)
  const [detailedOutfit, setDetailedOutfit] = useState<OutfitRecommendation | null>(null)
  const [savedOutfit, setSavedOutfit] = useState<OutfitRecommendation | null>(null)
  const [generationCount, setGenerationCount] = useState(0)
  const { items, setRecommendedOutfit } = useWardrobe()

  const showOutfitDetails = (outfit: OutfitRecommendation) => {
    setDetailedOutfit(outfit)
    setShowDetailedAnalysis(true)
  }

  const generateRecommendation = async () => {
    console.log("[huehive] Starting AI recommendation generation")
    setIsGenerating(true)

    try {
      console.log("[huehive] Total items in wardrobe:", items.length)
      console.log("[huehive] Selected preferences:", { season, gender, colorPreference, occasion, style })

      const genderFilteredItems = items.filter((item) => {
        // If user selects "unisex", include items from ALL genders
        if (gender === "unisex") {
          return true
        }
        // If user selects specific gender, include that gender + unisex items
        return !item.gender || item.gender === gender || item.gender === "unisex"
      })
      console.log("[huehive] Items after gender filter:", genderFilteredItems.length)

      if (genderFilteredItems.length < 2) {
        alert("You need at least 2 items in your wardrobe to generate recommendations.")
        return
      }

      const tops = genderFilteredItems.filter(
        (item) =>
          ["shirt", "top", "dress", "jackets", "sweatshirts", "hoodies", "blazer"].includes(item.category) &&
          (!item.season || item.season === season || item.season === "all-season"),
      )
      const bottoms = genderFilteredItems.filter(
        (item) =>
          ["bottomwear", "jeans", "shorts", "skirts", "trousers", "pants"].includes(item.category) &&
          (!item.season || item.season === season || item.season === "all-season"),
      )
      const footwear = genderFilteredItems.filter((item) =>
        ["shoes", "heels", "boots", "sneakers", "sandals"].includes(item.category),
      )

      console.log("[huehive] Available tops:", tops.length)
      console.log("[huehive] Available bottoms:", bottoms.length)
      console.log("[huehive] Available footwear:", footwear.length)
      console.log(
        "[huehive] Bottom items found:",
        bottoms.map((b) => ({ category: b.category, color: b.color })),
      )

      if (tops.length === 0 || footwear.length === 0) {
        alert(
          "You need at least one top (shirt, top, dress, jacket, sweatshirt, or hoodie) and footwear to generate a recommendation.",
        )
        return
      }

      const outfitAI = new OutfitAI(genderFilteredItems, {
        season,
        occasion,
        style,
        colorPreference: colorPreference === "No Preference" ? undefined : colorPreference,
      })

      const aiRecommendations = outfitAI.generateVariedRecommendations(3, generationCount)
      console.log("[huehive] Generated", aiRecommendations.length, "varied AI recommendations")

      // Generate advanced AI suggestion with missing items analysis
      const advancedAI = new AdvancedStylingAI()
      const advancedSuggestion = advancedAI.generateAdvancedRecommendation(genderFilteredItems, {
        occasion:
          occasion === "casual-outing"
            ? "casual/everyday"
            : occasion === "work"
              ? "work/professional"
              : occasion === "date"
                ? "date night"
                : occasion === "party"
                  ? "party/event"
                  : occasion === "workout"
                    ? "workout/gym"
                    : "casual/everyday",
        season,
        style:
          style === "business-casual"
            ? "classic"
            : style === "minimalist"
              ? "minimalist"
              : style === "bohemian"
                ? "bohemian"
                : style === "sporty"
                  ? "sporty"
                  : style === "formal"
                    ? "classic"
                    : "casual",
        colorPreference: colorPreference === "No Preference" ? undefined : colorPreference,
      })

      console.log("[huehive] Generated advanced AI suggestion with confidence:", advancedSuggestion.confidence)

      if (aiRecommendations.length === 0 && advancedSuggestion.items.length === 0) {
        alert("Unable to generate recommendations with current preferences. Try adjusting your settings.")
        return
      }

      setRecommendations(aiRecommendations)
      setSelectedRecommendation(aiRecommendations[0] || null)
      setAdvancedSuggestion(advancedSuggestion)
      setGenerationCount((prev) => prev + 1)
    } catch (error) {
      console.error("[huehive] Error generating recommendations:", error)
      alert("Error generating recommendations. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const grabOutfit = () => {
    if (selectedRecommendation) {
      setRecommendedOutfit(selectedRecommendation.items)
      setSavedOutfit(selectedRecommendation)
      setShowOutfitModal(true)
    }
  }

  const closeOutfitModal = () => {
    setShowOutfitModal(false)
    setSavedOutfit(null)
  }

  return (
    <div className="space-y-6">
      {showDetailedAnalysis && detailedOutfit && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">🎯 Detailed Outfit Analysis</h2>
                <button
                  onClick={() => setShowDetailedAnalysis(false)}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column - Outfit Items */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-800">Complete Outfit</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {detailedOutfit.items.map((item, index) => (
                      <div key={index} className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
                        <div className="flex items-center space-x-4">
                          <img
                            src={item.imageUrl || "/placeholder.svg"}
                            alt={`${item.category} - ${item.color}`}
                            className="w-20 h-20 object-cover rounded-xl border border-gray-300"
                          />
                          <div className="flex-1">
                            <div className="font-bold text-gray-800 capitalize text-lg mb-1">{item.category}</div>
                            <div className="text-sm text-gray-600 capitalize mb-1">
                              Color: {item.colors ? item.colors.join(", ") : item.color}
                            </div>
                            {item.season && (
                              <div className="text-sm text-gray-500 capitalize">
                                Season: {item.season === "all-season" ? "All Season" : item.season}
                              </div>
                            )}
                            <div className="text-sm text-gray-500 capitalize">Gender: {item.gender || "unisex"}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column - Analysis */}
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="inline-flex items-center space-x-2 bg-gray-800 text-white px-6 py-3 rounded-full mb-4">
                      <span className="text-2xl">🎯</span>
                      <span className="font-bold text-xl">Overall Score: {detailedOutfit.score.total}%</span>
                    </div>
                  </div>

                  {/* Score Breakdown */}
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4 border border-gray-200">
                    <h4 className="font-bold text-gray-800 mb-3">Score Breakdown</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Color Harmony</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gray-800 h-2 rounded-full"
                              style={{ width: `${detailedOutfit.score.colorHarmony}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-gray-900 w-10">
                            {detailedOutfit.score.colorHarmony}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Style Coherence</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gray-800 h-2 rounded-full"
                              style={{ width: `${detailedOutfit.score.styleCoherence}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-gray-900 w-10">
                            {detailedOutfit.score.styleCoherence}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Season Appropriateness</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gray-800 h-2 rounded-full"
                              style={{ width: `${detailedOutfit.score.seasonalAppropriate}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-gray-900 w-10">
                            {detailedOutfit.score.seasonalAppropriate}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Occasion Fit</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gray-800 h-2 rounded-full"
                              style={{ width: `${detailedOutfit.score.occasionFit}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-gray-900 w-10">
                            {detailedOutfit.score.occasionFit}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI Reasoning */}
                  <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
                    <h4 className="font-bold text-gray-800 mb-3">🧠 AI Analysis & Reasoning</h4>
                    <ul className="space-y-2">
                      {detailedOutfit.reasoning.map((reason, index) => (
                        <li key={index} className="flex items-start text-sm text-gray-700">
                          <span className="text-gray-500 mr-2 flex-shrink-0">✨</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Style Tips */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-200">
                    <h4 className="font-bold text-gray-800 mb-3">💡 Style Tips & Suggestions</h4>
                    <div className="space-y-2 text-sm text-gray-700">
                      <p>
                        • <strong>Color Theory:</strong> This outfit uses{" "}
                        {detailedOutfit.items.length > 2 ? "complementary" : "monochromatic"} color harmony for visual
                        appeal
                      </p>
                      <p>
                        • <strong>Proportions:</strong> The silhouette creates a balanced look suitable for your
                        selected occasion
                      </p>
                      <p>
                        • <strong>Versatility:</strong> These pieces can be mixed with other items in your wardrobe
                      </p>
                      <p>
                        • <strong>Styling Tip:</strong> Consider adding accessories like a watch, necklace, or bag to
                        elevate the look
                      </p>
                      {detailedOutfit.score.total >= 85 && (
                        <p>
                          • <strong>Perfect Match:</strong> This is an excellent outfit combination that showcases great
                          style sense!
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={() => {
                        setSelectedRecommendation(detailedOutfit)
                        setShowDetailedAnalysis(false)
                        grabOutfit()
                      }}
                      className="flex-1 h-12 rounded-full font-medium text-white bg-gray-800 hover:bg-gray-900 transition-colors"
                    >
                      ✨ Save This Outfit
                    </button>
                    <button
                      onClick={() => setShowDetailedAnalysis(false)}
                      className="flex-1 h-12 rounded-full font-medium text-gray-800 bg-gray-200 hover:bg-gray-300 transition-colors border border-gray-400"
                    >
                      Close Analysis
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ... existing modal code ... */}
      {showOutfitModal && savedOutfit && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">✨ Outfit Saved Successfully!</h2>
                <button
                  onClick={closeOutfitModal}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 mb-6">
                <div className="text-center mb-4">
                  <div className="inline-flex items-center space-x-2 bg-gray-800 text-white px-4 py-2 rounded-full">
                    <span className="text-lg">🎯</span>
                    <span className="font-bold">AI Confidence: {savedOutfit.score.total}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div className="bg-white/80 rounded-lg p-3 text-center">
                    <div className="font-semibold text-gray-800">Color Harmony</div>
                    <div className="text-xl font-bold text-gray-900">{savedOutfit.score.colorHarmony}%</div>
                  </div>
                  <div className="bg-white/80 rounded-lg p-3 text-center">
                    <div className="font-semibold text-gray-800">Style Match</div>
                    <div className="text-xl font-bold text-gray-900">{savedOutfit.score.styleCoherence}%</div>
                  </div>
                  <div className="bg-white/80 rounded-lg p-3 text-center">
                    <div className="font-semibold text-gray-800">Season Fit</div>
                    <div className="text-xl font-bold text-gray-900">{savedOutfit.score.seasonalAppropriate}%</div>
                  </div>
                  <div className="bg-white/80 rounded-lg p-3 text-center">
                    <div className="font-semibold text-gray-800">Occasion</div>
                    <div className="text-xl font-bold text-gray-900">{savedOutfit.score.occasionFit}%</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 text-center">Your Complete Outfit</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {savedOutfit.items.map((item, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-2xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow"
                    >
                      <div className="aspect-square mb-4 bg-gray-50 rounded-xl overflow-hidden border border-gray-200">
                        <img
                          src={item.imageUrl || "/placeholder.svg"}
                          alt={`${item.category} - ${item.color}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-gray-800 capitalize text-lg mb-1">{item.category}</div>
                        <div className="text-sm text-gray-600 capitalize mb-1">
                          Color: {item.colors ? item.colors.join(", ") : item.color}
                        </div>
                        {item.season && (
                          <div className="text-sm text-gray-500 capitalize">
                            Season: {item.season === "all-season" ? "All Season" : item.season}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {savedOutfit.reasoning.length > 0 && (
                  <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
                    <h4 className="font-bold text-gray-800 mb-2">Why This Outfit Works:</h4>
                    <ul className="text-sm text-gray-700 space-y-1">
                      {savedOutfit.reasoning.map((reason, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-gray-500 mr-2">✨</span>
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={closeOutfitModal}
                    className="flex-1 h-12 rounded-full font-medium text-white bg-gray-800 hover:bg-gray-900 transition-colors"
                  >
                    Perfect! Close
                  </button>
                  <button
                    onClick={() => {
                      closeOutfitModal()
                      generateRecommendation()
                    }}
                    className="flex-1 h-12 rounded-full font-medium text-gray-800 bg-gray-200 hover:bg-gray-300 transition-colors border border-gray-400"
                  >
                    Generate More
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1 space-y-4">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4">AI Styling Preferences</h2>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as "male" | "female" | "unisex")}
                  className="w-full h-12 px-4 rounded-xl border border-gray-300 font-medium appearance-none cursor-pointer bg-gray-50 text-gray-800"
                >
                  <option value="unisex">Unisex</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Season</label>
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value as typeof season)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-300 font-medium appearance-none cursor-pointer bg-gray-50 text-gray-800"
                >
                  <option value="all-season">All Season</option>
                  <option value="summer">Summer</option>
                  <option value="winter">Winter</option>
                  <option value="spring">Spring</option>
                  <option value="rainy">Rainy Season</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Occasion</label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value as OccasionType)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-300 font-medium appearance-none cursor-pointer bg-gray-50 text-gray-800"
                >
                  <option value="casual-outing">Casual Outing</option>
                  <option value="work">Work</option>
                  <option value="date">Date</option>
                  <option value="party">Party</option>
                  <option value="formal-event">Formal Event</option>
                  <option value="workout">Workout</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as StyleType)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-300 font-medium appearance-none cursor-pointer bg-gray-50 text-gray-800"
                >
                  <option value="casual">Casual</option>
                  <option value="business-casual">Business Casual</option>
                  <option value="formal">Formal</option>
                  <option value="sporty">Sporty</option>
                  <option value="bohemian">Bohemian</option>
                  <option value="minimalist">Minimalist</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Color Preference</h2>
            <div className="relative">
              <select
                value={colorPreference}
                onChange={(e) => setColorPreference(e.target.value)}
                className="w-full h-14 px-6 rounded-full border border-gray-300 font-medium appearance-none cursor-pointer bg-gray-50 text-gray-800"
              >
                <option value="No Preference">No Preference</option>
                <optgroup label="Neutrals & Basics">
                  <option value="White">White</option>
                  <option value="Black">Black</option>
                  <option value="Grey">Grey</option>
                  <option value="Charcoal">Charcoal</option>
                  <option value="Navy Blue">Navy Blue</option>
                  <option value="Beige">Beige</option>
                  <option value="Cream">Cream</option>
                  <option value="Off-White">Off-White</option>
                  <option value="Khaki">Khaki</option>
                  <option value="Olive Green">Olive Green</option>
                </optgroup>
                <optgroup label="Soft Everyday Tones">
                  <option value="Light Blue">Light Blue</option>
                  <option value="Sky Blue">Sky Blue</option>
                  <option value="Powder Blue">Powder Blue</option>
                  <option value="Baby Pink">Baby Pink</option>
                  <option value="Light Yellow">Light Yellow</option>
                  <option value="Mint Green">Mint Green</option>
                  <option value="Lavender">Lavender</option>
                  <option value="Peach">Peach</option>
                  <option value="Mauve">Mauve</option>
                  <option value="Tan">Tan</option>
                </optgroup>
                <optgroup label="Earthy & Warm Tones">
                  <option value="Brown">Brown</option>
                  <option value="Camel">Camel</option>
                  <option value="Rust">Rust</option>
                  <option value="Mustard">Mustard</option>
                  <option value="Terracotta">Terracotta</option>
                  <option value="Forest Green">Forest Green</option>
                  <option value="Burgundy">Burgundy</option>
                  <option value="Maroon">Maroon</option>
                  <option value="Olive Brown">Olive Brown</option>
                  <option value="Sand">Sand</option>
                </optgroup>
                <optgroup label="Popular Casual Colors">
                  <option value="Teal">Teal</option>
                  <option value="Coral">Coral</option>
                  <option value="Denim Blue">Denim Blue</option>
                  <option value="Slate Grey">Slate Grey</option>
                  <option value="Dusty Rose">Dusty Rose</option>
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

          <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200 space-y-4">
            <button
              onClick={generateRecommendation}
              disabled={isGenerating}
              className="w-full h-14 rounded-full font-medium text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-r from-gray-800 to-black hover:from-gray-900 hover:to-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? "🤖 AI Generating..." : "🎯 Get AI Recommendations"}
            </button>

            {selectedRecommendation && (
              <>
                <button
                  onClick={grabOutfit}
                  className="w-full h-14 rounded-full font-medium text-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-r from-gray-200 to-gray-300 hover:from-gray-300 hover:to-gray-400 border border-gray-400"
                >
                  ✨ Save This Outfit
                </button>

                <div className="text-center text-gray-600 font-medium">Or</div>

                <button
                  onClick={generateRecommendation}
                  disabled={isGenerating}
                  className="w-full h-14 rounded-full font-medium text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 disabled:opacity-50"
                >
                  🔄 Generate New Options
                </button>
              </>
            )}
          </div>
        </div>

        <div className="xl:col-span-2 space-y-6">
          {recommendations.length > 0 ? (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-lg font-medium text-gray-700 mb-2">"AI-Powered Style Intelligence"</h2>
                <h3 className="text-xl font-bold text-gray-800 underline">Your Outfit Recommendations:</h3>
                <p className="text-sm text-gray-600 mt-2">Found {recommendations.length} perfect outfits for you!</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className={`bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border-2 transition-all cursor-pointer hover:shadow-2xl hover:scale-[1.02] ${
                      selectedRecommendation === rec
                        ? "border-gray-800 bg-gradient-to-br from-gray-50 to-gray-100"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                    onClick={() => setSelectedRecommendation(rec)}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-bold text-gray-800">Outfit {index + 1}</h4>
                      <div className="flex items-center space-x-2">
                        <span className="text-xl">🎯</span>
                        <span className="text-lg font-bold text-gray-800">{rec.score.total}%</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                      <div className="bg-gray-100 rounded-lg p-2 text-center">
                        <div className="font-medium text-gray-700">Color</div>
                        <div className="font-bold text-gray-900">{rec.score.colorHarmony}%</div>
                      </div>
                      <div className="bg-gray-100 rounded-lg p-2 text-center">
                        <div className="font-medium text-gray-700">Style</div>
                        <div className="font-bold text-gray-900">{rec.score.styleCoherence}%</div>
                      </div>
                      <div className="bg-gray-100 rounded-lg p-2 text-center">
                        <div className="font-medium text-gray-700">Season</div>
                        <div className="font-bold text-gray-900">{rec.score.seasonalAppropriate}%</div>
                      </div>
                      <div className="bg-gray-100 rounded-lg p-2 text-center">
                        <div className="font-medium text-gray-700">Occasion</div>
                        <div className="font-bold text-gray-900">{rec.score.occasionFit}%</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {rec.items.map((item, itemIndex) => (
                        <div
                          key={itemIndex}
                          className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl border border-gray-200"
                        >
                          <img
                            src={item.imageUrl || "/placeholder.svg"}
                            alt={`${item.category} - ${item.color}`}
                            className="w-12 h-12 object-cover rounded-lg border border-gray-300"
                          />
                          <div className="flex-1">
                            <div className="font-semibold capitalize text-gray-800 text-sm">{item.category}</div>
                            <div className="text-xs text-gray-600 capitalize">
                              {item.colors ? item.colors.join(", ") : item.color}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {rec.reasoning.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-gray-200">
                        <p className="text-xs font-medium text-gray-700 mb-1">Why this works:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {rec.reasoning.slice(0, 2).map((reason, reasonIndex) => (
                            <li key={reasonIndex} className="flex items-start">
                              <span className="text-gray-500 mr-1">•</span>
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedRecommendation === rec && (
                      <div className="mt-4 pt-3 border-t border-gray-300">
                        <div className="flex space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              showOutfitDetails(rec)
                            }}
                            className="flex-1 h-10 rounded-full font-medium text-gray-800 bg-blue-100 hover:bg-blue-200 transition-colors text-sm border border-blue-300"
                          >
                            🔍 Detailed Analysis
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              grabOutfit()
                            }}
                            className="flex-1 h-10 rounded-full font-medium text-white bg-gray-800 hover:bg-gray-900 transition-colors text-sm"
                          >
                            ✨ Save Outfit
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="text-center">
                <button
                  onClick={generateRecommendation}
                  disabled={isGenerating}
                  className="px-8 h-12 rounded-full font-medium text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 disabled:opacity-50"
                >
                  {isGenerating ? "🤖 Generating..." : "🔄 Generate More Outfits"}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-200">
              <div className="text-center py-12 text-gray-500">
                <div className="text-6xl mb-4">🤖</div>
                <p className="text-lg font-medium mb-2">AI Stylist Ready</p>
                <p>
                  Click "Get AI Recommendations" to see your personalized outfit suggestions powered by advanced color
                  theory and style intelligence!
                </p>
              </div>
            </div>
          )}

          {/* ... existing advanced suggestion code ... */}
          {advancedSuggestion && (
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-6 shadow-xl border border-gray-300">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">🧠 Advanced AI Styling Insights</h3>
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-lg font-semibold text-gray-700">Confidence Score:</span>
                  <span className="text-2xl font-bold text-gray-900">{advancedSuggestion.confidence}%</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white/90 rounded-2xl p-4 shadow-sm border border-gray-200">
                  <h4 className="font-bold text-gray-800 mb-2">Color Harmony Analysis</h4>
                  <p className="text-sm text-gray-700 capitalize">{advancedSuggestion.colorHarmony}</p>
                </div>

                <div className="bg-white/90 rounded-2xl p-4 shadow-sm border border-gray-200">
                  <h4 className="font-bold text-gray-800 mb-2">AI Reasoning</h4>
                  <p className="text-sm text-gray-700">{advancedSuggestion.reasoning}</p>
                </div>

                {advancedSuggestion.styleNotes.length > 0 && (
                  <div className="bg-white/90 rounded-2xl p-4 shadow-sm border border-gray-200 lg:col-span-2">
                    <h4 className="font-bold text-gray-800 mb-2">Style Tips</h4>
                    <ul className="text-sm text-gray-700 space-y-1 columns-1 md:columns-2 gap-4">
                      {advancedSuggestion.styleNotes.map((note, index) => (
                        <li key={index} className="flex items-start break-inside-avoid mb-2">
                          <span className="text-gray-500 mr-2 flex-shrink-0">✨</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {advancedSuggestion.missingItems.length > 0 && (
                  <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-2xl p-4 border border-gray-300 lg:col-span-2">
                    <h4 className="font-bold text-gray-800 mb-3">🛍️ Wardrobe Enhancement Suggestions</h4>
                    <p className="text-sm text-gray-700 mb-3">
                      To create even better outfits, consider adding these items to your wardrobe:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {advancedSuggestion.missingItems.slice(0, 6).map((item, index) => (
                        <div key={index} className="bg-white/90 rounded-lg p-3 border border-gray-300 shadow-sm">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-gray-800 capitalize text-sm">{item.category}</span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                item.priority === "high"
                                  ? "bg-gray-800 text-white"
                                  : item.priority === "medium"
                                    ? "bg-gray-600 text-white"
                                    : "bg-gray-400 text-white"
                              }`}
                            >
                              {item.priority}
                            </span>
                          </div>
                          <p className="text-xs text-gray-700 mb-2 line-clamp-2">{item.description}</p>
                          <div className="text-xs text-gray-600">
                            <span className="font-medium">Alternatives:</span>{" "}
                            {item.alternatives.slice(0, 2).join(", ")}
                            {item.alternatives.length > 2 && "..."}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
