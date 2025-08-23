"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const { login, register } = useAuth()

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError("Please fill in all fields")
      return
    }

    setError("")
    setLoading(true)

    try {
      const success = isLogin ? await login(username.trim(), password) : await register(username.trim(), password)
      if (!success) {
        setError(isLogin ? "Invalid username or password" : "Username already exists")
      }
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/images/fluid-abstract-bg.png')",
        }}
      />

      <div className="absolute inset-0 bg-black/30" />

      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute w-96 h-96 bg-gradient-to-r from-white/10 to-gray-300/10 rounded-full blur-3xl animate-pulse top-10 left-10"></div>
        <div className="absolute w-80 h-80 bg-gradient-to-r from-white/5 to-gray-400/5 rounded-full blur-3xl animate-bounce bottom-20 right-10"></div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-300 p-6 md:p-8 transform transition-all duration-500 hover:scale-105">
          {/* Header */}
          <div className="text-center mb-6 md:mb-8">
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 bg-clip-text text-transparent mb-2">
              HueHive
            </h1>
            <p className="text-gray-600 font-medium text-sm md:text-base">Your Personal Virtual Wardrobe</p>
            <div className="w-16 h-1 bg-gradient-to-r from-gray-600 via-gray-800 to-gray-600 rounded-full mx-auto mt-4"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
            <div className="space-y-3 md:space-y-4">
              <div className="relative group">
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-12 md:h-14 px-4 md:px-6 rounded-xl border-2 border-gray-300 bg-gray-50 text-gray-800 placeholder-gray-500 font-medium transition-all duration-300 focus:outline-none focus:border-gray-600 focus:bg-white focus:shadow-lg ios-fix mobile-button"
                  required
                  disabled={loading}
                />
              </div>

              <div className="relative group">
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 md:h-14 px-4 md:px-6 rounded-xl border-2 border-gray-300 bg-gray-50 text-gray-800 placeholder-gray-500 font-medium transition-all duration-300 focus:outline-none focus:border-gray-600 focus:bg-white focus:shadow-lg ios-fix mobile-button"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-12 md:h-14 bg-black hover:bg-gray-800 text-white font-bold rounded-xl shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed mobile-button"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  {isLogin ? "Logging in..." : "Registering..."}
                </div>
              ) : isLogin ? (
                "Login"
              ) : (
                "Register"
              )}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin)
                  setError("")
                }}
                className="text-gray-600 hover:text-gray-800 font-medium transition-all duration-300 text-sm md:text-base"
                disabled={loading}
              >
                {isLogin ? "Need an account? Register here" : "Already have an account? Login here"}
              </button>
            </div>
          </form>

          {/* Footer */}
          <div className="mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-500">Organize • Recommend • Style</p>
          </div>
        </div>
      </div>
    </div>
  )
}
