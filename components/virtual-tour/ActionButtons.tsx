"use client"

import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Settings, RotateCcw, Upload } from "lucide-react"

interface ActionButtonsProps {
  onToggleArrangement: () => void
  onResetCamera: () => void
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void
}

export default function ActionButtons({
  onToggleArrangement,
  onResetCamera,
  onFileUpload,
}: ActionButtonsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onToggleArrangement}>
          <Settings className="w-4 h-4 mr-2" />
          Arrange
        </Button>
        <Button variant="outline" size="sm" onClick={onResetCamera}>
          <RotateCcw className="w-4 h-4 mr-2" />
          Reset View
        </Button>
        <Button variant="outline" size="sm" onClick={handleUploadClick}>
          <Upload className="w-4 h-4 mr-2" />
          Add More
        </Button>
      </div>
      
      {/* Hidden file input for additional uploads */}
      <input 
        type="file" 
        multiple 
        accept="image/*" 
        onChange={onFileUpload} 
        ref={fileInputRef} 
        className="hidden" 
      />
    </>
  )
} 