"use client"

import { useCallback, useEffect, useRef, useState } from "react"

type MaybeHTMLElement = HTMLElement | null | undefined

function getDocumentElement(): HTMLElement | null {
  if (typeof document === "undefined") return null
  return document.documentElement
}

function isFullscreenEnabled(): boolean {
  if (typeof document === "undefined") return false
  // @ts-ignore - vendor-prefixed properties
  return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || document.msFullscreenEnabled)
}

function getCurrentFullscreenElement(): Element | null {
  if (typeof document === "undefined") return null
  // @ts-ignore - vendor-prefixed properties
  return document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement || null
}

async function requestElementFullscreen(element: HTMLElement): Promise<void> {
  // @ts-ignore - vendor-prefixed methods
  const request = element.requestFullscreen || element.webkitRequestFullscreen || element.msRequestFullscreen
  if (request) {
    await request.call(element)
  }
}

async function exitDocumentFullscreen(): Promise<void> {
  if (typeof document === "undefined") return
  // @ts-ignore - vendor-prefixed methods
  const exit = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen
  if (exit) {
    await exit.call(document)
  }
}

export function useFullscreen(target?: MaybeHTMLElement) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const fallbackTargetRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    fallbackTargetRef.current = getDocumentElement()
  }, [])

  const handleChange = useCallback(() => {
    setIsFullscreen(!!getCurrentFullscreenElement())
  }, [])

  useEffect(() => {
    if (typeof document === "undefined") return
    const changeEvents = [
      "fullscreenchange",
      // @ts-ignore - vendor-prefixed events
      "webkitfullscreenchange",
      // @ts-ignore - vendor-prefixed events
      "msfullscreenchange",
    ] as const
    changeEvents.forEach((evt) => document.addEventListener(evt as unknown as string, handleChange))
    return () => {
      changeEvents.forEach((evt) => document.removeEventListener(evt as unknown as string, handleChange))
    }
  }, [handleChange])

  const enter = useCallback(async (el?: MaybeHTMLElement) => {
    const element = el || target || fallbackTargetRef.current
    if (!element || !isFullscreenEnabled()) return
    try {
      await requestElementFullscreen(element)
      setIsFullscreen(true)
    } catch (_) {
      // swallow errors silently
    }
  }, [target])

  const exit = useCallback(async () => {
    try {
      await exitDocumentFullscreen()
      setIsFullscreen(false)
    } catch (_) {
      // swallow errors silently
    }
  }, [])

  const toggle = useCallback(async (el?: MaybeHTMLElement) => {
    if (getCurrentFullscreenElement()) {
      await exit()
    } else {
      await enter(el)
    }
  }, [enter, exit])

  return {
    isFullscreen,
    enter,
    exit,
    toggle,
  }
}


