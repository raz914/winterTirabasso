"use client"

import { useState, useCallback } from "react"

export interface PanoramaData {
  id: string
  name: string
  url: string
  position: "main" | "center" | "left" | "right" | "forward"
  target?: [number, number, number]  // Camera target position for this panorama (deprecated - use azimuth/polar)
  cameraPosition?: [number, number, number]  // Camera position for this panorama
  azimuth?: number  // Horizontal rotation angle in degrees (0-360)
  polar?: number    // Vertical rotation angle in degrees (-90 to 90)
}

// Predefined panoramas using images from public/pics folder
const PREDEFINED_PANORAMAS: PanoramaData[] = [
  {
    id: "panorama-outside",
    name: "Outside View",
    url: "/pics/1stStart.webp",
    position: "main",
    // target: [1, 0, 0],  // Default forward view
    // cameraPosition: [0, 0, 0],  // Default camera position
    azimuth: 0.3,
    polar: -6.5,
    cameraPosition : [-0.98,0.16,-0.09]
  },
  {
    id: "panorama-entry",
    name: "Entry View",
    url: "/pics/2ndForward1.webp",
    position: "forward",
    azimuth: 359.2,  // Horizontal rotation in degrees
    polar: -22.3,    // Vertical rotation in degrees (negative = looking down)
    cameraPosition: [0.07, 0.38, 0.01],
  },
  {
    id: "panorama-center",
    name: "Center View",
    url: "/pics/3rdForwardRight.webp",
    position: "center",
    // target: [0, 0, 0],   // Centered view
    // cameraPosition: [-0.99, 0, -0.15],
    // 
      // Default camera position
    azimuth: 2.5,
    polar: -26.7,
    cameraPosition: [-0.89, 0.45, -0.04],
    },
  {
    id: "panorama-left",
    name: "Left View",
    url: "/pics/4thForwardLeft.webp",
    position: "left",
    // target: [0, 0, 1],   // Looking to the right from left position
    // cameraPosition: [2.07, -0.04, 1.08],  // User specified camera position
    azimuth: 355.1,
    polar: -40.3,
    cameraPosition: [-1.57, 1.34, 1.13],
  },
  {
    id: "panorama-right",
    name: "Right View",
    url: "/pics/5thRight.webp",
    position: "right",
    // target: [1, 0, 0],  // Looking to the left from right position
    // cameraPosition: [0.73, -0.00, -0.31],  // User specified camera position
    azimuth: 0.9,
    polar: -20.3,
    cameraPosition: [0.07, 0.36, -0.01],
  
  },
  {
    id: "panorama-far-right",
    name: "Far Right View",
    url: "/pics/6thRightForward.webp",
    position: "right",
    // target: [0, 0, -1],
    // cameraPosition: [0.73, -0.00, -0.45],
  azimuth: 13.2,
  polar:-11.1,
  cameraPosition: [-0.96, 0.19, -1.22],
  },
  {
    id: "panorama-middle",
    name: "Middle View",
    url: "/pics/7th.webp",
    position: "center",
    // target: [0, 0, 1],
    // cameraPosition: [0, 0, 0],
   azimuth: 359.0,
   polar: -33.3,
   cameraPosition: [-0.84,0.55,1.01]
  },
]

interface PanoramaManagerState {
  panoramas: PanoramaData[]
  currentPanorama: string
}

interface PanoramaManagerActions {
  setCurrentPanorama: (panoramaId: string) => void
  handleFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void
  updatePanoramaPosition: (id: string, position: PanoramaData["position"]) => void
  getCurrentPanorama: () => PanoramaData | undefined
  addPanorama: (panorama: PanoramaData) => void
  removePanorama: (id: string) => void
}

export function usePanoramaManager(): PanoramaManagerState & PanoramaManagerActions {
  const [panoramas, setPanoramas] = useState<PanoramaData[]>(PREDEFINED_PANORAMAS)
  const [currentPanorama, setCurrentPanoramaState] = useState<string>(PREDEFINED_PANORAMAS[0].id)

  // Enhanced setCurrentPanorama with logging and mesh pre-loading compatibility  
  const setCurrentPanorama = useCallback((panoramaId: string) => {
    // Find target panorama details
    const targetPanorama = panoramas.find(p => p.id === panoramaId)
    
    if (!targetPanorama) {
      console.error(`❌ [PANORAMA MANAGER] Target panorama not found: ${panoramaId}`)
      return
    }
    
    console.log(`🔄 [PANORAMA MANAGER] Switching to: ${targetPanorama.name} (${panoramaId})`)
    
    // Update state - mesh switching will be handled by PanoramaViewer
    setCurrentPanoramaState(panoramaId)
  }, [panoramas]) // Removed currentPanorama dependency to prevent re-renders

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files) return

    Array.from(files).forEach((file, index) => {
      if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file)
        const newPanorama: PanoramaData = {
          id: `panorama-${Date.now()}-${index}`,
          name: file.name.replace(/\.[^/.]+$/, ""),
          url: url,
          position: "main",
        }
        
        setPanoramas((prev) => [...prev, newPanorama])
      } else {
        console.warn(`⚠️ [PANORAMA MANAGER] Skipped non-image file: ${file.name}`)
      }
    })
  }

  const updatePanoramaPosition = (id: string, position: PanoramaData["position"]) => {
    setPanoramas((prev) => prev.map((p) => {
      if (p.id === id) {
        return { ...p, position }
      }
      return p
    }))
  }

  const getCurrentPanorama = useCallback(() => {
    const current = panoramas.find((p) => p.id === currentPanorama)
    
    if (!current) {
      console.warn(`⚠️ [PANORAMA MANAGER] Current panorama not found: ${currentPanorama}`)
    }
    
    return current
  }, [panoramas, currentPanorama]) // Keep both dependencies as they're necessary

  const addPanorama = (panorama: PanoramaData) => {
    setPanoramas((prev) => [...prev, panorama])
  }

  const removePanorama = (id: string) => {
    const panoramaToRemove = panoramas.find(p => p.id === id)
    
    setPanoramas((prev) => prev.filter((p) => p.id !== id))
    
    // If current panorama is being removed, switch to the first available one
    if (currentPanorama === id && panoramas.length > 1) {
      const remaining = panoramas.filter((p) => p.id !== id)
      if (remaining.length > 0) {
        setCurrentPanorama(remaining[0].id)
      }
    }
  }

  return {
    // State
    panoramas,
    currentPanorama,
    
    // Actions
    setCurrentPanorama,
    handleFileUpload,
    updatePanoramaPosition,
    getCurrentPanorama,
    addPanorama,
    removePanorama,
  }
} 