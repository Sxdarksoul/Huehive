"use client"
import { useRef, useEffect, useState } from "react"
import { useWardrobe } from "@/lib/wardrobe-context"

export default function ARTryOnPage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isARActive, setIsARActive] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [showOverlay, setShowOverlay] = useState(true)
  const { recommendedOutfit } = useWardrobe()

  const startCamera = async () => {
    if (!recommendedOutfit || recommendedOutfit.length === 0) {
      setError("Please get an outfit recommendation first!")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      // Get camera stream - SIMPLE
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      })

      // Set video source - DIRECT
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        await videoRef.current.play()
        setStream(mediaStream)
        setIsARActive(true)
        setIsLoading(false)

        // Start AR rendering
        startRendering()
      } else {
        throw new Error("Video element not ready")
      }
    } catch (err: any) {
      console.error("Camera error:", err)
      setError(`Camera failed: ${err.message}`)
      setIsLoading(false)
    }
  }

  const startRendering = () => {
    const render = () => {
      if (!isARActive || !videoRef.current || !canvasRef.current) return

      const video = videoRef.current
      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")

      if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) {
        requestAnimationFrame(render)
        return
      }

      // Match canvas to video size
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      // Clear and draw video (mirrored)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.save()
      ctx.scale(-1, 1)
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height)
      ctx.restore()

      // Draw AR overlays
      if (showOverlay && recommendedOutfit) {
        drawClothingItems(ctx, canvas.width, canvas.height)
      }

      requestAnimationFrame(render)
    }
    requestAnimationFrame(render)
  }

  const drawClothingItems = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const centerX = width / 2
    const centerY = height / 2

    recommendedOutfit?.forEach((item) => {
      let x, y, w, h

      // Position items on body
      switch (item.category) {
        case "dress":
          x = centerX - 80
          y = centerY - 120
          w = 160
          h = 240
          break
        case "shirt":
          x = centerX - 70
          y = centerY - 100
          w = 140
          h = 120
          break
        case "pants":
          x = centerX - 60
          y = centerY + 20
          w = 120
          h = 160
          break
        case "shoes":
        case "heels":
          x = centerX - 40
          y = centerY + 180
          w = 80
          h = 40
          break
        case "bag":
          x = centerX + 120
          y = centerY - 40
          w = 60
          h = 80
          break
        case "necklace":
          x = centerX - 50
          y = centerY - 80
          w = 100
          h = 20
          break
        case "earrings":
          x = centerX - 90
          y = centerY - 120
          w = 20
          h = 20
          break
        case "bracelet":
          x = centerX - 110
          y = centerY - 20
          w = 40
          h = 20
          break
        case "watch":
          x = centerX - 100
          y = centerY - 30
          w = 30
          h = 30
          break
        default:
          return
      }

      // Get item color
      const getColor = (color: string) => {
        switch (color.toLowerCase()) {
          case "black":
            return "#000000"
          case "white":
            return "#ffffff"
          case "gray":
          case "grey":
            return "#808080"
          case "silver":
            return "#c0c0c0"
          default:
            return "#808080"
        }
      }

      const itemColor = getColor(item.color)

      // Draw item
      ctx.fillStyle = itemColor
      ctx.globalAlpha = 0.8
      ctx.fillRect(x, y, w, h)

      // Draw border
      ctx.globalAlpha = 1.0
      ctx.strokeStyle = "#ffffff"
      ctx.lineWidth = 3
      ctx.strokeRect(x, y, w, h)

      // Draw label
      ctx.fillStyle = "rgba(0, 0, 0, 0.9)"
      ctx.fillRect(x, y - 30, w, 30)
      ctx.fillStyle = "#ffffff"
      ctx.font = "bold 14px Arial"
      ctx.textAlign = "center"
      ctx.fillText(item.category.toUpperCase(), x + w / 2, y - 10)
    })
  }

  const stopCamera = () => {
    setIsARActive(false)
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setError("")
    setIsLoading(false)
  }

  const capturePhoto = () => {
    if (canvasRef.current) {
      const dataURL = canvasRef.current.toDataURL("image/png")
      const link = document.createElement("a")
      link.download = `huehive-ar-${Date.now()}.png`
      link.href = dataURL
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [stream])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">AR Virtual Try-On</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-900/80 border border-red-500 rounded-lg text-red-200">
            <p className="font-bold">Error: {error}</p>
            <button
              onClick={() => setError("")}
              className="mt-2 px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg text-sm"
            >
              Dismiss
            </button>
          </div>
        )}

        {!isARActive ? (
          <div className="text-center">
            <div className="bg-gray-900/90 rounded-3xl p-8 shadow-2xl border border-gray-700 max-w-lg mx-auto">
              <div className="text-6xl mb-6">📱</div>
              <h2 className="text-3xl font-bold text-white mb-4">AR Try-On Studio</h2>

              {recommendedOutfit && recommendedOutfit.length > 0 ? (
                <div className="mb-6">
                  <p className="text-green-400 mb-4 text-lg">
                    ✅ {recommendedOutfit.length} items ready for virtual try-on
                  </p>
                  <div className="bg-black/50 rounded-lg p-4 mb-6 border border-gray-700">
                    <h3 className="font-bold text-white mb-3">Your Outfit:</h3>
                    {recommendedOutfit.map((item, index) => (
                      <div key={index} className="text-gray-300 capitalize mb-1 text-sm">
                        • <span className="font-medium">{item.category}</span>:{" "}
                        <span className="text-gray-100">{item.color}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mb-6">
                  <p className="text-red-400 mb-4 text-lg">❌ No outfit selected for AR try-on</p>
                  <p className="text-gray-500 text-sm">Go to "Get Recommendation" to select an outfit first</p>
                </div>
              )}

              <button
                onClick={startCamera}
                disabled={!recommendedOutfit || recommendedOutfit.length === 0 || isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-full text-xl shadow-2xl transition-all duration-300 hover:scale-105 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                    Starting Camera...
                  </div>
                ) : (
                  "🎯 Start Live AR Camera"
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* AR Display */}
            <div className="relative bg-black rounded-2xl overflow-hidden shadow-2xl border border-gray-700">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-auto max-h-[70vh] object-contain"
                style={{ transform: "scaleX(-1)", display: showOverlay ? "none" : "block" }}
              />
              <canvas
                ref={canvasRef}
                className="w-full h-auto max-h-[70vh] object-contain"
                style={{ display: showOverlay ? "block" : "none" }}
              />

              {/* Status Overlays */}
              <div className="absolute top-4 left-4 bg-green-600 text-white px-4 py-2 rounded-full font-bold text-sm animate-pulse">
                🔴 LIVE AR
              </div>

              <div className="absolute top-4 right-4 bg-black/90 text-white p-4 rounded-lg max-w-xs border border-gray-700">
                <h3 className="font-bold mb-2 text-gray-300 text-sm">Current Outfit:</h3>
                {recommendedOutfit?.map((item, index) => (
                  <div key={index} className="text-xs capitalize">
                    • {item.category}: <span className="text-gray-100">{item.color}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-4 flex-wrap">
              <button
                onClick={() => setShowOverlay(!showOverlay)}
                className={`px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 hover:scale-105 ${
                  showOverlay
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-gray-600 hover:bg-gray-700 text-white"
                }`}
              >
                {showOverlay ? "✅ AR ON" : "👕 Show AR"}
              </button>

              <button
                onClick={capturePhoto}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 hover:scale-105 shadow-lg"
              >
                📸 Capture
              </button>

              <button
                onClick={stopCamera}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 hover:scale-105 shadow-lg"
              >
                ⏹️ Stop
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
