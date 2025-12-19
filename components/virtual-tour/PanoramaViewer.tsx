"use client"

import { Suspense, useEffect, useState, useRef, useMemo } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import * as THREE from "three"
import { HotspotComponent } from "./HotspotComponent"
import { useIsMobile } from "../../hooks/use-mobile"
import { usePanoramaMeshManager } from "../../hooks/use-panorama-mesh-manager"
import { useAssetLoader } from "../../hooks/use-asset-loader"

// Types defined inline since they're used across components
interface PanoramaData {
  id: string
  name: string
  url: string
  position: string
  target?: [number, number, number]  // Camera target position for this panorama (deprecated - use azimuth/polar)
  cameraPosition?: [number, number, number]  // Camera position for this panorama
  azimuth?: number  // Horizontal rotation angle in degrees (0-360)
  polar?: number    // Vertical rotation angle in degrees (-90 to 90)
}

interface Hotspot {
  id: string
  position: [number, number, number]
  targetPanoramaId: string
  label: string
  type: "navigation" | "product" | "link" | "gallery"
  scale?: number
  productName?: string
  imgUrl?: string
  productUrl?: string
  arViewUrl?: string
  qrcodeimageurl?: string
  linkUrl?: string
  galleryPath?: string
  galleryCount?: number
}

interface PanoramaViewerProps {
  panorama?: PanoramaData
  hotspots?: Hotspot[]
  onHotspotClick?: (hotspot: Hotspot) => void
  textureLoader?: THREE.TextureLoader
  isTransitioning?: boolean
  onCameraUpdate?: (data: {
    rotation: { azimuth: number; polar: number }
    position: { x: number; y: number; z: number }
  }) => void
}

// Camera Animation Component for zoom effect
function CameraAnimator({ isTransitioning, panorama }: { isTransitioning?: boolean, panorama?: PanoramaData }) {
  const { camera } = useThree()
  const zoomRef = useRef({ current: 1, target: 1, speed: 0.08 })
  const savedPosition = useRef<THREE.Vector3 | null>(null)
  const isMobile = useIsMobile()
  const baseZoom = isMobile ? 0.7 : 1
  const transitionZoom = isMobile ? 1.2 : 1.2
  
  useEffect(() => {
    if (isTransitioning) {
      // Save current camera position before zoom
      savedPosition.current = camera.position.clone()
      // Zoom in during transition
      zoomRef.current.target = transitionZoom
    } else {
      // Instantly snap back to base zoom when transition completes
      // (no animation, just set it)
      zoomRef.current.current = baseZoom
      zoomRef.current.target = baseZoom
      camera.zoom = baseZoom
      camera.updateProjectionMatrix()
    }
  }, [isTransitioning, camera, baseZoom, transitionZoom])

  useFrame(() => {
    // Smooth zoom animation
    zoomRef.current.current = THREE.MathUtils.lerp(
      zoomRef.current.current, 
      zoomRef.current.target, 
      zoomRef.current.speed
    )
    
    // Apply zoom to camera
    camera.zoom = zoomRef.current.current
    camera.updateProjectionMatrix()
    
    // Keep camera position stable during transition zoom
    if (isTransitioning && savedPosition.current) {
      camera.position.copy(savedPosition.current)
    }
  })

  return null
}

