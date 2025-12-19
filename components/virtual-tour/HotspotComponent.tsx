"use client"

import { useRef, useState } from "react"
import { useFrame, useLoader, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { Html } from "@react-three/drei"

interface HotspotProps {
  position: [number, number, number]
  label: string
  type: "navigation" | "product" | "link" | "gallery"
  onClick: () => void
  showText?: boolean
  useCustomIcon?: boolean
  isInitialPanorama?: boolean
  // Base scale for the hotspot visual; animations apply on top of this
  scale?: number
}

export function HotspotComponent({ 
  position, 
  label, 
  type, 
  onClick, 
  showText = true, 
  useCustomIcon = false, 
  isInitialPanorama = false,
  scale = 1
}: HotspotProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const { camera } = useThree()
  
  // Load textures
  const plusTexture = useLoader(THREE.TextureLoader, '/plusIcon.png')
  const iconBtnTexture = useLoader(THREE.TextureLoader, '/iconBtn.png')
  const galleryTexture = useLoader(THREE.TextureLoader, '/gallery.png')

  // Animate the hotspot
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime
      
      if (useCustomIcon || type === "product") {
        // Custom icons and product hotspots - billboard effect (always face camera)
        meshRef.current.lookAt(camera.position)
        
        // Subtle scale animation
        const hoverScale = hovered ? 1.3 : 1
        const animated = hoverScale + Math.sin(time * 2) * 0.05
        meshRef.current.scale.setScalar(animated * scale)
      } else if (type === "navigation") {
        // Pulsing animation for navigation hotspots
        const pulseScale = 1 + Math.sin(time * 3) * 0.2
        const baseScale = hovered ? 1.4 : 1.2
        const finalScale = baseScale * pulseScale * scale
        meshRef.current.scale.setScalar(finalScale)
        
        // Slight rotation for visual appeal (in addition to the 90-degree base rotation)
        // meshRef.current.rotation.z = Math.PI / 2 + Math.sin(time * 0.5) * 0.1
      }
    }
  })

  return (
    <group position={position}>
      {/* Invisible clickable area for navigation hotspots - covers full circle */}
      {type === "navigation" && !useCustomIcon && (
        <mesh
          onClick={onClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0, -0.01]}
        >
          <circleGeometry args={[2.5, 32]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
      
      {/* 3D Hotspot */}
      <mesh
        ref={meshRef}
        onClick={type === "navigation" && !useCustomIcon ? undefined : onClick}
        onPointerOver={type === "navigation" && !useCustomIcon ? undefined : () => setHovered(true)}
        onPointerOut={type === "navigation" && !useCustomIcon ? undefined : () => setHovered(false)}
        rotation={type === "navigation" && !useCustomIcon ? [Math.PI / 2, 0, 0] : [0, 0, 0]}
      >
        {useCustomIcon ? (
          <>
            <planeGeometry args={[6, 6]} />
            <meshBasicMaterial
              map={type === "gallery" ? galleryTexture : iconBtnTexture}
              transparent
              opacity={hovered ? 1.0 : 0.9}
              alphaTest={0.1}
            />
          </>
        ) : type === "navigation" ? (
          <>
            {/* 2D Ring (doughnut) geometry for navigation hotspots */}
            <ringGeometry args={[1.5, 2.5, 16]} />
            <meshBasicMaterial
              color="#96a6c0"
              transparent
              opacity={hovered ? 0.9 : 0.8}
              side={THREE.DoubleSide}
            />
          </>
        ) : (
          <>
            {/* Plane with plus icon texture for product hotspots */}
            <planeGeometry args={[4, 4]} />
            <meshBasicMaterial
              map={plusTexture}
              transparent
              opacity={hovered ? 1.0 : 0.9}
              alphaTest={0.1}
            />
          </>
        )}
      </mesh>

      {/* Additional glow effect for navigation hotspots (not for custom icons) */}
      {type === "navigation" && !useCustomIcon && (
        <mesh 
          scale={[1.3, 1.3, 1.3]}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0.1, 0.01]}
        >
          <ringGeometry args={[1.5, 2.5, 16]} />
          <meshBasicMaterial
            color="gray"
            // transparent
            opacity={0.15}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Label - conditionally shown */}
      {showText && (
        <Html
                     position={[0, useCustomIcon ? 5 : 4, 0]}
          center
          distanceFactor={50}
          occlude={false}
        >
                     <div className={`bg-black bg-opacity-75 text-white px-4 py-3 rounded whitespace-nowrap transition-all duration-200 ${
             isInitialPanorama ? 'text-4xl font-bold' : 'text-sm'
           } ${
             hovered ? 'opacity-100 scale-110' : 'opacity-75'
           }`}>
            {label}
          </div>
        </Html>
      )}
    </group>
  )
} 