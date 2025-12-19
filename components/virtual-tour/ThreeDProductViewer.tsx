"use client"

import { Suspense, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, OrbitControls, Environment } from '@react-three/drei'
import { Progress } from '@/components/ui/progress'
import * as THREE from 'three'

interface ThreeDModelProps {
  url: string
  onLoadProgress?: (progress: number) => void
  onLoadComplete?: () => void
}

// 3D Model Component
function Model({ url, onLoadProgress, onLoadComplete }: ThreeDModelProps) {
  const group = useRef<THREE.Group>(null!)
  const { scene, nodes, materials } = useGLTF(url, true)
  
  // Auto-rotate the model
  useFrame((state, delta) => {
    if (group.current) {
      // group.current.rotation.y += delta * 0.5
    }
  })

  useEffect(() => {
    if (scene && onLoadComplete) {
      onLoadComplete()
    }
  }, [scene, onLoadComplete])

  // Scale and center the model
  useEffect(() => {
    if (scene) {
      const box = new THREE.Box3().setFromObject(scene)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
             // const maxSize = Math.max(size.x, size.y, size.z)
       // const scale = 12 / maxSize
       const scale = 10
       scene.scale.setScalar(scale)
      scene.position.sub(center.multiplyScalar(scale))
    }
  }, [scene])

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  )
}

// Loading Fallback Component
function LoadingFallback({ progress }: { progress: number }) {
  return (
    <div className="flex flex-col items-center justify-center h-full space-y-4">
      <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
      <div className="w-full max-w-xs">
        <Progress value={progress} className="h-2 bg-white/20" />
        <p className="text-white text-sm mt-2 text-center">Loading 3D Model... {Math.round(progress)}%</p>
      </div>
    </div>
  )
}

interface ThreeDProductViewerProps {
  modelUrl?: string
  className?: string
}

export default function ThreeDProductViewer({ 
  modelUrl = "", 
  className = "" 
}: ThreeDProductViewerProps) {
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Handle loading progress
  const handleLoadProgress = (progress: number) => {
    setLoadingProgress(progress)
  }

  // Handle load completion
  const handleLoadComplete = () => {
    setIsLoading(false)
    setLoadingProgress(100)
  }

  // Handle loading errors
  const handleError = (error: Error) => {
    console.error('3D Model loading error:', error)
    setError('Failed to load 3D model')
    setIsLoading(false)
  }

  // Reset state when model URL changes
  useEffect(() => {
    if (modelUrl) {
      setIsLoading(true)
      setError(null)
      setLoadingProgress(0)
    }
  }, [modelUrl])

  // Show placeholder if no model URL provided
  if (!modelUrl) {
    return (
      <div className={`bg-white/10 rounded-md flex items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-white/60" fill="currentColor" viewBox="0 0 20 20">
              <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
            </svg>
          </div>
          <p className="text-white/60 text-sm">No 3D model available</p>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className={`bg-red-500/20 rounded-md flex items-center justify-center ${className}`}>
        <div className="text-center p-4">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-500/30 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-300" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-md overflow-hidden ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 z-10 bg-black/50 backdrop-blur-sm">
          <LoadingFallback progress={loadingProgress} />
        </div>
      )}
      
      <Canvas
        camera={{ position: [0, 0, 7], fov: 50 }}
        style={{ background: 'transparent' }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.4} />
       
        
        {/* Environment for realistic reflections */}
    {/* Environment for realistic reflections */}
<Environment 
  files="/hdr/studio.hdr"
  background={false}
/>
        
        {/* 3D Model */}
        <Suspense fallback={null}>
          <Model 
            url={modelUrl} 
            onLoadProgress={handleLoadProgress}
            onLoadComplete={handleLoadComplete}
          />
        </Suspense>
        
        {/* Controls */}
        <OrbitControls 
          enableZoom={true}
          enablePan={false}
          minDistance={8}
          maxDistance={11}
          autoRotate={true}
          dampingFactor={0.05}
        />
      </Canvas>
      
      {/* 3D Icon Overlay */}
      <div className="absolute top-2 left-2 z-20">
        <div className="bg-black/50 backdrop-blur-sm rounded-full p-2">
          <img src="/3DIcon.png" alt="3D" className="w-4 h-4 opacity-80" />
        </div>
      </div>
    </div>
  )
}

// Preload the pasta model in background when component loads
// useGLTF.preload('https://huggingface.co/datasets/razi914/splatcheck/resolve/main/pasta.glb') 