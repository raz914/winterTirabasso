"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trash2, Plus, MapPin } from "lucide-react"

interface Hotspot {
  id: string
  position: [number, number, number]
  targetPanoramaId: string
  label: string
  type: "navigation" | "product" | "link" | "gallery"
  scale?: number
  productName?: string
  imgUrl?: string
  productUrl?: string
  arViewUrl?: string
  qrcodeimageurl?: string
  linkUrl?: string
  galleryPath?: string
  galleryCount?: number
}

interface PanoramaData {
  id: string
  name: string
  url: string
  position: string
}

interface HotspotControlPanelProps {
  currentPanoramaId: string
  hotspots: Hotspot[]
  panoramas: PanoramaData[]
  onHotspotAdd: (panoramaId: string, hotspot: Omit<Hotspot, 'id'>) => void
  onHotspotUpdate: (panoramaId: string, hotspotId: string, updates: Partial<Omit<Hotspot, 'id'>>) => void
  onHotspotDelete: (panoramaId: string, hotspotId: string) => void
}

export default function HotspotControlPanel({
  currentPanoramaId,
  hotspots,
  panoramas,
  onHotspotAdd,
  onHotspotUpdate,
  onHotspotDelete,
}: HotspotControlPanelProps) {
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>("")
  const [isAddingHotspot, setIsAddingHotspot] = useState(false)
  const [newHotspot, setNewHotspot] = useState<Omit<Hotspot, 'id'>>({
    position: [0, 0, -100],
    targetPanoramaId: "",
    label: "New Hotspot",
    type: "navigation",
    scale: 1,
    productName: "",
    imgUrl: "",
    productUrl: "",
    linkUrl: "",
    galleryPath: "/gallery",
    galleryCount: 5
  })
  
  // Local state for position inputs to prevent frequent updates
  const [localPosition, setLocalPosition] = useState<[number, number, number]>([0, 0, 0])
  
  // Use ref to track if we're currently updating to prevent panel from closing
  const isUpdatingRef = useRef(false)

  // Memoize the selected hotspot to prevent unnecessary re-renders
  const selectedHotspot = useMemo(() => {
    return hotspots.find(h => h.id === selectedHotspotId)
  }, [hotspots, selectedHotspotId])

  // Memoize hotspot options to prevent Select component from re-rendering unnecessarily
  const hotspotOptions = useMemo(() => {
    return hotspots.map((hotspot) => ({
      id: hotspot.id,
      label: hotspot.label
    }))
  }, [hotspots])

  // Sync local position with selected hotspot
  useEffect(() => {
    if (selectedHotspot) {
      setLocalPosition(selectedHotspot.position)
    }
  }, [selectedHotspot])

  const handlePositionInputChange = (axis: 'x' | 'y' | 'z', value: string) => {
    const numValue = parseFloat(value) || 0
    const newPosition: [number, number, number] = [...localPosition]
    const axisIndex = axis === 'x' ? 0 : axis === 'y' ? 1 : 2
    newPosition[axisIndex] = numValue
    setLocalPosition(newPosition)
  }

  const handlePositionBlur = () => {
    if (selectedHotspot) {
      isUpdatingRef.current = true
      onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { position: localPosition })
      
      // Reset the updating flag after a brief delay
      setTimeout(() => {
        isUpdatingRef.current = false
      }, 50)
    }
  }

  const handleNewHotspotPositionChange = (axis: 'x' | 'y' | 'z', value: string) => {
    const numValue = parseFloat(value) || 0
    const newPosition: [number, number, number] = [...newHotspot.position]
    const axisIndex = axis === 'x' ? 0 : axis === 'y' ? 1 : 2
    newPosition[axisIndex] = numValue
    setNewHotspot({ ...newHotspot, position: newPosition })
  }

  const handleAddHotspot = () => {
    if (
      newHotspot.label && (
        newHotspot.type === "product" ||
        (newHotspot.type === "navigation" && newHotspot.targetPanoramaId) ||
        (newHotspot.type === "link" && newHotspot.linkUrl) ||
        (newHotspot.type === "gallery" && (newHotspot.galleryPath && newHotspot.galleryCount && newHotspot.galleryCount > 0))
      )
    ) {
      onHotspotAdd(currentPanoramaId, newHotspot)
      setNewHotspot({
        position: [0, 0, -100],
        targetPanoramaId: "",
        label: "New Hotspot",
        type: "navigation",
        scale: 1,
        productName: "",
        imgUrl: "",
        productUrl: "",
        linkUrl: "",
        galleryPath: "/gallery",
        galleryCount: 5
      })
      setIsAddingHotspot(false)
    }
  }

  const availableTargets = panoramas

  return (
    <Card className="w-80 max-h-[600px] overflow-y-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Hotspot Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add New Hotspot */}
        <div className="space-y-3">
          <Button
            onClick={() => setIsAddingHotspot(!isAddingHotspot)}
            className="w-full"
            variant={isAddingHotspot ? "secondary" : "default"}
          >
            <Plus className="w-4 h-4 mr-2" />
            {isAddingHotspot ? "Cancel" : "Add Hotspot"}
          </Button>

          {isAddingHotspot && (
            <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
              <div>
                <Label>Label</Label>
                <Input
                  value={newHotspot.label}
                  onChange={(e) => setNewHotspot({ ...newHotspot, label: e.target.value })}
                  placeholder="Hotspot name"
                />
              </div>

              <div>
                <Label>Type</Label>
                <Select 
                  value={newHotspot.type} 
                  onValueChange={(value: "navigation" | "product" | "link" | "gallery") => setNewHotspot({ ...newHotspot, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="navigation">Navigation (Sphere)</SelectItem>
                    <SelectItem value="product">Product (+)</SelectItem>
                    <SelectItem value="link">Link (Custom Icon)</SelectItem>
                    <SelectItem value="gallery">Gallery</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {newHotspot.type === "navigation" && (
                <div>
                  <Label>Target Panorama</Label>
                <Select 
                  value={newHotspot.targetPanoramaId} 
                  onValueChange={(value) => setNewHotspot({ ...newHotspot, targetPanoramaId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select target" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTargets.map((panorama) => (
                      <SelectItem key={panorama.id} value={panorama.id}>
                        {panorama.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                </div>
              )}

              {newHotspot.type === "product" && (
                <div>
                  <Label>Product Name</Label>
                  <Input
                    value={newHotspot.productName ?? ""}
                    onChange={(e) => setNewHotspot({ ...newHotspot, productName: e.target.value })}
                    placeholder="e.g. Fedora Hat"
                  />
                  <div className="mt-2">
                    <Label>Image URL</Label>
                    <Input
                      value={newHotspot.imgUrl ?? ""}
                      onChange={(e) => setNewHotspot({ ...newHotspot, imgUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="mt-2">
                    <Label>Product URL</Label>
                    <Input
                      value={newHotspot.productUrl ?? ""}
                      onChange={(e) => setNewHotspot({ ...newHotspot, productUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>
              )}

              {newHotspot.type === "link" && (
                <div>
                  <Label>Link URL</Label>
                  <Input
                    value={newHotspot.linkUrl ?? ""}
                    onChange={(e) => setNewHotspot({ ...newHotspot, linkUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              )}

              {newHotspot.type === "gallery" && (
                <div className="space-y-2">
                  <div>
                    <Label>Gallery Path (under public)</Label>
                    <Input
                      value={newHotspot.galleryPath ?? ""}
                      onChange={(e) => setNewHotspot({ ...newHotspot, galleryPath: e.target.value })}
                      placeholder="/gallery"
                    />
                  </div>
                  <div>
                    <Label>Image Count</Label>
                    <Input
                      type="number"
                      value={newHotspot.galleryCount ?? 0}
                      onChange={(e) => setNewHotspot({ ...newHotspot, galleryCount: parseInt(e.target.value || '0', 10) })}
                      min="1"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-xs">X</Label>
                  <Input
                    type="number"
                    value={newHotspot.position[0]}
                    onChange={(e) => handleNewHotspotPositionChange('x', e.target.value)}
                    step="10"
                  />
                </div>
                <div>
                  <Label className="text-xs">Y</Label>
                  <Input
                    type="number"
                    value={newHotspot.position[1]}
                    onChange={(e) => handleNewHotspotPositionChange('y', e.target.value)}
                    step="10"
                  />
                </div>
                <div>
                  <Label className="text-xs">Z</Label>
                  <Input
                    type="number"
                    value={newHotspot.position[2]}
                    onChange={(e) => handleNewHotspotPositionChange('z', e.target.value)}
                    step="10"
                  />
                </div>
              </div>

              <div>
                <Label>Scale</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={newHotspot.scale ?? 1}
                  onChange={(e) => setNewHotspot({ ...newHotspot, scale: parseFloat(e.target.value) || 1 })}
                />
              </div>

              <Button onClick={handleAddHotspot} className="w-full" size="sm">
                Create Hotspot
              </Button>
            </div>
          )}
        </div>

        {/* Existing Hotspots */}
        <div className="space-y-3">
          <Label>Existing Hotspots</Label>
          <Select 
            value={selectedHotspotId} 
            onValueChange={setSelectedHotspotId}
            key={`select-${currentPanoramaId}`}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select hotspot to edit" />
            </SelectTrigger>
            <SelectContent>
              {hotspotOptions.map((hotspot) => (
                <SelectItem key={hotspot.id} value={hotspot.id}>
                  {hotspot.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Edit Selected Hotspot */}
        {selectedHotspot && (
          <div className="space-y-3 p-3 border rounded-lg">
            <div className="flex items-center justify-between">
              <Label className="font-semibold">Edit Hotspot</Label>
              <Button
                onClick={() => onHotspotDelete(currentPanoramaId, selectedHotspot.id)}
                variant="destructive"
                size="sm"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div>
              <Label>Label</Label>
              <Input
                value={selectedHotspot.label}
                onChange={(e) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { label: e.target.value })}
              />
            </div>

            {selectedHotspot.type === "product" && (
              <div>
                <Label>Product Name</Label>
                <Input
                  value={selectedHotspot.productName ?? ""}
                  onChange={(e) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { productName: e.target.value })}
                />
                <div className="mt-2">
                  <Label>Image URL</Label>
                  <Input
                    value={selectedHotspot.imgUrl ?? ""}
                    onChange={(e) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { imgUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="mt-2">
                  <Label>Product URL</Label>
                  <Input
                    value={selectedHotspot.productUrl ?? ""}
                    onChange={(e) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { productUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>
            )}

            <div>
              <Label>Type</Label>
              <Select 
                value={selectedHotspot.type} 
                onValueChange={(value: "navigation" | "product" | "link" | "gallery") => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="navigation">Navigation (Sphere)</SelectItem>
                  <SelectItem value="product">Product (+)</SelectItem>
                  <SelectItem value="link">Link (Custom Icon)</SelectItem>
                  <SelectItem value="gallery">Gallery</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Scale</Label>
              <Input
                type="number"
                step="0.1"
                min="0.1"
                value={selectedHotspot.scale ?? 1}
                onChange={(e) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { scale: parseFloat(e.target.value) || 1 })}
              />
            </div>

            {selectedHotspot.type === "navigation" && (
              <div>
                <Label>Target Panorama</Label>
              <Select 
                value={selectedHotspot.targetPanoramaId} 
                onValueChange={(value) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { targetPanoramaId: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableTargets.map((panorama) => (
                    <SelectItem key={panorama.id} value={panorama.id}>
                      {panorama.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              </div>
            )}

            {selectedHotspot.type === "link" && (
              <div>
                <Label>Link URL</Label>
                <Input
                  value={selectedHotspot.linkUrl ?? ""}
                  onChange={(e) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { linkUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            )}

            {selectedHotspot.type === "gallery" && (
              <div className="space-y-2">
                <div>
                  <Label>Gallery Path (under public)</Label>
                  <Input
                    value={selectedHotspot.galleryPath ?? ""}
                    onChange={(e) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { galleryPath: e.target.value })}
                    placeholder="/gallery"
                  />
                </div>
                <div>
                  <Label>Image Count</Label>
                  <Input
                    type="number"
                    value={selectedHotspot.galleryCount ?? 0}
                    onChange={(e) => onHotspotUpdate(currentPanoramaId, selectedHotspot.id, { galleryCount: parseInt(e.target.value || '0', 10) })}
                    min="1"
                  />
                </div>
              </div>
            )}

            <div>
              <Label>Position</Label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-xs">X</Label>
                  <Input
                    type="number"
                    value={localPosition[0]}
                    onChange={(e) => handlePositionInputChange('x', e.target.value)}
                    onBlur={handlePositionBlur}
                    step="10"
                  />
                </div>
                <div>
                  <Label className="text-xs">Y</Label>
                  <Input
                    type="number"
                    value={localPosition[1]}
                    onChange={(e) => handlePositionInputChange('y', e.target.value)}
                    onBlur={handlePositionBlur}
                    step="10"
                  />
                </div>
                <div>
                  <Label className="text-xs">Z</Label>
                  <Input
                    type="number"
                    value={localPosition[2]}
                    onChange={(e) => handlePositionInputChange('z', e.target.value)}
                    onBlur={handlePositionBlur}
                    step="10"
                  />
                </div>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Current: [{selectedHotspot.position.join(', ')}]
              </div>
            </div>


          </div>
        )}

        {hotspots.length === 0 && (
          <div className="text-center text-muted-foreground py-4">
            No hotspots created yet. Add your first hotspot above.
          </div>
        )}
      </CardContent>
    </Card>
  )
} 