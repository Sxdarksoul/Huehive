"use client"

import { useState, useEffect } from "react"
import Sidebar from "./Sidebar"
import ProfilePage from "./ProfilePage"
import UploadPage from "./UploadPage"
import WardrobePage from "./WardrobePage"
import RecommendationPage from "./RecommendationPage"

export type PageType = "profile" | "upload" | "wardrobe" | "recommendation"

export default function Dashboard() {
  const [currentPage, setCurrentPage] = useState<PageType>("profile")
  const [isMobile, setIsMobile] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const renderPage = () => {
    switch (currentPage) {
      case "profile":
        return <ProfilePage />
      case "upload":
        return <UploadPage />
      case "wardrobe":
        return <WardrobePage />
      case "recommendation":
        return <RecommendationPage />
      default:
        return <ProfilePage />
    }
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-100 to-gray-200">
      {/* Mobile Menu Button */}
      {isMobile && (
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed top-4 left-4 z-50 p-3 bg-black text-white rounded-full shadow-lg md:hidden mobile-button"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      {/* Sidebar */}
      <div
        className={`${isMobile ? "fixed inset-y-0 left-0 z-40 transform transition-transform duration-300" : "relative"} ${isMobile && !sidebarOpen ? "-translate-x-full" : "translate-x-0"}`}
      >
        <Sidebar
          currentPage={currentPage}
          onPageChange={(page) => {
            setCurrentPage(page)
            if (isMobile) setSidebarOpen(false)
          }}
          isMobile={isMobile}
        />
      </div>

      {/* Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-30" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className={`flex-1 ${isMobile ? "mobile-padding" : "p-6"} ${isMobile ? "pt-20" : ""}`}>{renderPage()}</main>
    </div>
  )
}
