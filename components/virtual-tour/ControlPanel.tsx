"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye } from "lucide-react"
import { PanoramaData } from "./PanoramaViewer"

interface ControlPanelProps {
  panoramas: PanoramaData[]
  currentPanorama: string
  onPanoramaChange: (panoramaId: string) => void
}

export default function ControlPanel({
  panoramas,
  currentPanorama,
  onPanoramaChange,
}: ControlPanelProps) {
  return (
    <Card className="w-80">
      <CardContent className="p-4">
        <div className="space-y-3">
          <Label>Current View</Label>
          <Select value={currentPanorama} onValueChange={onPanoramaChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select panorama" />
            </SelectTrigger>
            <SelectContent>
              {panoramas.map((panorama) => (
                <SelectItem key={panorama.id} value={panorama.id}>
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    {panorama.name} ({panorama.position})
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )
} 