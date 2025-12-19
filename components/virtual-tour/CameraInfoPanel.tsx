"use client"

import React from "react"

interface CameraInfoPanelProps {
  rotation: {
    azimuth: number  // Horizontal rotation in degrees
    polar: number    // Vertical rotation in degrees
  }
  position: {
    x: number
    y: number
    z: number
  }
  panoramaName?: string
}

export default function CameraInfoPanel({ rotation, position, panoramaName }: CameraInfoPanelProps) {
  return (
    <div className="fixed bottom-4 left-4 z-50 bg-black/70 backdrop-blur-sm text-white rounded-lg p-4 min-w-[280px] shadow-xl border border-white/10">
      <h3 className="text-sm font-semibold mb-3 text-white/90 flex items-center gap-2">
        <span className="text-lg">📷</span> Camera Info
      </h3>
      
      {panoramaName && (
        <div className="mb-3 pb-3 border-b border-white/10">
          <div className="text-xs text-white/60 mb-1">Panorama</div>
          <div className="text-sm font-medium text-white/90">{panoramaName}</div>
        </div>
      )}
      
      <div className="space-y-3">
        {/* Rotation Section */}
        <div>
          <div className="text-xs text-white/60 mb-2">Rotation</div>
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-white/70">Azimuth (H):</span>
              <span className="text-sm font-mono bg-white/10 px-2 py-0.5 rounded">
                {rotation.azimuth.toFixed(1)}°
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-white/70">Polar (V):</span>
              <span className="text-sm font-mono bg-white/10 px-2 py-0.5 rounded">
                {rotation.polar.toFixed(1)}°
              </span>
            </div>
          </div>
        </div>

        {/* Position Section */}
        <div>
          <div className="text-xs text-white/60 mb-2">Position</div>
          <div className="grid grid-cols-3 gap-1.5">
            <div className="bg-white/5 rounded px-2 py-1">
              <div className="text-[10px] text-white/50 mb-0.5">X</div>
              <div className="text-xs font-mono text-white/90">{position.x.toFixed(2)}</div>
            </div>
            <div className="bg-white/5 rounded px-2 py-1">
              <div className="text-[10px] text-white/50 mb-0.5">Y</div>
              <div className="text-xs font-mono text-white/90">{position.y.toFixed(2)}</div>
            </div>
            <div className="bg-white/5 rounded px-2 py-1">
              <div className="text-[10px] text-white/50 mb-0.5">Z</div>
              <div className="text-xs font-mono text-white/90">{position.z.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual rotation indicator */}
      <div className="mt-3 pt-3 border-t border-white/10">
        <div className="flex items-center justify-center">
          <div className="relative w-16 h-16 rounded-full bg-white/5 border border-white/10">
            {/* Compass rose */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className="absolute w-0.5 h-6 bg-gradient-to-t from-blue-500 to-blue-300 rounded-full"
                style={{ 
                  transform: `rotate(${rotation.azimuth}deg)`,
                  transformOrigin: 'center',
                }}
              />
              <div className="absolute w-1.5 h-1.5 bg-blue-400 rounded-full" />
            </div>
            {/* Cardinal directions */}
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-white/40">N</div>
            <div className="absolute top-1/2 -right-5 -translate-y-1/2 text-[10px] text-white/40">E</div>
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-white/40">S</div>
            <div className="absolute top-1/2 -left-5 -translate-y-1/2 text-[10px] text-white/40">W</div>
          </div>
        </div>
      </div>
    </div>
  )
}

