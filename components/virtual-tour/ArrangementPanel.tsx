"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings } from "lucide-react"
import { PanoramaData } from "./PanoramaViewer"

interface ArrangementPanelProps {
  panoramas: PanoramaData[]
  onUpdatePosition: (id: string, position: PanoramaData["position"]) => void
}

export default function ArrangementPanel({
  panoramas,
  onUpdatePosition,
}: ArrangementPanelProps) {
  return (
    <Card className="w-96">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Arrangement Panel
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {panoramas.map((panorama) => (
            <div key={panorama.id} className="flex items-center gap-3 p-3 border rounded">
              <div className="flex-1">
                <p className="font-medium text-sm">{panorama.name}</p>
              </div>
              <Select
                value={panorama.position}
                onValueChange={(value) => onUpdatePosition(panorama.id, value as PanoramaData["position"])}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">Main</SelectItem>
                  <SelectItem value="center">Center</SelectItem>
                  <SelectItem value="left">Left</SelectItem>
                  <SelectItem value="right">Right</SelectItem>
                  <SelectItem value="forward">Forward</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
} 