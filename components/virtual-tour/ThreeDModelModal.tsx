"use client"

import { Suspense, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, OrbitControls, Environment } from '@react-three/drei'
import { Progress } from '@/components/ui/progress'
import * as THREE from 'three'

interface Product {
  id: string
  name: string
  image: string
  description: string
  price?: string
  modelUrl?: string
  is3D?: boolean
}

interface ThreeDModelProps {
  url: string
  onLoadProgress?: (progress: number) => void
  onLoadComplete?: () => void
}

// Enhanced 3D Model Component for modal view
function EnhancedModel({ url, onLoadProgress, onLoadComplete }: ThreeDModelProps) {
  const group = useRef<THREE.Group>(null!)
  const { scene, nodes, materials } = useGLTF(url, true)
  const clonedSceneRef = useRef<THREE.Object3D | null>(null)
  
  useEffect(() => {
    if (scene && onLoadComplete) {
      onLoadComplete()
    }
  }, [scene, onLoadComplete])

  // Clone and scale the model for modal view (to avoid affecting sidebar)
  useEffect(() => {
    if (scene && group.current) {
      // Clear previous cloned scene
      if (clonedSceneRef.current) {
        group.current.remove(clonedSceneRef.current)
      }
      
      // Clone the scene to avoid modifying the original
      const clonedScene = scene.clone()
      clonedSceneRef.current = clonedScene
      
      // Apply modal-specific transformations to cloned scene
      const box = new THREE.Box3().setFromObject(clonedScene)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const maxSize = Math.max(size.x, size.y, size.z)
      const scale = 8 / maxSize // Better scale calculation for modal view
      clonedScene.scale.setScalar(8)
      clonedScene.position.sub(center.multiplyScalar(8))
      
      // Add cloned scene to group
      group.current.add(clonedScene)
    }
    
    // Cleanup on unmount
    return () => {
      if (clonedSceneRef.current && group.current) {
        group.current.remove(clonedSceneRef.current)
        clonedSceneRef.current = null
      }
    }
  }, [scene])

  return <group ref={group} />
}

// Enhanced Loading Component
function EnhancedLoadingFallback({ progress }: { progress: number }) {
  return (
    <div className="flex flex-col items-center justify-center h-full space-y-6">
      <div className="relative">
        <div className="w-24 h-24 border-4 border-white/20 rounded-full"></div>
        <div className="absolute top-0 left-0 w-24 h-24 border-4 border-t-giorgio-green border-transparent rounded-full animate-spin"></div>
      </div>
      <div className="w-full max-w-md space-y-3">
        <Progress value={progress} className="h-3 bg-white/20" />
        <p className="text-white text-lg font-futura text-center">
          Loading 3D Model... {Math.round(progress)}%
        </p>
        <p className="text-white/70 text-sm font-futura text-center">
          Use mouse or touch to rotate • Scroll to zoom
        </p>
      </div>
    </div>
  )
}

interface ThreeDModelModalProps {
  isOpen: boolean
  onClose: () => void
  product: Product | null
}