// Combined Camera Controller Component
function CameraController({ 
  panorama, 
  isTransitioning,
  controlsRef,
  onCameraUpdate
}: { 
  panorama?: PanoramaData
  isTransitioning?: boolean
  controlsRef: React.MutableRefObject<any>
  onCameraUpdate?: (data: {
    rotation: { azimuth: number; polar: number }
    position: { x: number; y: number; z: number }
  }) => void
}) {
  const { camera } = useThree()
  const isInitialLoadRef = useRef(true)
  const lastAppliedPanoramaRef = useRef<string | null>(null)
  const wasTransitioningRef = useRef(false)
  
  useEffect(() => {
    // Track transition state
    if (isTransitioning) {
      wasTransitioningRef.current = true
      return // Don't apply camera settings during transition
    }
    
    // Check if this is a new panorama we haven't applied settings to yet
    const isNewPanorama = panorama && lastAppliedPanoramaRef.current !== panorama.id
    
    // Determine if we should apply camera settings:
    // 1. Initial load (first panorama on app start)
    // 2. Transition just completed (for subsequent panorama switches)
    const isInitialLoad = isInitialLoadRef.current && isNewPanorama
    const transitionJustFinished = wasTransitioningRef.current && !isTransitioning && isNewPanorama
    
    if (panorama && controlsRef.current && (isInitialLoad || transitionJustFinished)) {
      const context = isInitialLoad ? 'initial load' : 'transition complete'
      console.log(`🎬 [CAMERA CONTROLLER] Applying camera settings for ${panorama.name} (${context})`)
      
      if (panorama.cameraPosition) {
        const [x, y, z] = panorama.cameraPosition
        camera.position.set(x, y, z)
        console.log(`📷 [CAMERA] Position set for ${panorama.name}: [${x}, ${y}, ${z}]`)
      }
      
      // Prefer azimuth/polar if available, otherwise fall back to target
      if (panorama.azimuth !== undefined && panorama.polar !== undefined) {
        // Convert azimuth and polar to target direction
        const azimuthRad = (panorama.azimuth * Math.PI) / 180
        const polarRad = (panorama.polar * Math.PI) / 180
        
        // Calculate direction vector from angles
        const direction = new THREE.Vector3(
          Math.cos(polarRad) * Math.cos(azimuthRad),
          Math.sin(polarRad),
          Math.cos(polarRad) * Math.sin(azimuthRad)
        )
        
        // Set target relative to camera position
        const targetPos = camera.position.clone().add(direction)
        controlsRef.current.target.copy(targetPos)
        controlsRef.current.update()
        console.log(`🎯 [ORBIT CONTROLS] Target set from angles for ${panorama.name}: Azimuth=${panorama.azimuth}°, Polar=${panorama.polar}°`)
      } else if (panorama.target) {
        // Fallback to legacy target system
        const [tx, ty, tz] = panorama.target
        controlsRef.current.target.set(tx, ty, tz)
        controlsRef.current.update()
        console.log(`🎯 [ORBIT CONTROLS] Target set for ${panorama.name}: [${tx}, ${ty}, ${tz}]`)
      }
      
      // Mark this panorama as applied and reset flags
      lastAppliedPanoramaRef.current = panorama.id
      wasTransitioningRef.current = false
      
      // Mark initial load as complete
      if (isInitialLoadRef.current) {
        isInitialLoadRef.current = false
      }
    }
  }, [panorama?.id, isTransitioning, camera, controlsRef])

  // Track camera rotation and position every frame
  useFrame(() => {
    if (!controlsRef.current || !onCameraUpdate) return

    // Calculate azimuth (horizontal angle) and polar (vertical angle)
    const target = controlsRef.current.target
    const position = camera.position

    // Calculate direction vector from camera to target
    const direction = new THREE.Vector3()
    direction.subVectors(target, position).normalize()

    // Calculate azimuth (angle in XZ plane, 0° = +X axis, 90° = +Z axis)
    const azimuth = Math.atan2(direction.z, direction.x) * (180 / Math.PI)

    // Calculate polar angle (angle from XZ plane, 0° = horizontal, 90° = straight up)
    const polar = Math.asin(direction.y) * (180 / Math.PI)

    onCameraUpdate({
      rotation: {
        azimuth: ((azimuth + 360) % 360), // Normalize to 0-360
        polar: polar
      },
      position: {
        x: position.x,
        y: position.y,
        z: position.z
      }
    })
  })

  return null
}



