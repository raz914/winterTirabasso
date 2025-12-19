"use client"

import { useState, useCallback } from "react"
import * as THREE from "three"

interface Hotspot {
  id: string
  position: [number, number, number]
  targetPanoramaId: string
  label: string
  type: "navigation" | "product" | "link" | "gallery"
  // Optional uniform scale multiplier for the hotspot visual
  scale?: number
  // Only for product hotspots: human-friendly product name
  productName?: string
  // Only for product hotspots: image URL to display in product UI
  imgUrl?: string
  // Only for product hotspots: website URL for product CTA
  productUrl?: string
  // Only for product hotspots: AR view URL
  arViewUrl?: string
  // Only for product hotspots: QR code image URL
  qrcodeimageurl?: string
  // Only for link hotspots: external URL to open
  linkUrl?: string
  // Only for gallery hotspots: path to images folder under public (e.g. "/gallery")
  galleryPath?: string
  // Only for gallery hotspots: number of images named 1.png..N.png
  galleryCount?: number
}

interface PanoramaWithHotspots {
  id: string
  name: string
  url: string
  position: string
  target?: [number, number, number]  // Camera target position for this panorama
  cameraPosition?: [number, number, number]  // Camera position for this panorama
  hotspots: Hotspot[]
}

// Predefined panoramas mapping for URL lookup
const PREDEFINED_PANORAMAS_MAP: Record<string, string> = {
  "panorama-outside": "/pics/1stStart.webp",
  "panorama-entry": "/pics/2ndForward1.webp", 
  "panorama-center": "/pics/3rdForwardRight.webp",
  "panorama-left": "/pics/4thForwardLeft.webp",
  "panorama-right": "/pics/5thRight.webp",
  "panorama-far-right": "/pics/6thRightForward.webp",
  "panorama-middle": "/pics/7th.webp",
}

export function usePanoramaHotspots() {
  const [panoramasWithHotspots, setPanoramasWithHotspots] = useState<PanoramaWithHotspots[]>([])
  const [isTransitioning, setIsTransitioning] = useState(false)

  const addHotspotToPanorama = useCallback((panoramaId: string, hotspot: Omit<Hotspot, "id">) => {
    const newHotspot: Hotspot = {
      ...hotspot,
      id: `hotspot-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      // Ensure scale has a sensible default if not provided
      scale: hotspot.scale ?? 1,
    }

    setPanoramasWithHotspots((prev) =>
      prev.map((panorama) =>
        panorama.id === panoramaId ? { ...panorama, hotspots: [...panorama.hotspots, newHotspot] } : panorama,
      ),
    )

    return newHotspot.id
  }, [])

  const removeHotspot = useCallback((panoramaId: string, hotspotId: string) => {
    setPanoramasWithHotspots((prev) =>
      prev.map((panorama) =>
        panorama.id === panoramaId
          ? { ...panorama, hotspots: panorama.hotspots.filter((h) => h.id !== hotspotId) }
          : panorama,
      ),
    )
  }, [])

  const updateHotspot = useCallback((panoramaId: string, hotspotId: string, updates: Partial<Omit<Hotspot, "id">>) => {
    setPanoramasWithHotspots((prev) =>
      prev.map((panorama) =>
        panorama.id === panoramaId
          ? {
              ...panorama,
              hotspots: panorama.hotspots.map((hotspot) =>
                hotspot.id === hotspotId ? { ...hotspot, ...updates } : hotspot,
              ),
            }
          : panorama,
      ),
    )
  }, [])

  const initializePanorama = useCallback((panorama: { id: string; name: string; url: string; position: string; target?: [number, number, number]; cameraPosition?: [number, number, number] }) => {
    setPanoramasWithHotspots((prev) => {
      const exists = prev.find((p) => p.id === panorama.id)
      if (exists) {
        return prev
      }

      return [...prev, { ...panorama, hotspots: [] }]
    })
  }, [])

  const handleTransition = useCallback(async (targetPanoramaId: string) => {
    // Note: Transition state is now managed by the mesh manager
    // No need to set isTransitioning here as the mesh manager handles it

    try {
      // Validate target panorama
      const targetUrl = PREDEFINED_PANORAMAS_MAP[targetPanoramaId]
      
      if (!targetUrl) {
        console.error(`❌ [TRANSITION ERROR] No URL found for panorama: ${targetPanoramaId}`)
        return
      }

      // The mesh manager will handle the entire transition state and timing
      console.log(`🔄 [TRANSITION] Starting transition to ${targetPanoramaId}`)

    } catch (error) {
      console.error(`❌ [TRANSITION FAILED] Failed to transition to ${targetPanoramaId}:`, error)
    }
  }, []) // No dependencies needed

  return {
    panoramasWithHotspots,
    isTransitioning,
    addHotspotToPanorama,
    removeHotspot,
    updateHotspot,
    initializePanorama,
    handleTransition,
  }
} 