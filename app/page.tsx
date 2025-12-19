"use client"

import React from "react"
import { useEffect, useRef, useState } from "react"

import PanoramaViewer from "@/components/virtual-tour/PanoramaViewer"
import ControlPanel from "@/components/virtual-tour/ControlPanel"
import NavigationPanel from "@/components/virtual-tour/NavigationPanel"
import ArrangementPanel from "@/components/virtual-tour/ArrangementPanel"
import ActionButtons from "@/components/virtual-tour/ActionButtons"
import RoomButtons from "@/components/virtual-tour/RoomButtons"
import Header from "@/components/virtual-tour/Header"
import MapPanel from "@/components/virtual-tour/MapPanel"
import ProductSidePanel from "@/components/virtual-tour/ProductSidePanel"
import ThreeDModelModal from "@/components/virtual-tour/ThreeDModelModal"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import HotspotControlPanel from "@/components/virtual-tour/HotspotControlPanel"
import { useHotspotManager } from "@/components/virtual-tour/HotspotManager"
import LoadingScreen from "@/components/virtual-tour/LoadingScreen"
import CameraInfoPanel from "@/components/virtual-tour/CameraInfoPanel"
import { usePanelState } from "@/hooks/use-panel-state"
import { usePanoramaManager } from "@/hooks/use-panorama-manager"
import { useAssetLoader } from "@/hooks/use-asset-loader"
import { useGLTF } from "@react-three/drei"
import FullscreenOnDoubleClick from "@/components/virtual-tour/FullscreenOnDoubleClick"
import { useImageLoader } from "@/hooks/use-image-loader"

// Product interface for 3D modal
interface Product {
  id: string
  name: string
  image: string
  description: string
  price?: string
  modelUrl?: string
  is3D?: boolean
  url?: string
}

