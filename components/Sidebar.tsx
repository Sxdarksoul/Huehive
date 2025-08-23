"use client"

import { useAuth } from "@/lib/auth-context"
import type { PageType } from "./Dashboard"

interface SidebarProps {
  currentPage: PageType
  onPageChange: (page: PageType) => void
  isMobile?: boolean
}

export default function Sidebar({ currentPage, onPageChange, isMobile = false }: SidebarProps) {
  const { logout } = useAuth()

  const menuItems = [
    { id: "profile" as PageType, label: "Your Profile", icon: "👤" },
    { id: "upload" as PageType, label: "Upload Items", icon: "⬆️" },
    { id: "wardrobe" as PageType, label: "View Wardrobe", icon: "👗" },
    { id: "recommendation" as PageType, label: "Get Recommendation", icon: "🎯" },
  ]

  return (
    <div
      className={`${isMobile ? "w-80" : "w-64"} h-full p-4 space-y-3 bg-gradient-to-b from-gray-200 to-gray-300 border-r border-gray-400`}
      style={{
        borderRadius: isMobile ? "0" : "0 30px 30px 0",
      }}
    >
      {/* Logo/Title */}
      <div className="text-center py-4 border-b border-gray-400 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">HueHive</h1>
        <p className="text-sm text-gray-600">Virtual Wardrobe</p>
      </div>

      {menuItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onPageChange(item.id)}
          className={`w-full ${isMobile ? "h-16" : "h-14"} rounded-full flex items-center px-6 text-left font-medium transition-all duration-300 mobile-button ${
            currentPage === item.id
              ? "bg-gradient-to-r from-gray-800 to-black text-white shadow-lg"
              : "bg-white/90 text-gray-700 hover:bg-white border border-gray-300 hover-lift"
          }`}
        >
          <span className="mr-3 text-lg">{item.icon}</span>
          <span className={isMobile ? "text-base" : "text-sm"}>{item.label}</span>
        </button>
      ))}

      <div className="pt-8">
        <button
          onClick={logout}
          className={`w-full ${isMobile ? "h-16" : "h-14"} rounded-full flex items-center px-6 text-left font-medium bg-white/90 text-red-600 hover:bg-red-50 transition-all duration-300 border border-red-200 mobile-button hover-lift`}
        >
          <span className="mr-3 text-lg">↩️</span>
          <span className={isMobile ? "text-base" : "text-sm"}>Logout</span>
        </button>
      </div>
    </div>
  )
}
