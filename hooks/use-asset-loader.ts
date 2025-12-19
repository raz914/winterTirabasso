"use client"

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import * as THREE from 'three'

interface AssetLoaderState {
  isLoading: boolean
  progress: number
  loadedAssets: number
  totalAssets: number
  error: string | null
  backgroundProgress: number
  backgroundLoadedAssets: number
  backgroundTotalAssets: number
  isBackgroundLoading: boolean
  backgroundAssetsLoaded: boolean
}

// Enhanced interface for preloaded panorama meshes
interface PanoramaMesh {
  id: string
  mesh: THREE.Mesh
  texture: THREE.Texture
  url: string
}

// Detect if we're on a mobile device
const isMobile = () => {
  if (typeof window === 'undefined') return false
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
         window.innerWidth <= 768
}

// Detect if we're on iOS
const isIOS = () => {
  if (typeof window === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
}

// Define all assets that need to be preloaded
const HAT_IMAGE_PATHS = [
  '/hatPics/center/hat21.png',
  '/hatPics/center/hat22.png',
  '/hatPics/center/hat23.png',
  '/hatPics/center/hat24.png',
  '/hatPics/center/hat25.png',
  '/hatPics/center/hat26.png',
  '/hatPics/center/hat27.png',
  '/hatPics/center/hat28.png',
  '/hatPics/center/hat29.png',
  '/hatPics/entry/hat13.png',
  '/hatPics/entry/hat14.png',
  '/hatPics/entry/hat15.png',
  '/hatPics/entry/hat16.png',
  '/hatPics/entry/hat17.png',
  '/hatPics/entry/hat18.png',
  '/hatPics/entry/hat19.png',
  '/hatPics/entry/hat20.png',
  '/hatPics/farRight/hat4.png',
  '/hatPics/farRight/hat5.png',
  '/hatPics/farRight/hat6.png',
  '/hatPics/farRight/hat7.png',
  '/hatPics/farRight/hat8.png',
  '/hatPics/farRight/hat9.png',
  '/hatPics/farRight/hat10.png',
  '/hatPics/farRight/hat11.png',
  '/hatPics/farRight/hat12.png',
  '/hatPics/left/hat30.png',
  '/hatPics/left/hat31.png',
  '/hatPics/left/hat32.png',
  '/hatPics/left/hat33.png',
  '/hatPics/right/hat1.png',
  '/hatPics/right/hat2.png',
  '/hatPics/right/hat3.png'
]

const GALLERY_IMAGE_PATHS = [
  '/gallery/1.png',
  '/gallery/2.png',
  '/gallery/3.png',
  '/gallery/4.png',
  '/gallery/5.png'
]

const QR_CODE_PATHS = [
  '/Hatqr/hat1qr.png',
  '/Hatqr/hat2qr.png',
  '/Hatqr/hat3qr.png',
  '/Hatqr/hat4qr.png',
  '/Hatqr/hat5qr.png',
  '/Hatqr/hat6qr.png',
  '/Hatqr/hat7qr.png',
  '/Hatqr/hat8qr.png',
  '/Hatqr/hat9qr.png',
  '/Hatqr/hat10qr.png',
  '/Hatqr/hat11qr.png',
  '/Hatqr/hat12qr.png',
  '/Hatqr/hat13qr.png',
  '/Hatqr/hat14qr.png',
  '/Hatqr/hat15qr.png',
  '/Hatqr/hat16qr.png',
  '/Hatqr/hat17qr.png',
  '/Hatqr/hat18qr.png',
  '/Hatqr/hat19qr.png',
  '/Hatqr/hat20qr.png',
  '/Hatqr/hat21qr.png',
  '/Hatqr/hat22qr.png',
  '/Hatqr/hat23qr.png',
  '/Hatqr/hat24qr.png',
  '/Hatqr/hat25qr.png',
  '/Hatqr/hat26qr.png',
  '/Hatqr/hat27qr.png',
  '/Hatqr/hat28qr.png',
  '/Hatqr/hat29qr.png',
  '/Hatqr/hat30qr.png',
  '/Hatqr/hat31qr.png',
  '/Hatqr/hat32qr.png',
  '/Hatqr/hat33qr.png'
]

const ASSETS_TO_LOAD = {
  // Large panorama images (most critical for performance)
  panoramaImages: [
    '/pics/1stStart.webp',
    '/pics/2ndForward1.webp', 
    '/pics/3rdForwardRight.webp',
    '/pics/4thForwardLeft.webp',
    '/pics/5thRight.webp',
    '/pics/6thRightForward.webp',
    '/pics/7th.webp'
  ],
  // UI and product images - reduce for mobile
  images: [
    '/logo/logo.png',
    '/locationIcon.png',
    '/iconSpeaker.png',
    '/iconSpeakerMute.png',
    '/closeIcon.png',
    '/map.png',
    '/placeholder.webp',
    '/plusIcon.png',
    '/iconBtn.png',
    '/nextBtn.png'
  ],
  // Mobile gets fewer product images to reduce memory usage
  productImages: [
    // '/pics/seafood/1.png',
    // '/pics/seafood/2.png',
    // '/pics/seafood/3.png',
    // '/pics/seafood/4.png',
    // '/pics/seafood/5.png'
  ],
  // Full product images for desktop
  allProductImages: [
    // '/pics/seafood/1.png',
    // '/pics/seafood/2.png',
    // '/pics/seafood/3.png',
    // '/pics/seafood/4.png',
    // '/pics/seafood/5.png',
    // '/pics/seafood/6.png',
    // '/pics/seafood/filetto-di-cernia-scaled.webp',
    // '/pics/seafood/aragostella-scaled.webp',
    // '/pics/seafood/cannolicchi-scaled.webp'
  ],
  audio: [
    '/oceanSounds.mp3'
  ]
}

// Global state to prevent re-initialization
let globalTextureLoader: THREE.TextureLoader | null = null
let globalLoadingState: 'idle' | 'loading' | 'complete' | 'error' = 'idle'
let globalTextureCache = new Map<string, THREE.Texture>()
let globalPanoramaMeshCache = new Map<string, PanoramaMesh>() // New mesh cache

// Create or get the shared Three.js TextureLoader instance
const getTextureLoader = () => {
  if (!globalTextureLoader) {
    globalTextureLoader = new THREE.TextureLoader()
  }
  return globalTextureLoader
}

// Create a panorama sphere mesh with texture applied
const createPanoramaMesh = (texture: THREE.Texture, panoramaId: string, url: string): PanoramaMesh => {
  // Configure texture for panorama use (same as original implementation)
  texture.wrapS = THREE.RepeatWrapping
  texture.repeat.x = -1  // This flips the texture horizontally for correct panorama viewing
  texture.needsUpdate = true
  
  // Set proper color space for panorama textures
  texture.colorSpace = THREE.SRGBColorSpace
  // Remove flipY setting to use default (true) for correct orientation
  
  const geometry = new THREE.SphereGeometry(500, 60, 40)
  const material = new THREE.MeshBasicMaterial({ 
    map: texture, 
    side: THREE.BackSide,
    toneMapped: false  // Prevent tone mapping which can cause brightness issues
  })
  const mesh = new THREE.Mesh(geometry, material)
  
  // Initially hide the mesh
  mesh.visible = false
  mesh.name = `panorama-${panoramaId}`
  
  return {
    id: panoramaId,
    mesh,
    texture,
    url
  }
}

export function useAssetLoader() {
  const [state, setState] = useState<AssetLoaderState>(() => {
    const mobile = isMobile()
    const productImagesToLoad = mobile ? ASSETS_TO_LOAD.productImages : ASSETS_TO_LOAD.allProductImages
    
    // Critical assets: panoramas + UI + audio
    const criticalAssets = ASSETS_TO_LOAD.panoramaImages.length
      + ASSETS_TO_LOAD.images.length
      + ASSETS_TO_LOAD.audio.length
    
    // Background assets: product images
    const backgroundAssets = productImagesToLoad.length
      + HAT_IMAGE_PATHS.length
      + GALLERY_IMAGE_PATHS.length
      + QR_CODE_PATHS.length
    
    return {
      isLoading: globalLoadingState === 'loading' || globalLoadingState === 'idle',
      progress: globalLoadingState === 'complete' ? 100 : 0,
      loadedAssets: 0,
      totalAssets: criticalAssets,
      error: null,
      backgroundProgress: 0,
      backgroundLoadedAssets: 0,
      backgroundTotalAssets: backgroundAssets,
      isBackgroundLoading: false,
      backgroundAssetsLoaded: false
    }
  })

  // Use refs to prevent recreating functions
  const isLoadingRef = useRef(false)
  const hasInitializedRef = useRef(false)
  const isBackgroundLoadingRef = useRef(false)
  const hasBackgroundInitializedRef = useRef(false)

  // Memoize the texture loader
  const textureLoader = useMemo(() => getTextureLoader(), [])

  // Preload Three.js textures (most important for panoramas)
  const loadThreeTexture = useCallback((src: string): Promise<THREE.Texture> => {
    // Check cache first
    if (globalTextureCache.has(src)) {
      return Promise.resolve(globalTextureCache.get(src)!)
    }

    return new Promise((resolve, reject) => {
      const onLoad = (texture: THREE.Texture) => {
        // Note: Don't configure texture here - will be done in createPanoramaMesh
        // Just cache the raw texture
        
        // Reduce memory usage on mobile
        if (isMobile() && texture.image) {
          texture.minFilter = THREE.LinearFilter
          texture.generateMipmaps = false
        }
        
        // Cache the texture
        globalTextureCache.set(src, texture)
        resolve(texture)
      }

      const onError = (error: any) => {
        console.warn(`Failed to load texture: ${src}`, error)
        reject(new Error(`Failed to load texture: ${src}`))
      }

      // Add timeout for mobile devices
      const timeoutId = setTimeout(() => {
        onError(new Error('Texture loading timeout'))
      }, isIOS() ? 15000 : 10000) // Longer timeout for iOS

      textureLoader.load(
        src,
        (texture) => {
          clearTimeout(timeoutId)
          onLoad(texture)
        },
        undefined, // onProgress
        (error) => {
          clearTimeout(timeoutId)
          onError(error)
        }
      )
    })
  }, [textureLoader])

  // Preload regular images for DOM use
  const loadImage = useCallback((src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      
      const onLoad = () => {
        // Force decode for better performance
        if ('decode' in img) {
          img.decode().then(resolve).catch(resolve) // Resolve even if decode fails
        } else {
          resolve()
        }
      }

      const onError = () => {
        console.warn(`Failed to load image: ${src}`)
        reject(new Error(`Failed to load image: ${src}`))
      }

      // Add timeout
      const timeoutId = setTimeout(() => {
        onError()
      }, isIOS() ? 10000 : 8000)

      img.onload = () => {
        clearTimeout(timeoutId)
        onLoad()
      }
      img.onerror = () => {
        clearTimeout(timeoutId)
        onError()
      }
      
      // Set crossOrigin before src to prevent CORS issues
      img.crossOrigin = 'anonymous'
      img.src = src
    })
  }, [])

  // Preload audio with better mobile support
  const loadAudio = useCallback((src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      // Skip audio loading on iOS if user hasn't interacted yet
      if (isIOS()) {
        resolve()
        return
      }

      const audio = new Audio()
      
      const onCanPlay = () => {
        clearTimeout(timeoutId)
        resolve()
      }

      const onError = () => {
        clearTimeout(timeoutId)
        console.warn(`Failed to load audio: ${src}`)
        reject(new Error(`Failed to load audio: ${src}`))
      }

      const timeoutId = setTimeout(onError, 8000)

      audio.addEventListener('canplaythrough', onCanPlay, { once: true })
      audio.addEventListener('error', onError, { once: true })
      audio.preload = 'auto'
      audio.src = src
    })
  }, [])

  const updateProgress = useCallback((loadedCount: number, total: number) => {
    const progress = Math.round((loadedCount / total) * 100)
    setState(prev => ({
      ...prev,
      loadedAssets: loadedCount,
      progress
    }))
  }, [])

  const updateBackgroundProgress = useCallback((loadedCount: number, total: number) => {
    const progress = Math.round((loadedCount / total) * 100)
    setState(prev => ({
      ...prev,
      backgroundLoadedAssets: loadedCount,
      backgroundProgress: progress
    }))
  }, [])

  const loadAllAssets = useCallback(async () => {
    // Prevent multiple simultaneous loading attempts
    if (isLoadingRef.current || globalLoadingState === 'loading' || globalLoadingState === 'complete') {
      return
    }

    try {
      isLoadingRef.current = true
      globalLoadingState = 'loading'
      setState(prev => ({ ...prev, isLoading: true, error: null }))
      
      let loadedCount = 0
      const total = ASSETS_TO_LOAD.panoramaImages.length
        + ASSETS_TO_LOAD.images.length
        + ASSETS_TO_LOAD.audio.length

      console.log('🚀 [ASSET LOADER] Starting CRITICAL asset loading...')
      console.log(`📦 [ASSET LOADER] Loading ${total} critical assets (panoramas, UI, audio)`)

      // Mapping of panorama URLs to their actual IDs (matching panorama manager)
      const panoramaUrlToId: Record<string, string> = {
        '/pics/1stStart.webp': 'panorama-outside',
        '/pics/2ndForward1.webp': 'panorama-entry', 
        '/pics/3rdForwardRight.webp': 'panorama-center',
        '/pics/4thForwardLeft.webp': 'panorama-left', // Note: mapping is intentionally swapped in manager
        '/pics/5thRight.webp': 'panorama-right',
        '/pics/6thRightForward.webp': 'panorama-far-right',
        '/pics/7th.webp': 'panorama-middle'
      }

      // 1. Load panorama textures first (most critical for performance)
      for (const panoramaSrc of ASSETS_TO_LOAD.panoramaImages) {
        try {
          const texture = await loadThreeTexture(panoramaSrc)
          const panoramaId = panoramaUrlToId[panoramaSrc] || panoramaSrc.split('/').pop() || 'unknown'
          const panoramaMesh = createPanoramaMesh(texture, panoramaId, panoramaSrc)

          // Cache by both URL and ID for easy lookup
          globalPanoramaMeshCache.set(panoramaSrc, panoramaMesh)
          globalPanoramaMeshCache.set(panoramaId, panoramaMesh)

          console.log(`✅ [PANORAMA MESH] Pre-created panorama mesh for ${panoramaId} (${panoramaSrc})`)
          loadedCount++
          updateProgress(loadedCount, total)
        } catch (error) {
          console.warn(`❌ Failed to load panorama texture: ${panoramaSrc}`, error)
          loadedCount++ // Continue loading even if one fails
          updateProgress(loadedCount, total)
        }
      }

      // 2. Load UI images
      for (const imageSrc of ASSETS_TO_LOAD.images) {
        try {
          await loadImage(imageSrc)
          loadedCount++
          updateProgress(loadedCount, total)
        } catch (error) {
          console.warn(`❌ Failed to load image: ${imageSrc}`, error)
          loadedCount++ // Continue loading even if one fails
          updateProgress(loadedCount, total)
        }
      }

      // 3. Load audio files
      for (const audioSrc of ASSETS_TO_LOAD.audio) {
        try {
          await loadAudio(audioSrc)
          loadedCount++
          updateProgress(loadedCount, total)
        } catch (error) {
          console.warn(`❌ Failed to load audio: ${audioSrc}`, error)
          loadedCount++ // Continue loading even if one fails
          updateProgress(loadedCount, total)
        }
      }
      
      // Set progress to 100% but don't auto-complete loading
      setState(prev => ({
        ...prev,
        progress: 100
      }))

      globalLoadingState = 'complete'
      console.log('✅ [ASSET LOADER] Critical assets loaded successfully')
      console.log('💡 [ASSET LOADER] Background assets will load after first panorama is visible')

    } catch (error) {
      console.error('Critical asset loading error:', error)
      globalLoadingState = 'error'
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unknown loading error',
        isLoading: false
      }))
    } finally {
      isLoadingRef.current = false
    }
  }, [loadThreeTexture, loadImage, loadAudio, updateProgress])

  const loadBackgroundAssets = useCallback(async () => {
    // Prevent multiple simultaneous loading attempts
    if (isBackgroundLoadingRef.current || hasBackgroundInitializedRef.current) {
      console.log('⏭️ [BACKGROUND LOADER] Already loading or loaded, skipping')
      return
    }

    try {
      isBackgroundLoadingRef.current = true
      hasBackgroundInitializedRef.current = true
      setState(prev => ({ ...prev, isBackgroundLoading: true }))
      
      let loadedCount = 0
      const mobile = isMobile()
      const productImagesToLoad = mobile ? ASSETS_TO_LOAD.productImages : ASSETS_TO_LOAD.allProductImages
      const total = productImagesToLoad.length
        + HAT_IMAGE_PATHS.length
        + GALLERY_IMAGE_PATHS.length
        + QR_CODE_PATHS.length

      console.log('🚀 [BACKGROUND LOADER] Starting background asset loading...')
      console.log(`📦 [BACKGROUND LOADER] Loading ${total} product images in background`)

      // 1. Load product images (reduced set for mobile)
      for (const imageSrc of productImagesToLoad) {
        try {
          await loadImage(imageSrc)
          loadedCount++
          updateBackgroundProgress(loadedCount, total)
        } catch (error) {
          console.warn(`❌ Failed to load product image: ${imageSrc}`, error)
          loadedCount++ // Continue loading even if one fails
          updateBackgroundProgress(loadedCount, total)
        }
      }

      // 2. Load hat product images used in hotspots
      for (const imageSrc of HAT_IMAGE_PATHS) {
        try {
          await loadImage(imageSrc)
          loadedCount++
          updateBackgroundProgress(loadedCount, total)
        } catch (error) {
          console.warn(`❌ Failed to load hat image: ${imageSrc}`, error)
          loadedCount++
          updateBackgroundProgress(loadedCount, total)
        }
      }

      // 3. Load gallery images shown in carousel
      for (const imageSrc of GALLERY_IMAGE_PATHS) {
        try {
          await loadImage(imageSrc)
          loadedCount++
          updateBackgroundProgress(loadedCount, total)
        } catch (error) {
          console.warn(`❌ Failed to load gallery image: ${imageSrc}`, error)
          loadedCount++
          updateBackgroundProgress(loadedCount, total)
        }
      }

      // 4. Load QR code images used in hotspots
      for (const imageSrc of QR_CODE_PATHS) {
        try {
          await loadImage(imageSrc)
          loadedCount++
          updateBackgroundProgress(loadedCount, total)
        } catch (error) {
          console.warn(`❌ Failed to load QR code image: ${imageSrc}`, error)
          loadedCount++
          updateBackgroundProgress(loadedCount, total)
        }
      }
      
      setState(prev => ({
        ...prev,
        backgroundProgress: 100,
        backgroundAssetsLoaded: true,
        isBackgroundLoading: false
      }))

      console.log('✅ [BACKGROUND LOADER] All background assets loaded successfully')

    } catch (error) {
      console.error('Background asset loading error:', error)
      setState(prev => ({
        ...prev,
        isBackgroundLoading: false
      }))
    } finally {
      isBackgroundLoadingRef.current = false
    }
  }, [loadImage, updateBackgroundProgress])

  useEffect(() => {
    // Only run if not already initialized and not currently loading
    if (!hasInitializedRef.current && globalLoadingState === 'idle') {
      hasInitializedRef.current = true
      
      // Add a small delay to prevent hydration issues
      const timer = setTimeout(() => {
        loadAllAssets()
      }, 100)

      return () => clearTimeout(timer)
    } else if (globalLoadingState === 'complete') {
      // If already complete, update state immediately
      setState(prev => ({
        ...prev,
        isLoading: false,
        progress: 100
      }))
    }
  }, []) // Empty dependency array to prevent re-runs

  const completeLoading = useCallback(() => {
    setState(prev => ({
      ...prev,
      isLoading: false
    }))
  }, [])

  // Provide access to cached textures
  const getPreloadedTexture = useCallback((src: string): THREE.Texture | null => {
    return globalTextureCache.get(src) || null
  }, [])

  // Provide access to preloaded panorama meshes
  const getPreloadedPanoramaMesh = useCallback((src: string): PanoramaMesh | null => {
    return globalPanoramaMeshCache.get(src) || null
  }, [])

  const retry = useCallback(() => {
    globalLoadingState = 'idle'
    hasInitializedRef.current = false
    isLoadingRef.current = false
    globalTextureCache.clear()
    globalPanoramaMeshCache.clear() // Clear panorama mesh cache on retry
    loadAllAssets()
  }, [loadAllAssets])

  return {
    isLoading: state.isLoading,
    progress: state.progress,
    loadedAssets: state.loadedAssets,
    totalAssets: state.totalAssets,
    error: state.error,
    isLoadingComplete: state.progress === 100 && !state.error,
    retry,
    completeLoading,
    getPreloadedTexture,
    getPreloadedPanoramaMesh, // Export the new function
    textureLoader, // Export the shared texture loader
    isMobile: isMobile(),
    isIOS: isIOS(),
    // Background loading
    loadBackgroundAssets,
    isBackgroundLoading: state.isBackgroundLoading,
    backgroundProgress: state.backgroundProgress,
    backgroundLoadedAssets: state.backgroundLoadedAssets,
    backgroundTotalAssets: state.backgroundTotalAssets,
    backgroundAssetsLoaded: state.backgroundAssetsLoaded
  }
} 