"use client"

import { useState } from "react"

interface PanelState {
  showArrangementPanel: boolean
  showMapPanel: boolean
  showHotspotPanel: boolean
  showProductPanel: boolean
  productPanelType: string
  selectedHotspot: any
}

interface PanelActions {
  toggleArrangementPanel: () => void
  toggleMapPanel: () => void
  toggleHotspotPanel: () => void
  openProductPanel: (panelType: string) => void
  closeProductPanel: () => void
  setShowMapPanel: (show: boolean) => void
}

export function usePanelState(): PanelState & PanelActions {
  const [showArrangementPanel, setShowArrangementPanel] = useState(false)
  const [showMapPanel, setShowMapPanel] = useState(false)
  const [showHotspotPanel, setShowHotspotPanel] = useState(false)
  const [showProductPanel, setShowProductPanel] = useState(false)
  const [productPanelType, setProductPanelType] = useState<string>("")
  const [selectedHotspot, setSelectedHotspot] = useState<any>(null)

  const toggleArrangementPanel = () => {
    setShowArrangementPanel(!showArrangementPanel)
  }

  const toggleMapPanel = () => {
    setShowMapPanel(!showMapPanel)
  }

  const toggleHotspotPanel = () => {
    setShowHotspotPanel(!showHotspotPanel)
  }

  const openProductPanel = (hotspotOrType: any) => {
    // Handle both old string format and new hotspot object format
    if (typeof hotspotOrType === 'string') {
      setProductPanelType(hotspotOrType)
      setSelectedHotspot(null)
    } else {
      // It's a hotspot object
      setSelectedHotspot(hotspotOrType)
      setProductPanelType(hotspotOrType.productName || hotspotOrType.label || "Product")
    }
    setShowProductPanel(true)
  }

  const closeProductPanel = () => {
    setShowProductPanel(false)
    setProductPanelType("")
    setSelectedHotspot(null)
  }

  return {
    // State
    showArrangementPanel,
    showMapPanel,
    showHotspotPanel,
    showProductPanel,
    productPanelType,
    selectedHotspot,
    
    // Actions
    toggleArrangementPanel,
    toggleMapPanel,
    toggleHotspotPanel,
    openProductPanel,
    closeProductPanel,
    setShowMapPanel,
  }
} 