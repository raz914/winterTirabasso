"use client"

import { useEffect, useState } from "react"

import { useIsMobile } from "@/hooks/use-mobile"
import { useImageLoader } from "@/hooks/use-image-loader"

interface ProductSidePanelProps {
  isOpen: boolean
  onClose: () => void
  selectedHotspot?: any
}

export default function ProductSidePanel({ 
  isOpen, 
  onClose, 
  selectedHotspot
}: ProductSidePanelProps) {
  const isMobile = useIsMobile()
  const [isQRVisible, setIsQRVisible] = useState(false)
  const [isARIframeVisible, setIsARIframeVisible] = useState(false)
  const [isIframeLoading, setIsIframeLoading] = useState(true)
  
  // Image loading hook for lazy loading
  const { isImageLoaded, isImageLoading, preloadImage } = useImageLoader()

  useEffect(() => {
    setIsQRVisible(false)
    setIsARIframeVisible(false)
    setIsIframeLoading(true)
    
    // Preload product image and QR code when panel opens
    if (isOpen && selectedHotspot) {
      const productImage = selectedHotspot.imgUrl || '/placeholder.jpg'
      const qrImage = selectedHotspot.qrcodeimageurl || '/qrPlaceholder.png'
      
      if (productImage !== '/placeholder.jpg') {
        preloadImage(productImage)
      }
      if (qrImage !== '/qrPlaceholder.png') {
        preloadImage(qrImage)
      }
    }
  }, [selectedHotspot, isOpen, preloadImage])
  
  // If we have a selected hotspot, show single product view
  if (selectedHotspot) {
    const productName = selectedHotspot.productName || selectedHotspot.label || "Product"
    const productImage = selectedHotspot.imgUrl || '/placeholder.jpg'
    const productUrl = selectedHotspot.productUrl
    const arExperienceUrl = selectedHotspot.arViewUrl || "https://exquisite-selkie-a8865e.netlify.app/"
    const qrImage = selectedHotspot.qrcodeimageurl || '/qrPlaceholder.png'
    
    const handleViewInARClick = () => {
      if (isMobile) {
        // Show AR iframe instead of opening in new tab
        setIsARIframeVisible(true)
        setIsIframeLoading(true)
        return
      }

      setIsQRVisible(true)
    }

    const handleQRCodeClose = () => {
      setIsQRVisible(false)
    }

    const handleARIframeClose = () => {
      setIsARIframeVisible(false)
      setIsIframeLoading(true)
    }

    const handleIframeLoad = () => {
      setIsIframeLoading(false)
    }

    const renderQRCodeOverlay = () => (
      isQRVisible && (
        <div
          className="absolute inset-0 z-[60] flex items-center justify-center bg-gray-900/40 backdrop-blur-md p-4 md:p-6"
          onClick={handleQRCodeClose}
        >
          <div
            className="pointer-events-auto relative w-full max-w-xs rounded-2xl border border-white/30 bg-white/95 p-6 text-center shadow-[0_20px_48px_rgba(15,23,42,0.35)] transition-transform duration-300 ease-out md:max-w-sm"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={handleQRCodeClose}
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-900/5 text-xl text-gray-700 transition hover:bg-gray-900/10"
              aria-label="Close QR code"
            >
              &times;
            </button>
            <h3 className="mb-2 text-lg font-semibold text-gray-900 md:text-xl">
              Scan to view in AR
            </h3>
            <p className="mb-4 text-sm text-gray-600 md:text-base">
              Point your phone's camera at the code to launch the AR experience.
            </p>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              {isImageLoading(qrImage) ? (
                <div className="mx-auto w-full max-w-[220px] h-[220px] rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse flex items-center justify-center">
                  <div className="text-gray-400 text-sm">Loading QR...</div>
                </div>
              ) : (
                <img
                  src={qrImage}
                  alt={`QR code for ${productName}`}
                  className={`mx-auto w-full max-w-[220px] rounded-lg object-contain drop-shadow-sm transition-opacity duration-300 ${
                    isImageLoaded(qrImage) ? 'opacity-100' : 'opacity-0'
                  }`}
                  loading="lazy"
                  onError={(event) => {
                    const target = event.target as HTMLImageElement
                    if (target.src !== '/qrPlaceholder.png') {
                      target.src = '/qrPlaceholder.png'
                    }
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )
    )

    const renderARIframeOverlay = () => (
      isARIframeVisible && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-white">
          {/* Header with close button */}
          <div className="relative flex items-center justify-between bg-gray-900 px-4 py-3 shadow-lg">
            <h3 className="text-lg font-semibold text-white">
              AR Experience
            </h3>
            <button
              onClick={handleARIframeClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-2xl text-white transition hover:bg-white/20"
              aria-label="Close AR experience"
            >
              &times;
            </button>
          </div>

          {/* Loading bar */}
          {isIframeLoading && (
            <div className="relative h-1 w-full overflow-hidden bg-gray-200">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500">
                <div className="h-full w-full animate-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
              </div>
            </div>
          )}

          {/* Loading overlay */}
          {isIframeLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/90">
              <div className="text-center">
                <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500"></div>
                <p className="text-lg font-medium text-gray-700">Loading AR Experience...</p>
              </div>
            </div>
          )}

          {/* AR iframe */}
          <iframe
            src={arExperienceUrl}
            className="h-full w-full flex-1 border-0"
            title="AR Experience"
            onLoad={handleIframeLoad}
            allow="camera; gyroscope; accelerometer; xr-spatial-tracking"
          />
        </div>
      )
    )
    
    const handleWebsiteClick = () => {
      if (productUrl) {
        window.open(productUrl, 'www.tirabasso.com', 'noopener,noreferrer')
      }
    }

    if (isMobile) {
      // Mobile layout - compact bottom panel like in screenshot
      return (
        <>
          {/* AR iframe overlay - renders above everything */}
          {renderARIframeOverlay()}
          
          {/* Invisible overlay to close panel when clicking on panorama */}
          {isOpen && (
            <div
              className="fixed inset-0 bg-transparent z-40"
              onClick={onClose}
            />
          )}
          
          <div
            className={`fixed inset-x-0 bottom-0 w-full shadow-2xl transform transition-all duration-500 ease-in-out z-50 ${
              isOpen ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
            }`}
          >
          {renderQRCodeOverlay()}
          {/* Mobile: Compact whitish section with logo, close button, and product name */}
          <div className="bg-white/70 backdrop-blur-md">
            {/* Header with logo and close button */}
            <div className="p-3 relative flex justify-between items-center">
              {/* Tirabasso Logo */}
              <div className="flex items-center">
                <img
                  src="/logo/blackLogo.png"
                  alt="Tirabasso"
                  className="h-12 w-auto opacity-80"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                  }}
                />
              </div>
              <button
                onClick={onClose}
                className="relative w-8 h-8 rounded-full transition-colors flex items-center justify-center"
              >
                <span className="absolute inset-0 grid place-items-center text-2xl leading-none text-gray-700">&times;</span>
              </button>
            </div>

            {/* Product name - compact title */}
            <div className="px-4 pb-3">
              <h2 className="text-lg font-bold text-gray-900 text-center uppercase tracking-wide">
                {productName}
              </h2>
            </div>
          </div>

          {/* Mobile: Grey section with buttons */}
          <div className="bg-gray-600/70 backdrop-blur-sm">
            <div className="px-4 py-3 space-y-2">
              {/* AR button */}
              <button
                onClick={handleViewInARClick}
                className="w-full bg-white/90 border border-gray-300 rounded-lg p-2.5 flex items-center justify-center space-x-2 hover:bg-white transition-all duration-200"
              >
                <span className="text-gray-800 font-medium text-sm">
                  VIEW IN AR
                </span>
              </button>

              {/* Go to Website button */}
              <button
                onClick={handleWebsiteClick}
                disabled={!productUrl}
                className={`w-full rounded-lg p-2.5 text-white font-bold text-sm transition-all duration-200 ${
                  productUrl 
                    ? 'bg-orange-500 hover:bg-orange-600' 
                    : 'bg-orange-500 cursor-not-allowed'
                }`}
              >
                GO TO WEBSITE
              </button>
            </div>
          </div>
        </div>
        </>
      )
    }

    // Desktop layout - keeps the 70/30 split
    return (
      <>
        {/* Invisible overlay to close panel when clicking on panorama */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-transparent z-40"
            onClick={onClose}
          />
        )}
        
        <div
          className={`fixed top-0 right-0 h-full w-1/2 lg:w-1/3 xl:w-1/4 shadow-2xl transform transition-all duration-500 ease-in-out z-50 ${
            isOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
          }`}
        >
        {renderQRCodeOverlay()}
        {/* Top 70% - Whitish background section */}
        <div className="h-[70%] bg-white/70 backdrop-blur-md flex flex-col">
          {/* Header with logo and close button */}
          <div className="p-3 relative flex justify-between items-start">
            {/* Tirabasso Logo */}
            <div className="flex items-center mt-1">
              <img
                src="/logo/blackLogo.png"
                alt="Tirabasso"
                className="h-24 w-auto opacity-80"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                }}
              />
            </div>
            <button
              onClick={onClose}
              className="relative w-8 h-8 rounded-full transition-colors flex items-center justify-center"
            >
              <span className="absolute inset-0 grid place-items-center text-2xl leading-none text-gray-700">&times;</span>
            </button>
          </div>

          {/* Product content - main content area */}
          <div className="px-6 flex-1 flex flex-col overflow-y-auto">
            {/* Product image - large at top */}
            <div className="mb-4 flex-shrink-0">
              <div className="w-full h-60 rounded-lg flex items-center justify-center">
                {isImageLoading(productImage) ? (
                  <div className="w-full h-full rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse flex items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto mb-2 h-12 w-12 rounded-full border-4 border-gray-400 border-t-gray-600 animate-spin"></div>
                      <div className="text-gray-500 text-sm">Loading product...</div>
                    </div>
                  </div>
                ) : (
                  <img
                    src={productImage}
                    alt={productName}
                    className={`max-h-full max-w-full object-contain transition-opacity duration-500 ${
                      isImageLoaded(productImage) ? 'opacity-100' : 'opacity-0'
                    }`}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      if (target.src !== '/placeholder.jpg') {
                        target.src = '/placeholder.jpg'
                      }
                    }}
                  />
                )}
              </div>
            </div>

            {/* Product name - single prominent title */}
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center uppercase tracking-wide">
              {productName}
            </h2>
          </div>
        </div>

        {/* Bottom 30% - Grey section with buttons */}
        <div className="h-[30%] bg-gray-600/70 backdrop-blur-sm flex flex-col justify-center">
          <div className="px-6 py-4 space-y-3">
            {/* AR button */}
            <button
              onClick={handleViewInARClick}
              className="w-full bg-white/90 border border-gray-300 rounded-lg p-3 flex items-center justify-center space-x-2 hover:bg-white transition-all duration-200"
            >
              {/* QR icon - only show on desktop */}
              <div className="w-5 h-5 border border-gray-700 flex items-center justify-center rounded-sm">
                <div className="w-full h-full bg-gray-700 rounded-sm" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2'%3E%3Crect x='3' y='3' width='5' height='5'/%3E%3Crect x='16' y='3' width='5' height='5'/%3E%3Crect x='3' y='16' width='5' height='5'/%3E%3Cpath d='M21 16h-3a2 2 0 0 0-2 2v3'/%3E%3Cpath d='M21 21v.01'/%3E%3Cpath d='M12 7v3a2 2 0 0 1-2 2H7'/%3E%3Cpath d='M3 12h.01'/%3E%3Cpath d='M12 3h.01'/%3E%3Cpath d='M12 16v.01'/%3E%3Cpath d='M16 12h1'/%3E%3Cpath d='M21 12v.01'/%3E%3Cpath d='M12 21v-1'/%3E%3C/svg%3E")`,
                  backgroundSize: '70%',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'center'
                }} />
              </div>
              <span className="text-gray-800 font-medium text-sm">
                QR CODE IN AR
              </span>
            </button>

            {/* Go to Website button */}
            <button
              onClick={handleWebsiteClick}
              disabled={!productUrl}
              className={`w-full rounded-lg p-3 text-white font-bold text-base transition-all duration-200 ${
                productUrl 
                  ? 'bg-orange-500 hover:bg-orange-600' 
                  : 'bg-orange-500 cursor-not-allowed'
              }`}
            >
              GO TO WEBSITE
            </button>
          </div>
        </div>
      </div>
      </>
    )
  }
  return null
} 