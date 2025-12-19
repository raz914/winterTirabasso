"use client"

import { useCallback, useRef, useEffect, useState } from 'react'
import { useAssetLoader } from './use-asset-loader'
import * as THREE from 'three'

interface PanoramaMesh {
  id: string
  mesh: THREE.Mesh
  texture: THREE.Texture
  url: string
}

interface PanoramaMeshManagerState {
  currentVisibleMesh: PanoramaMesh | null
  isTransitioning: boolean
}

interface PanoramaMeshManagerActions {
  showPanoramaMesh: (panoramaId: string) => Promise<boolean>
  hidePanoramaMesh: (panoramaId: string) => void
  hideAllMeshes: () => void
  addMeshesToScene: (scene: THREE.Scene) => void
  removeMeshesFromScene: (scene: THREE.Scene) => void
  getAllPreloadedMeshes: () => PanoramaMesh[]
  getCurrentMesh: () => PanoramaMesh | null
}

export function usePanoramaMeshManager(): PanoramaMeshManagerState & PanoramaMeshManagerActions {
  const { getPreloadedPanoramaMesh, isLoadingComplete } = useAssetLoader()
  const currentMeshRef = useRef<PanoramaMesh | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const addedMeshesRef = useRef<Set<string>>(new Set())
  const lastRequestTimeRef = useRef<number>(0)
  const lastRequestIdRef = useRef<string>('')

  // Show a specific panorama mesh by ID with crossfade transition
  const showPanoramaMesh = useCallback(async (panoramaId: string): Promise<boolean> => {
    const now = Date.now()
    
    // Debounce rapid calls (prevent React Strict Mode double calls)
    if (panoramaId === lastRequestIdRef.current && now - lastRequestTimeRef.current < 200) {
      console.log(`🔄 [PANORAMA MESH] Debouncing duplicate request for ${panoramaId}`)
      return true // Return true to avoid error logs for legitimate duplicate calls
    }
    
    lastRequestTimeRef.current = now
    lastRequestIdRef.current = panoramaId

    if (isTransitioning) {
      console.warn(`⚠️ [PANORAMA MESH] Cannot switch to ${panoramaId} - transition in progress`)
      return false
    }

    // Check if assets are loaded
    if (!isLoadingComplete) {
      console.warn(`⚠️ [PANORAMA MESH] Assets not loaded yet, cannot show ${panoramaId}`)
      return false
    }

    const targetMesh = getPreloadedPanoramaMesh(panoramaId)
    if (!targetMesh) {
      console.error(`❌ [PANORAMA MESH] Mesh not found for panorama: ${panoramaId}`)
      console.log(`🔍 [PANORAMA MESH] Available meshes:`, getAllPreloadedMeshes().map(m => m.id))
      console.log(`🔍 [PANORAMA MESH] isLoadingComplete:`, isLoadingComplete)
      
      // Try alternative lookup by URL if ID lookup fails
      const allMeshes = getAllPreloadedMeshes()
      const meshByName = allMeshes.find(m => m.id.includes('outside') || m.url.includes('outside'))
      if (meshByName) {
        console.log(`🔄 [PANORAMA MESH] Found mesh by name search: ${meshByName.id}`)
        // Use the found mesh
        const foundMesh = meshByName
        try {
          setIsTransitioning(true)
          
          // Crossfade transition (fallback path)
          const oldMesh = currentMeshRef.current
          if (oldMesh) {
            await performCrossfade(oldMesh, foundMesh, setIsTransitioning)
          } else {
            // No old mesh, just show new one
            if (sceneRef.current && !addedMeshesRef.current.has(foundMesh.id)) {
              sceneRef.current.add(foundMesh.mesh)
              addedMeshesRef.current.add(foundMesh.id)
            }
            foundMesh.mesh.visible = true
            // Ensure material is fully opaque
            if (foundMesh.mesh.material && 'opacity' in foundMesh.mesh.material) {
              foundMesh.mesh.material.opacity = 1
              foundMesh.mesh.material.transparent = true
            }
            setIsTransitioning(false)
          }

          currentMeshRef.current = foundMesh
          console.log(`✅ [PANORAMA MESH] Switched to panorama via fallback: ${panoramaId}`)
          
          return true
        } catch (error) {
          console.error(`❌ [PANORAMA MESH] Error in fallback switch to ${panoramaId}:`, error)
          setIsTransitioning(false)
          return false
        }
      }
      
      return false
    }

    try {
      setIsTransitioning(true)
      
      // Add mesh to scene if not already added
      if (sceneRef.current && !addedMeshesRef.current.has(targetMesh.id)) {
        sceneRef.current.add(targetMesh.mesh)
        addedMeshesRef.current.add(targetMesh.id)
        console.log(`➕ [PANORAMA MESH] Added mesh to scene: ${targetMesh.id}`)
      }

      // Perform crossfade transition with zoom snap mid-crossfade
      const oldMesh = currentMeshRef.current
      if (oldMesh && oldMesh.id !== targetMesh.id) {
        console.log(`🎬 [PANORAMA MESH] Crossfading from ${oldMesh.id} to ${targetMesh.id}`)
        await performCrossfade(oldMesh, targetMesh, setIsTransitioning)
      } else {
        // First panorama or same panorama, just show it
        targetMesh.mesh.visible = true
        // Ensure material is fully opaque
        if (targetMesh.mesh.material && 'opacity' in targetMesh.mesh.material) {
          targetMesh.mesh.material.opacity = 1
          targetMesh.mesh.material.transparent = true
        }
        setIsTransitioning(false)
      }

      currentMeshRef.current = targetMesh
      console.log(`✅ [PANORAMA MESH] Switched to panorama: ${panoramaId}`)
      
      return true
    } catch (error) {
      console.error(`❌ [PANORAMA MESH] Error switching to ${panoramaId}:`, error)
      setIsTransitioning(false)
      return false
    }
  }, [getPreloadedPanoramaMesh, isLoadingComplete, isTransitioning])

  // Crossfade animation between two meshes with mid-transition zoom snap
  const performCrossfade = async (
    oldMesh: PanoramaMesh, 
    newMesh: PanoramaMesh,
    setTransitionState: (value: boolean) => void
  ): Promise<void> => {
    const duration = 600 // milliseconds
    const fps = 60
    const frames = Math.ceil((duration / 1000) * fps)
    const interval = duration / frames
    const midFrame = Math.floor(frames / 2) // Snap zoom at halfway point
    
    // Ensure both materials support transparency
    if (oldMesh.mesh.material && 'transparent' in oldMesh.mesh.material) {
      oldMesh.mesh.material.transparent = true
      oldMesh.mesh.material.opacity = 1
    }
    if (newMesh.mesh.material && 'transparent' in newMesh.mesh.material) {
      newMesh.mesh.material.transparent = true
      newMesh.mesh.material.opacity = 0
    }
    
    // Make both meshes visible
    oldMesh.mesh.visible = true
    newMesh.mesh.visible = true
    
    // Animate opacity over time
    for (let i = 0; i <= frames; i++) {
      await new Promise(resolve => setTimeout(resolve, interval))
      
      // Snap zoom back to base at midpoint
      if (i === midFrame) {
        setTransitionState(false)
        console.log(`⚡ [CROSSFADE] Snapping zoom back to base at midpoint`)
      }
      
      const progress = i / frames
      const easeProgress = easeInOutCubic(progress) // Smooth easing
      
      // Fade out old mesh
      if (oldMesh.mesh.material && 'opacity' in oldMesh.mesh.material) {
        oldMesh.mesh.material.opacity = 1 - easeProgress
        oldMesh.mesh.material.needsUpdate = true
      }
      
      // Fade in new mesh
      if (newMesh.mesh.material && 'opacity' in newMesh.mesh.material) {
        newMesh.mesh.material.opacity = easeProgress
        newMesh.mesh.material.needsUpdate = true
      }
    }
    
    // Ensure final states
    oldMesh.mesh.visible = false
    if (oldMesh.mesh.material && 'opacity' in oldMesh.mesh.material) {
      oldMesh.mesh.material.opacity = 1 // Reset for future use
    }
    
    newMesh.mesh.visible = true
    if (newMesh.mesh.material && 'opacity' in newMesh.mesh.material) {
      newMesh.mesh.material.opacity = 1
    }
  }

  // Easing function for smooth animation
  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  // Hide a specific panorama mesh
  const hidePanoramaMesh = useCallback((panoramaId: string) => {
    const mesh = getPreloadedPanoramaMesh(panoramaId)
    if (mesh) {
      mesh.mesh.visible = false
      if (currentMeshRef.current?.id === panoramaId) {
        currentMeshRef.current = null
      }
      console.log(`👁️ [PANORAMA MESH] Hidden mesh: ${panoramaId}`)
    }
  }, [getPreloadedPanoramaMesh])

  // Get all preloaded panorama meshes
  const getAllPreloadedMeshes = useCallback((): PanoramaMesh[] => {
    const meshes: PanoramaMesh[] = []
    
    // Panorama IDs that we expect to have meshes for
    const expectedPanoramaIds = [
      'panorama-outside',
      'panorama-entry', 
      'panorama-center',
      'panorama-left',
      'panorama-right',
      'panorama-far-right',
      'panorama-middle'
    ]
    
    expectedPanoramaIds.forEach(id => {
      const mesh = getPreloadedPanoramaMesh(id)
      if (mesh) {
        meshes.push(mesh)
      }
    })
    
    return meshes
  }, [getPreloadedPanoramaMesh])

  // Hide all panorama meshes
  const hideAllMeshes = useCallback(() => {
    const allMeshes = getAllPreloadedMeshes()
    allMeshes.forEach(meshData => {
      meshData.mesh.visible = false
    })
    currentMeshRef.current = null
    console.log(`👁️ [PANORAMA MESH] Hidden all meshes`)
  }, [getAllPreloadedMeshes])

  // Add all preloaded meshes to a Three.js scene
  const addMeshesToScene = useCallback((scene: THREE.Scene) => {
    if (!isLoadingComplete) {
      console.warn(`⚠️ [PANORAMA MESH] Cannot add meshes - assets still loading`)
      return
    }

    sceneRef.current = scene
    const allMeshes = getAllPreloadedMeshes()
    
    if (allMeshes.length === 0) {
      console.warn(`⚠️ [PANORAMA MESH] No preloaded meshes found!`)
      return
    }
    
    allMeshes.forEach(meshData => {
      if (!addedMeshesRef.current.has(meshData.id)) {
        scene.add(meshData.mesh)
        addedMeshesRef.current.add(meshData.id)
        console.log(`➕ [PANORAMA MESH] Added mesh to scene: ${meshData.id}`)
      }
    })
    
    console.log(`✅ [PANORAMA MESH] Added ${allMeshes.length} panorama meshes to scene`)
  }, [isLoadingComplete, getAllPreloadedMeshes])

  // Remove all meshes from scene (cleanup)
  const removeMeshesFromScene = useCallback((scene: THREE.Scene) => {
    const allMeshes = getAllPreloadedMeshes()
    
    allMeshes.forEach(meshData => {
      scene.remove(meshData.mesh)
      addedMeshesRef.current.delete(meshData.id)
    })
    
    sceneRef.current = null
    console.log(`➖ [PANORAMA MESH] Removed all panorama meshes from scene`)
  }, [getAllPreloadedMeshes])

  // Get current visible mesh
  const getCurrentMesh = useCallback(() => {
    return currentMeshRef.current
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (sceneRef.current) {
        removeMeshesFromScene(sceneRef.current)
      }
    }
  }, [removeMeshesFromScene])

  return {
    // State
    currentVisibleMesh: currentMeshRef.current,
    isTransitioning,
    
    // Actions
    showPanoramaMesh,
    hidePanoramaMesh,
    hideAllMeshes,
    addMeshesToScene,
    removeMeshesFromScene,
    getAllPreloadedMeshes,
    getCurrentMesh
  }
} 