export default function ThreeDModelModal({ 
  isOpen, 
  onClose, 
  product 
}: ThreeDModelModalProps) {
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasUserInteracted, setHasUserInteracted] = useState(false)
  const orbitControlsRef = useRef<any>(null)

  // Handle loading progress
  const handleLoadProgress = (progress: number) => {
    setLoadingProgress(progress)
  }

  // Handle load completion
  const handleLoadComplete = () => {
    setIsLoading(false)
    setLoadingProgress(100)
  }

  // Reset camera position
  const resetView = () => {
    if (orbitControlsRef.current) {
      orbitControlsRef.current.reset()
    }
  }

  // Reset state when product changes
  useEffect(() => {
    if (product?.modelUrl) {
      setIsLoading(true)
      setError(null)
      setLoadingProgress(0)
      setHasUserInteracted(false)
    }
  }, [product?.modelUrl])

  // Handle user interaction detection
  const handleUserInteraction = () => {
    if (!hasUserInteracted) {
      setHasUserInteracted(true)
    }
  }

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen || !product) return null

  return (
    <div className="fixed inset-0 z-[60] bg-giorgio-blue/95 backdrop-blur-md animate-in fade-in duration-300">
      {/* Full Screen Modal Container */}
      <div className="relative w-full h-full overflow-hidden">
        
        {/* Close Button - Top Right Corner */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-[70] w-12 h-12 p-2 rounded-full bg-black/50 backdrop-blur-sm border border-white/30 hover:bg-red-500/30 active:bg-red-500/30 transition-all duration-200 flex items-center justify-center shadow-lg"
        >
          <img
            src="/closeIcon.png"
            alt="Close"
            className="w-full h-full object-contain filter brightness-0 invert opacity-80"
          />
        </button>

        {/* Product Info Overlay - Top Left */}
        <div className="absolute top-4 left-4 z-[65] bg-black/50 backdrop-blur-sm rounded-lg p-4 max-w-xs">
          <h2 className="font-futura-bold text-xl sm:text-2xl md:text-3xl font-bold text-white">
            {product.name}
          </h2>
          {product.price && (
            <p className="font-futura text-lg sm:text-xl text-giorgio-green mt-1">
              {product.price}
            </p>
          )}
        </div>

        {/* Reset View Button - Top Center */}
        <button
          onClick={resetView}
          className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[65] px-4 py-2 bg-black/50 backdrop-blur-sm border border-white/30 rounded-lg text-white font-futura hover:bg-giorgio-green/30 active:bg-giorgio-green/30 transition-all duration-200 text-sm shadow-lg"
          disabled={isLoading}
        >
          Reset View
        </button>

        {/* 3D Viewer - Full Screen */}
        <div className="relative w-full h-full">
          {product.modelUrl ? (
            <>
              {isLoading && (
                <div className="absolute inset-0 z-10 bg-black/50 backdrop-blur-sm">
                  <EnhancedLoadingFallback progress={loadingProgress} />
                </div>
              )}
              
              <Canvas
                camera={{ position: [0, 0, 8], fov: 50 }}
                style={{ background: 'transparent' }}
                className="w-full h-full"
                onPointerDown={handleUserInteraction}
                onWheel={handleUserInteraction}
                onTouchStart={handleUserInteraction}
              >
                {/* Enhanced Lighting */}
                <ambientLight intensity={0.6} />
                <directionalLight position={[10, 10, 5]} intensity={0.8} />
                <directionalLight position={[-10, -10, -5]} intensity={0.4} />
                
                {/* Environment for realistic reflections */}
                <Environment 
  files="/hdr/studio.hdr"
  background={false}
/>
                
                {/* 3D Model */}
                <Suspense fallback={null}>
                  <EnhancedModel 
                    url={product.modelUrl} 
                    onLoadProgress={handleLoadProgress}
                    onLoadComplete={handleLoadComplete}
                  />
                </Suspense>
                
                {/* Enhanced Controls */}
                <OrbitControls 
                  ref={orbitControlsRef}
                  enableZoom={true}
                  enablePan={true}
                  enableRotate={true}
                  minDistance={3}

                  maxDistance={24}
                  autoRotate={false}
                  dampingFactor={0.05}
                  enableDamping={true}
                  rotateSpeed={1}
                  zoomSpeed={1.2}
                  panSpeed={0.8}
                  maxPolarAngle={Math.PI}
                  minPolarAngle={0}
                  onStart={handleUserInteraction}
                />
              </Canvas>
              
              {/* Animated Hand Icon Guide - Center */}
              {!isLoading && !hasUserInteracted && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[65]">
                  <div className="text-center bg-black/50 backdrop-blur-sm rounded-lg p-6 border border-white/20">
                    <div className="relative w-32 h-16 mx-auto mb-4 overflow-hidden">
                      <img
                        src="/tap.png"
                        alt="Touch to rotate"
                        className="absolute w-8 h-8 opacity-80"
                        style={{
                          top: '50%',
                          transform: 'translateY(-50%)',
                          animation: '2s infinite ease-in-out',
                          animationName: 'handSlide',
                          left: '0px'
                        }}
                      />
                      <style>{`
                        @keyframes handSlide {
                          0% { left: 0px; }
                          50% { left: calc(100% - 32px); }
                          100% { left: 0px; }
                        }
                      `}</style>
                    </div>
                    <p className="text-white text-lg font-futura font-semibold">
                      Touch & drag to rotate
                    </p>
                    <p className="text-white/70 text-sm font-futura mt-1">
                      Scroll to zoom • Tap to start
                    </p>
                  </div>
                </div>
              )}
              
              {/* Instructions Overlay - Bottom Right */}
              {/* {!isLoading && (
                <div className="absolute bottom-20 right-4 bg-black/50 backdrop-blur-sm rounded-lg p-3 space-y-1 hidden sm:block">
                  <p className="text-white text-sm font-futura">
                    🖱️ Click & drag to rotate
                  </p>
                  <p className="text-white text-sm font-futura">
                    📱 Touch & drag to rotate
                  </p>
                  <p className="text-white text-sm font-futura">
                    🔍 Scroll or pinch to zoom
                  </p>
                  <p className="text-white text-sm font-futura">
                    ⌨️ Press ESC to close
                  </p>
                </div>
              )} */}

              {/* Product Description Overlay - Bottom Center */}
              {/* {!isLoading && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 backdrop-blur-sm rounded-lg p-4 max-w-2xl mx-4">
                  <p className="text-white text-sm sm:text-base leading-relaxed font-futura text-center">
                    {product.description}
                  </p>
                </div>
              )} */}
            </>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-white/60" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
                  </svg>
                </div>
                <p className="text-white/60 text-lg font-futura">No 3D model available</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 