function VirtualTourScene({ 
  panorama, 
  hotspots, 
  onHotspotClick,
  textureLoader,
  isTransitioning,
  onCameraUpdate
}: { 
  panorama?: PanoramaData
  hotspots?: Hotspot[]
  onHotspotClick?: (hotspot: Hotspot) => void
  textureLoader?: THREE.TextureLoader
  isTransitioning?: boolean
  onCameraUpdate?: (data: {
    rotation: { azimuth: number; polar: number }
    position: { x: number; y: number; z: number }
  }) => void
}) {
  const { scene } = useThree()
  const controlsRef = useRef<any>(null)
  const lastPanoramaIdRef = useRef<string | null>(null)
  const sceneInitializedRef = useRef(false)
  const initialPanoramaShownRef = useRef(false)
  const isMobile = useIsMobile()

  // Slightly smoother controls on mobile
  const mobileDampingFactor = 0.1
  const mobileRotateSpeed = 0.4
  
  // Use the new panorama mesh manager
  const {
    showPanoramaMesh,
    addMeshesToScene,
    removeMeshesFromScene,
    isTransitioning: meshTransitioning
  } = usePanoramaMeshManager()
  
  // Check asset loading status
  const { isLoadingComplete } = useAssetLoader()

  // Initialize scene with all preloaded meshes
  useEffect(() => {
    if (!sceneInitializedRef.current && isLoadingComplete) {
      console.log(`🎬 [PANORAMA VIEWER] Assets loaded, initializing scene in background...`)
      addMeshesToScene(scene)
      sceneInitializedRef.current = true
    }

    // Cleanup on unmount
    return () => {
      if (sceneInitializedRef.current) {
        removeMeshesFromScene(scene)
        sceneInitializedRef.current = false
        initialPanoramaShownRef.current = false
      }
    }
  }, [scene, addMeshesToScene, removeMeshesFromScene, isLoadingComplete])

  // Show initial panorama when assets are loaded and scene is initialized
  useEffect(() => {
    if (panorama && sceneInitializedRef.current && isLoadingComplete && !initialPanoramaShownRef.current) {
      console.log(`🎬 [PANORAMA VIEWER] Showing initial panorama: ${panorama.name}`)
      initialPanoramaShownRef.current = true
      
      // Add small delay to ensure everything is ready
      const timeoutId = setTimeout(() => {
        showPanoramaMesh(panorama.id).then(success => {
          if (success) {
            lastPanoramaIdRef.current = panorama.id
            console.log(`✅ [PANORAMA VIEWER] Initial panorama loaded: ${panorama.name}`)
          } else {
            console.error(`❌ [PANORAMA VIEWER] Failed to load initial panorama: ${panorama.name}`)
            // Reset flag to allow retry
            initialPanoramaShownRef.current = false
          }
        })
      }, 100)
      
      return () => clearTimeout(timeoutId)
    }
  }, [panorama, isLoadingComplete, showPanoramaMesh])

  // Handle panorama switching using pre-created meshes
  useEffect(() => {
    if (!panorama || !sceneInitializedRef.current || !isLoadingComplete) {
      return // Skip if no panorama, scene not initialized, or assets not loaded
    }
    
    if (panorama.id === lastPanoramaIdRef.current) {
      return // Skip if same panorama
    }

    // Don't switch if this is the initial panorama being handled
    if (initialPanoramaShownRef.current && lastPanoramaIdRef.current === null) {
      console.log(`🔄 [PANORAMA VIEWER] Skipping switch - initial panorama in progress`)
      return
    }

    console.log(`🔄 [PANORAMA VIEWER] Attempting to switch from ${lastPanoramaIdRef.current} to ${panorama.id}`)
    lastPanoramaIdRef.current = panorama.id
    
    // Switch to the new panorama mesh instantly
    showPanoramaMesh(panorama.id).then(success => {
      if (success) {
        console.log(`✅ [PANORAMA VIEWER] Instantly switched to: ${panorama.name}`)
      } else {
        console.error(`❌ [PANORAMA VIEWER] Failed to switch to: ${panorama.name}`)
      }
    })
  }, [panorama?.id, showPanoramaMesh, isLoadingComplete])

  if (!panorama) return null

  // Memoize hotspots to prevent recreation
  const memoizedHotspots = useMemo(() => {
    return hotspots?.map((hotspot, index) => {
      // Determine if this hotspot should use custom icon and text
      const isInitialPanoramaHotspot = hotspot.label === "Enter Shop"
      // const isTargetingCenter = hotspot.targetPanoramaId === "panorama-center"
      const isTargetingCenter = false;
      const isLinkHotspot = hotspot.type === "link"
      const isGalleryHotspot = hotspot.type === "gallery"

      const shouldUseCustomIcon = isInitialPanoramaHotspot || isTargetingCenter || isLinkHotspot || isGalleryHotspot
      
      return (
        <HotspotComponent
          key={hotspot.id}
          position={hotspot.position}
          label={hotspot.label}
          type={hotspot.type}
          onClick={() => {
            onHotspotClick?.(hotspot)
          }}
          showText={isInitialPanoramaHotspot}
          useCustomIcon={shouldUseCustomIcon}
          isInitialPanorama={isInitialPanoramaHotspot}
          scale={hotspot.scale ?? 1}
        />
      )
    })
  }, [hotspots, onHotspotClick])

  return (
    <>
      {/* Camera Animation Controller */}
      <CameraAnimator isTransitioning={isTransitioning || meshTransitioning} panorama={panorama} />

      {/* Combined Camera Controller */}
      <CameraController panorama={panorama} isTransitioning={isTransitioning || meshTransitioning} controlsRef={controlsRef} onCameraUpdate={onCameraUpdate} />

      {/* Note: No skybox mesh needed - using pre-created panorama meshes from mesh manager */}

      {/* Hotspots */}
      {memoizedHotspots}

      {/* Controls */}
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={false}
        enableRotate={true}
        enableDamping={true}
        dampingFactor={isMobile ? mobileDampingFactor : 0.1}
        rotateSpeed={isMobile ? mobileRotateSpeed : 0.3}
        minDistance={1}
        maxDistance={100}
        makeDefault
      />

      {/* Lighting */}
      <ambientLight intensity={0.8} />
    </>
  )
}

export default function PanoramaViewer({ panorama, hotspots, onHotspotClick, textureLoader, isTransitioning, onCameraUpdate }: PanoramaViewerProps) {
  const isMobile = useIsMobile()
  const cameraConfig = useMemo(() => ({
    fov: 60,
    position: [0, 0, 0.1] as [number, number, number],
    zoom: isMobile ? 0.9 : 1
  }), [isMobile])

  return (
    <div className="w-full h-screen bg-gray-900">
      <Canvas camera={cameraConfig}>
        <Suspense fallback={null}>
          <VirtualTourScene 
            panorama={panorama} 
            hotspots={hotspots}
            onHotspotClick={onHotspotClick}
            textureLoader={textureLoader}
            isTransitioning={isTransitioning}
            onCameraUpdate={onCameraUpdate}
          />
        </Suspense>
      </Canvas>
    </div>
  )
} 