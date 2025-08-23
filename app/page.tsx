"use client"
import { AuthProvider } from "@/lib/auth-context"
import { WardrobeProvider } from "@/lib/wardrobe-context"
import LoginPage from "@/components/LoginPage"
import Dashboard from "@/components/Dashboard"
import { useAuth } from "@/lib/auth-context"

function AppContent() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading HueHive...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LoginPage />
  }

  return (
    <WardrobeProvider>
      <Dashboard />
    </WardrobeProvider>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
