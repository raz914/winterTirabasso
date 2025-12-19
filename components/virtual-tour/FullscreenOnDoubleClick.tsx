"use client"

import { useEffect } from "react"
import { useFullscreen } from "@/hooks/use-fullscreen"

export default function FullscreenOnDoubleClick() {
  const { toggle } = useFullscreen()

  useEffect(() => {
    const handleDblClick = () => {
      toggle()
    }

    document.addEventListener("dblclick", handleDblClick)
    return () => {
      document.removeEventListener("dblclick", handleDblClick)
    }
  }, [toggle])

  return null
}


