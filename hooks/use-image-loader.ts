"use client"

import { useState, useCallback, useRef, useEffect } from 'react'

interface ImageLoadState {
  [url: string]: 'loading' | 'loaded' | 'error'
}

// Global cache to track loaded images across hook instances
const globalImageCache = new Map<string, 'loading' | 'loaded' | 'error'>()
const globalImageElements = new Map<string, HTMLImageElement>()

export function useImageLoader() {
  const [imageStates, setImageStates] = useState<ImageLoadState>(() => {
    // Initialize with global cache
    const initialState: ImageLoadState = {}
    globalImageCache.forEach((state, url) => {
      initialState[url] = state
    })
    return initialState
  })
  
  const loadingQueue = useRef<Set<string>>(new Set())

  // Check if an image is loaded
  const isImageLoaded = useCallback((url: string): boolean => {
    if (!url) return false
    const state = globalImageCache.get(url) || imageStates[url]
    return state === 'loaded'
  }, [imageStates])

  // Check if an image is currently loading
  const isImageLoading = useCallback((url: string): boolean => {
    if (!url) return false
    const state = globalImageCache.get(url) || imageStates[url]
    return state === 'loading'
  }, [imageStates])

  // Check if an image failed to load
  const isImageError = useCallback((url: string): boolean => {
    if (!url) return false
    const state = globalImageCache.get(url) || imageStates[url]
    return state === 'error'
  }, [imageStates])

  // Load a single image
  const loadImage = useCallback((url: string): Promise<void> => {
    if (!url) return Promise.reject(new Error('No URL provided'))

    // Check if already loaded or loading
    const cachedState = globalImageCache.get(url)
    if (cachedState === 'loaded') {
      return Promise.resolve()
    }
    if (cachedState === 'loading' || loadingQueue.current.has(url)) {
      // Already loading, wait for it
      return new Promise((resolve, reject) => {
        const checkInterval = setInterval(() => {
          const state = globalImageCache.get(url)
          if (state === 'loaded') {
            clearInterval(checkInterval)
            resolve()
          } else if (state === 'error') {
            clearInterval(checkInterval)
            reject(new Error(`Failed to load image: ${url}`))
          }
        }, 100)
        
        // Timeout after 10 seconds
        setTimeout(() => {
          clearInterval(checkInterval)
          reject(new Error(`Timeout loading image: ${url}`))
        }, 10000)
      })
    }

    loadingQueue.current.add(url)
    
    // Update state to loading
    globalImageCache.set(url, 'loading')
    setImageStates(prev => ({ ...prev, [url]: 'loading' }))

    return new Promise((resolve, reject) => {
      const img = new Image()
      
      const onLoad = () => {
        loadingQueue.current.delete(url)
        globalImageCache.set(url, 'loaded')
        globalImageElements.set(url, img)
        setImageStates(prev => ({ ...prev, [url]: 'loaded' }))
        
        // Decode image for better performance
        if ('decode' in img) {
          img.decode()
            .then(() => resolve())
            .catch(() => resolve()) // Resolve even if decode fails
        } else {
          resolve()
        }
      }

      const onError = () => {
        loadingQueue.current.delete(url)
        globalImageCache.set(url, 'error')
        setImageStates(prev => ({ ...prev, [url]: 'error' }))
        console.warn(`Failed to load image: ${url}`)
        reject(new Error(`Failed to load image: ${url}`))
      }

      img.onload = onLoad
      img.onerror = onError
      img.crossOrigin = 'anonymous'
      img.src = url
    })
  }, [])

  // Load multiple images
  const loadImages = useCallback(async (urls: string[]): Promise<void> => {
    const uniqueUrls = [...new Set(urls.filter(url => url))]
    const promises = uniqueUrls.map(url => loadImage(url).catch(err => {
      console.warn(`Failed to load ${url}:`, err)
      // Don't reject, just log - we want to continue loading other images
    }))
    await Promise.all(promises)
  }, [loadImage])

  // Preload an image (fire and forget)
  const preloadImage = useCallback((url: string) => {
    if (!url) return
    loadImage(url).catch(() => {
      // Silently fail for preloading
    })
  }, [loadImage])

  // Get image URL or placeholder
  const getImageUrl = useCallback((url: string, placeholder?: string): string => {
    if (!url) return placeholder || ''
    const state = globalImageCache.get(url) || imageStates[url]
    
    // If not loaded and not loading, start loading it
    if (!state) {
      preloadImage(url)
    }
    
    // Return URL if loaded, otherwise placeholder
    return state === 'loaded' ? url : (placeholder || url)
  }, [imageStates, preloadImage])

  // Clear cache for an image (useful for retrying failed loads)
  const clearImageCache = useCallback((url: string) => {
    globalImageCache.delete(url)
    globalImageElements.delete(url)
    setImageStates(prev => {
      const newState = { ...prev }
      delete newState[url]
      return newState
    })
  }, [])

  // Retry loading a failed image
  const retryImage = useCallback((url: string): Promise<void> => {
    clearImageCache(url)
    return loadImage(url)
  }, [clearImageCache, loadImage])

  return {
    isImageLoaded,
    isImageLoading,
    isImageError,
    loadImage,
    loadImages,
    preloadImage,
    getImageUrl,
    clearImageCache,
    retryImage,
    imageStates
  }
}

