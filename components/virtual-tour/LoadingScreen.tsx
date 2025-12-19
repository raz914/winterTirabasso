"use client"

import { useEffect } from 'react'
import Image from 'next/image'

interface LoadingScreenProps {
  isLoading: boolean
  progress: number
  loadedAssets: number
  totalAssets: number
  error?: string | null
  isLoadingComplete?: boolean
  onRetry?: () => void
  onStartExperience?: () => void
}

export default function LoadingScreen({ 
  isLoading, 
  progress, 
  loadedAssets, 
  totalAssets, 
  error,
  isLoadingComplete = false,
  onRetry,
  onStartExperience
}: LoadingScreenProps) {

  // Auto-start experience when loading is complete (immediately)
  useEffect(() => {
    if (isLoadingComplete && !error && onStartExperience) {
      const timer = setTimeout(() => {
        onStartExperience()
      }, 500) // Very short delay to show completion

      return () => clearTimeout(timer)
    }
  }, [isLoadingComplete, error, onStartExperience])

  if (!isLoading) return null

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white">
      {/* Content */}
      <div className="flex flex-col items-center space-y-8">
        {/* Logo */}
        <Image
          src="/logo/winterLogo.jpg"
          alt="Logo"
          width={720}
          height={240}
          className="h-48 w-auto"
          priority
        />
        {/* Loading text */}
        <div className="text-center">
          <h1 className="text-base font-medium text-black">
            {error 
              ? "Loading Error" 
              : isLoadingComplete 
                ? "Loading Complete" 
                : "Loading..."
            }
          </h1>
          {error && (
            <p className="text-sm text-red-400 mt-2 max-w-md mx-auto">
              {error}
            </p>
          )}
        </div>

        {/* Loading bar container */}
        <div className="w-64 space-y-4">
          {/* Progress bar background */}
          <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
            {/* Progress bar fill */}
            <div
              className="h-full bg-black transition-all duration-300 ease-out"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          
          {/* Progress percentage */}
          <div className="text-center">
            <span className="text-sm text-black">
              {Math.round(Math.min(progress, 100))}%
            </span>
          </div>
        </div>

        {/* Action buttons */}
        {error && (
          <button
            onClick={onRetry}
            className="px-6 py-2 bg-white text-black font-medium rounded hover:bg-gray-200 transition-colors"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  )
} 