// Error Boundary Component for handling uncaught errors
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Virtual Tour Error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-red-900 via-red-800 to-red-700 text-white">
          <div className="text-center space-y-4 px-4">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="text-red-200">Please refresh the page to try again</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-white text-red-900 rounded-lg font-semibold hover:bg-red-50 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default function VirtualTourApp() {
  // Global state to prevent re-initialization
  const isInitializedRef = useRef(false)
  const sceneLoadedRef = useRef(false)

  // Preload 3D pasta model in background immediately when app starts
  // useEffect(() => {
  //   if (!isInitializedRef.current) {
  //     useGLTF.preload('https://huggingface.co/datasets/razi914/splatcheck/resolve/main/pasta.glb')
  //     isInitializedRef.current = true
  //   }
  // }, [])

  // Asset loading with error handling
  const { 
    isLoading, 
    progress, 
    loadedAssets, 
    totalAssets, 
    error,
    isLoadingComplete,
    retry,
    completeLoading,
    textureLoader,
    isMobile,
    isIOS,
    loadBackgroundAssets,
    isBackgroundLoading,
    backgroundProgress,
    backgroundAssetsLoaded
  } = useAssetLoader()
  
  if (error) console.error(`   - Error: ${error}`)
  
  const [experienceStarted, setExperienceStarted] = useState(false)

  // Intro flow state
  const [showAudioPrompt, setShowAudioPrompt] = useState(false)
  const [showIntroVideo, setShowIntroVideo] = useState(false)
  const [consentedToAudio, setConsentedToAudio] = useState<boolean | null>(null)
  const [introVideoError, setIntroVideoError] = useState<string | null>(null)
  const INTRO_VIDEO_URL = "./video/winter.mp4"
  const [introFlowStarted, setIntroFlowStarted] = useState(false)

  // 3D Model Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [galleryImages, setGalleryImages] = useState<string[]>([])
  
  // Camera info state
  const [cameraInfo, setCameraInfo] = useState({
    rotation: { azimuth: 0, polar: 0 },
    position: { x: 0, y: 0, z: 0 }
  })
  
  // Image loader for gallery lazy loading
  const { isImageLoaded, isImageLoading, preloadImage } = useImageLoader()

  // Panel state management
  const {
    showArrangementPanel,
    showMapPanel,
    showHotspotPanel,
    showProductPanel,
    productPanelType,
    selectedHotspot,
    toggleArrangementPanel,
    toggleMapPanel,
    toggleHotspotPanel,
    openProductPanel,
    closeProductPanel,
    setShowMapPanel
  } = usePanelState()

  // Panorama management
  const { 
    panoramas, 
    currentPanorama, 
    setCurrentPanorama, 
    updatePanoramaPosition,
    getCurrentPanorama 
  } = usePanoramaManager()

  // Reset camera function
  const resetCamera = () => {
    const defaultPanorama = panoramas[0]?.id || "panorama-outside"
    
    // Simple reset by reloading the page or resetting to default panorama
    setCurrentPanorama(defaultPanorama)
  }

  // Hotspot management
  const hotspotManager = useHotspotManager({
    panoramas,
    currentPanorama,
    onPanoramaChange: (panoramaId: string) => {
      setCurrentPanorama(panoramaId)
    },
    onProductPanelOpen: (productType: string) => {
      openProductPanel(productType)
    },
    onGalleryOpen: (hotspot: any) => {
      const basePath = hotspot.galleryPath || "/gallery"
      const count = hotspot.galleryCount || 5
      const paths = Array.from({ length: count }, (_, i) => `${basePath}/${i + 1}.png`)
      setGalleryImages(paths)
      setGalleryOpen(true)
      
      // Preload first gallery image immediately
      if (paths.length > 0) {
        preloadImage(paths[0])
      }
    },
    showHotspotPanel,
    onToggleHotspotPanel: toggleHotspotPanel
  })

  // Handle uncaught promise errors globally
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.warn('🚨 [VIRTUAL TOUR APP] Unhandled promise rejection:', event.reason)
      event.preventDefault() // Prevent the error from being logged to console as uncaught
      
      // You can add additional error reporting here if needed
      if (event.reason?.message?.includes('message channel')) {
        // This is likely a browser extension issue, ignore it
        return
      }
    }

    const handleError = (event: ErrorEvent) => {
      console.warn('🚨 [VIRTUAL TOUR APP] Global error caught:', event.error)
      event.preventDefault()
    }

    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    window.addEventListener('error', handleError)

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      window.removeEventListener('error', handleError)
    }
  }, [])

  // Handle location click
  const handleLocationClick = () => {
    setShowMapPanel(true)
  }

  // Start experience flow: show audio prompt, then intro video, then panorama
  const handleStartExperience = () => {
    if (experienceStarted || sceneLoadedRef.current || introFlowStarted) return
    try {
      completeLoading()
      setIntroFlowStarted(true)
      setShowAudioPrompt(true)
    } catch (error) {
      console.error('🚨 [VIRTUAL TOUR APP] Start experience error:', error)
      completeLoading()
    }
  }

  const handleAudioConsent = (allowAudio: boolean) => {
    setShowAudioPrompt(false)
    setConsentedToAudio(allowAudio)
    setShowIntroVideo(true)
    setIntroVideoError(null)
    // Initialize scene in background while video plays
    sceneLoadedRef.current = true
    console.log('🎬 [VIRTUAL TOUR APP] Scene initialization triggered during video playback')
  }

  const finishIntroAndShowPanorama = () => {
    setShowIntroVideo(false)
    setExperienceStarted(true)
    // Don't set sceneLoadedRef here - it should already be set when video starts
    
    // Start loading background assets (product images) after intro
    console.log('🎬 [VIRTUAL TOUR APP] Starting background asset loading...')
    setTimeout(() => {
      loadBackgroundAssets()
    }, 1000) // Small delay to let panorama render first
  }

  // Auto-complete loading for mobile devices after a timeout
  useEffect(() => {
    if (progress >= 96 && !isLoadingComplete && !error && !experienceStarted && !sceneLoadedRef.current) {
      const timer = setTimeout(() => {
        handleStartExperience()
      }, isMobile ? 3000 : 5000) // Shorter timeout for mobile

      return () => clearTimeout(timer)
    }
  }, [progress, isLoadingComplete, error, experienceStarted, isMobile])

  // Show main content when scene should be loaded (including during video to allow background initialization)
  const shouldShowMainContent = !isLoading && (experienceStarted || sceneLoadedRef.current)
  const shouldShowUIElements = !isLoading && experienceStarted && !showIntroVideo

  // Trigger background loading when panorama becomes visible
  useEffect(() => {
    if (shouldShowMainContent && !sceneLoadedRef.current) {
      sceneLoadedRef.current = true
    }
    
    // Start background loading once panorama is visible
    if (shouldShowMainContent && experienceStarted && !showIntroVideo) {
      setTimeout(() => {
        loadBackgroundAssets()
      }, 500) // Small delay to prioritize panorama rendering
    }
  }, [shouldShowMainContent, experienceStarted, showIntroVideo, loadBackgroundAssets])

  return (
    <ErrorBoundary>
      <div className="relative w-full h-screen overflow-hidden bg-black">
        <FullscreenOnDoubleClick />

        {/* Loading Screen with enhanced error handling */}
        <LoadingScreen
          isLoading={isLoading && !sceneLoadedRef.current}
          progress={progress}
          loadedAssets={loadedAssets}
          totalAssets={totalAssets}
          error={error}
          isLoadingComplete={isLoadingComplete}
          onRetry={retry}
          onStartExperience={handleStartExperience}
        />

        {/* Audio Consent Modal */}
        {(!isLoading && showAudioPrompt) && (
          <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/80">
            <div className="bg-white rounded-md shadow-lg w-[320px] p-6 text-center">
              <h2 className="text-gray-900 text-lg font-semibold mb-4">Enable audio?</h2>
              <div className="flex items-center justify-center gap-3">
                <button onClick={() => handleAudioConsent(true)} className="px-5 py-2 bg-gray-900 text-white rounded-md">Yes</button>
                <button onClick={() => handleAudioConsent(false)} className="px-5 py-2 bg-gray-200 text-gray-900 rounded-md">No</button>
              </div>
            </div>
          </div>
        )}

        {/* Intro Video Overlay */}
        {(!isLoading && showIntroVideo) && (
          <div className="fixed inset-0 z-[9997] flex items-center justify-center bg-black">
            <video
              key={`intro-${INTRO_VIDEO_URL}`}
              className="w-full h-full object-contain"
              src={INTRO_VIDEO_URL}
              autoPlay
              controls={false}
              muted={!consentedToAudio}
              playsInline
              onEnded={finishIntroAndShowPanorama}
              onError={() => {
                setIntroVideoError('Video failed to load')
                finishIntroAndShowPanorama()
              }}
            />
            <button
              onClick={finishIntroAndShowPanorama}
              className="absolute top-4 right-4 px-4 py-2 bg-white/90 text-gray-900 rounded-md"
            >
              Skip
            </button>
          </div>
        )}

        {/* Transition Loading Indicator - Removed for elegant crossfade transition */}

        {/* Main App Content - Render when scene should be loaded (including during video for background init) */}
        {shouldShowMainContent && (
          <>
            {/* Always render PanoramaViewer to allow background scene initialization */}
            <div className={showIntroVideo ? "opacity-0 pointer-events-none" : ""}>
              <PanoramaViewer 
                panorama={getCurrentPanorama()} 
                hotspots={hotspotManager.getCurrentPanoramaWithHotspots()?.hotspots}
                onHotspotClick={hotspotManager.handleHotspotClick}
                textureLoader={textureLoader}
                isTransitioning={hotspotManager.isTransitioning}
                onCameraUpdate={setCameraInfo}
              />
            </div>

            {/* UI Elements - Only show when video is not playing */}
            {shouldShowUIElements && (
              <>
                <Header />

                {/* Room Buttons - Left Side */}
                {/* <RoomButtons 
                  onLocationClick={handleLocationClick}
                  onMuteToggle={handleMuteToggle}
                /> */}

                {/* Map Panel */}
                {/* <MapPanel
                  isOpen={showMapPanel}
                  onClose={() => setShowMapPanel(false)}
                /> */}

                {/* Product Side Panel */}
                <ProductSidePanel
                  isOpen={showProductPanel}
                  onClose={closeProductPanel}
                  selectedHotspot={selectedHotspot}
                />

              
                
                {/* { <div className="absolute top-4 right-4 z-40">
                    <HotspotControlPanel
                      currentPanoramaId={currentPanorama}
                      hotspots={hotspotManager.getCurrentPanoramaWithHotspots()?.hotspots || []}
                      panoramas={panoramas.map(p => ({
                        id: p.id,
                        name: p.name,
                        url: p.url,
                        position: p.position
                      }))}
                      onHotspotAdd={hotspotManager.addHotspotToPanorama}
                      onHotspotUpdate={hotspotManager.updateHotspot}
                      onHotspotDelete={hotspotManager.removeHotspot}
                    />
                  </div> } */}

                {/* Camera Info Panel */}
                {/* <CameraInfoPanel 
                  rotation={cameraInfo.rotation}
                  position={cameraInfo.position}
                  panoramaName={getCurrentPanorama()?.name}
                /> */}
 
                {/* 3D Model Modal - Outside side panel for full screen coverage */}
                <ThreeDModelModal
                  isOpen={modalOpen}
                  onClose={() => setModalOpen(false)}
                  product={selectedProduct}
                />

              {/* Gallery Modal */}
              {galleryOpen && (
                <div className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center">
                  <button
                    onClick={() => setGalleryOpen(false)}
                    className="absolute top-4 right-4 z-[80] w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors text-2xl"
                  >
                    ×
                  </button>
                  <div className="w-[90vw] max-w-4xl">
                    <Carousel className="w-full">
                      <CarouselContent>
                        {galleryImages.map((src, idx) => (
                          <CarouselItem 
                            key={idx} 
                            className="flex items-center justify-center"
                            onMouseEnter={() => {
                              // Preload next image on hover
                              if (idx + 1 < galleryImages.length) {
                                preloadImage(galleryImages[idx + 1])
                              }
                            }}
                          >
                            <div className="relative max-h-[80vh] w-full flex items-center justify-center">
                              {isImageLoading(src) ? (
                                <div className="w-full max-h-[80vh] aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg animate-pulse flex items-center justify-center">
                                  <div className="text-center">
                                    <div className="mx-auto mb-3 h-16 w-16 rounded-full border-4 border-gray-600 border-t-white animate-spin"></div>
                                    <div className="text-white text-sm">Loading image {idx + 1}...</div>
                                  </div>
                                </div>
                              ) : (
                                <img 
                                  src={src} 
                                  alt={`Gallery ${idx + 1}`} 
                                  className={`max-h-[80vh] object-contain rounded-lg transition-opacity duration-500 ${
                                    isImageLoaded(src) ? 'opacity-100' : 'opacity-0'
                                  }`}
                                  loading="lazy"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement
                                    target.style.display = 'none'
                                  }}
                                />
                              )}
                            </div>
                          </CarouselItem>
                        ))}
                      </CarouselContent>
                      <CarouselPrevious className="left-2" />
                      <CarouselNext className="right-2" />
                    </Carousel>
                  </div>
                </div>
              )}
              </>
            )}
          </>
        )}
      </div>
    </ErrorBoundary>
  )
} 