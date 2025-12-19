"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { PanoramaData } from "./PanoramaViewer"

interface NavigationPanelProps {
  panoramas: PanoramaData[]
  currentPanorama: string
  onPanoramaChange: (panoramaId: string) => void
}

export default function NavigationPanel({
  panoramas,
  currentPanorama,
  onPanoramaChange,
}: NavigationPanelProps) {
  const getPanoramasByPosition = (position: PanoramaData["position"]) => {
    return panoramas.filter((p) => p.position === position)
  }

  return (
    <Card className="w-80">
      <CardContent className="p-4">
        <div className="space-y-3">
          <Label>Quick Navigation</Label>
          <div className="grid grid-cols-2 gap-2">
            {["main", "center", "left", "right", "forward"].map((position) => {
              const positionPanoramas = getPanoramasByPosition(position as PanoramaData["position"])
              return positionPanoramas.map((panorama) => (
                <Button
                  key={panorama.id}
                  variant={currentPanorama === panorama.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => onPanoramaChange(panorama.id)}
                  className="text-xs"
                >
                  {position}: {panorama.name.substring(0, 8)}...
                </Button>
              ))
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 