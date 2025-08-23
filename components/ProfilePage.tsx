"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useWardrobe } from "@/lib/wardrobe-context"

export default function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { getStats } = useWardrobe()
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    name: user?.name || "",
    age: user?.age || "",
    dateOfBirth: user?.dateOfBirth || "",
    email: user?.email || "",
  })

  const stats = getStats()

  const handleSave = () => {
    updateProfile({
      name: editData.name,
      age: editData.age ? Number.parseInt(editData.age.toString()) : undefined,
      dateOfBirth: editData.dateOfBirth,
      email: editData.email,
    })
    setIsEditing(false)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string
        updateProfile({ profileImage: imageUrl })
      }
      reader.readAsDataURL(file)
    }
  }

  const getCurrentDate = () => {
    const now = new Date()
    return {
      day: now.getDate(),
      month: now.toLocaleDateString("en-US", { month: "long" }),
      year: now.getFullYear(),
      weekday: now.toLocaleDateString("en-US", { weekday: "long" }),
    }
  }

  const generateCalendarDays = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }

    return days
  }

  const currentDate = getCurrentDate()
  const calendarDays = generateCalendarDays()

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Section */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-300">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-300 to-gray-500 flex items-center justify-center overflow-hidden border-2 border-gray-400">
                {user?.profileImage ? (
                  <img
                    src={user.profileImage || "/placeholder.svg"}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gray-600 flex items-center justify-center text-white text-sm">
                    Profile
                  </div>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="absolute bottom-0 right-0 w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center border-2 border-white">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>

            {!isEditing ? (
              <div className="text-center space-y-3 w-full">
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-12 rounded-full flex items-center justify-center font-medium bg-gray-200 text-gray-900 border border-gray-400">
                    {user?.name || "Name"}
                  </div>
                  <div className="h-12 rounded-full flex items-center justify-center font-medium bg-gray-200 text-gray-900 border border-gray-400">
                    {user?.age || "Age"}
                  </div>
                </div>
                <div className="h-12 rounded-full flex items-center justify-center font-medium bg-gray-200 text-gray-900 border border-gray-400">
                  {user?.dateOfBirth || "Date of Birth"}
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="h-12 px-6 rounded-full font-medium text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gray-900 hover:bg-black"
                >
                  Save Changes
                </button>
              </div>
            ) : (
              <div className="w-full space-y-3">
                <input
                  placeholder="Name"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  className="w-full h-12 px-4 rounded-full border-2 border-gray-400 text-center font-medium bg-gray-100 text-gray-900"
                />
                <input
                  placeholder="Age"
                  type="number"
                  value={editData.age}
                  onChange={(e) => setEditData({ ...editData, age: e.target.value })}
                  className="w-full h-12 px-4 rounded-full border-2 border-gray-400 text-center font-medium bg-gray-100 text-gray-900"
                />
                <input
                  placeholder="Date of Birth"
                  type="date"
                  value={editData.dateOfBirth}
                  onChange={(e) => setEditData({ ...editData, dateOfBirth: e.target.value })}
                  className="w-full h-12 px-4 rounded-full border-2 border-gray-400 text-center font-medium bg-gray-100 text-gray-900"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className="flex-1 h-12 rounded-full bg-gray-900 hover:bg-black text-white font-medium"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 h-12 rounded-full bg-gray-600 hover:bg-gray-700 text-white font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-300">
          <div className="flex items-center justify-center gap-2 mb-4">
            <svg className="w-6 h-6 text-gray-800" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                clipRule="evenodd"
              />
            </svg>
            <h2 className="text-xl font-bold text-gray-900">Calendar</h2>
          </div>

          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>1 Day login streak!
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center text-xs font-medium text-gray-600 py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => (
              <div
                key={index}
                className={`aspect-square flex items-center justify-center text-sm rounded-lg ${
                  day === currentDate.day
                    ? "bg-gray-800 text-white font-bold"
                    : day
                      ? "text-gray-700 hover:bg-gray-100"
                      : ""
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="mt-4 text-center text-sm text-gray-600">
            Keep logging in daily to maintain your streak and unlock achievements!
          </div>
        </div>
      </div>

      <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-300">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to HueHive!</h2>
          <p className="text-gray-700">
            Welcome to HueHive, your personal virtual wardrobe! Upload your clothes, get outfit recommendations, and
            discover your unique style. Let's start building your digital closet!
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-gray-300">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Your Wardrobe Statistics</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <div className="text-center p-4 bg-gray-100 rounded-lg border border-gray-300">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-700">Total Items</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-900">{stats.shirts}</div>
            <div className="text-sm text-blue-700">Shirts</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="text-2xl font-bold text-purple-900">{stats.tops}</div>
            <div className="text-sm text-purple-700">Tops</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-900">{stats.dresses}</div>
            <div className="text-sm text-green-700">Dresses</div>
          </div>
          <div className="text-center p-4 bg-indigo-50 rounded-lg border border-indigo-200">
            <div className="text-2xl font-bold text-indigo-900">{stats.pants}</div>
            <div className="text-sm text-indigo-700">Pants</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="text-2xl font-bold text-yellow-900">{stats.shoes}</div>
            <div className="text-sm text-yellow-700">Shoes</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
            <div className="text-2xl font-bold text-red-900">{stats.boots}</div>
            <div className="text-sm text-red-700">Boots</div>
          </div>
          <div className="text-center p-4 bg-pink-50 rounded-lg border border-pink-200">
            <div className="text-2xl font-bold text-pink-900">{stats.heels}</div>
            <div className="text-sm text-pink-700">Heels</div>
          </div>
          <div className="text-center p-4 bg-teal-50 rounded-lg border border-teal-200">
            <div className="text-2xl font-bold text-teal-900">{stats.jackets}</div>
            <div className="text-sm text-teal-700">Jackets</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
            <div className="text-2xl font-bold text-orange-900">{stats.sweatshirts}</div>
            <div className="text-sm text-orange-700">Sweatshirts</div>
          </div>
          <div className="text-center p-4 bg-cyan-50 rounded-lg border border-cyan-200">
            <div className="text-2xl font-bold text-cyan-900">{stats.hoodies}</div>
            <div className="text-sm text-cyan-700">Hoodies</div>
          </div>
          <div className="text-center p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="text-2xl font-bold text-amber-900">{stats.bags}</div>
            <div className="text-sm text-amber-700">Bags</div>
          </div>
          <div className="text-center p-4 bg-rose-50 rounded-lg border border-rose-200">
            <div className="text-2xl font-bold text-rose-900">{stats.accessories}</div>
            <div className="text-sm text-rose-700">Accessories</div>
          </div>
        </div>

        {/* Wardrobe Insights Section */}
        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Wardrobe Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Most Common Category:</span>
              <span className="ml-2 text-blue-600">
                {Object.entries(stats)
                  .reduce((a, b) => (stats[a[0]] > stats[b[0]] ? a : b))[0]
                  .charAt(0)
                  .toUpperCase() +
                  Object.entries(stats)
                    .reduce((a, b) => (stats[a[0]] > stats[b[0]] ? a : b))[0]
                    .slice(1)}
              </span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Wardrobe Completeness:</span>
              <span className="ml-2 text-green-600">
                {stats.total > 50
                  ? "Excellent"
                  : stats.total > 30
                    ? "Good"
                    : stats.total > 15
                      ? "Growing"
                      : "Getting Started"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
