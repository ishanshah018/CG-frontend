"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { normalizeCertificateMappings } from "@/lib/certificate-utils"
import { CERTIFICATE_DESIGN, getCertificateFontScale } from "@/lib/certificate-design"

interface StyleObject {
  fontFamily: string
  fontSize: number
  color: string
  fontWeight?: number
}

interface TextBlock {
  text: string
  x: number
  y: number
  style: StyleObject
}

interface AttributeBlock {
  x: number
  y: number
  style: StyleObject
}

interface CertificateMapping {
  heading: TextBlock
  heading2?: TextBlock
  descriptionTop: TextBlock
  descriptionBody: TextBlock
  attributes: Record<string, AttributeBlock>
  attributesInDescription: string[]
}

interface CertificatePreviewProps {
  templateUrl: string
  mapping: CertificateMapping
  formData: Record<string, string>
  isDraggable?: boolean
  onDragStart?: (e: React.MouseEvent, element: string) => void
  draggingElement?: string | null
  showGuides?: boolean
}

export function CertificatePreview({
  templateUrl,
  mapping,
  formData,
  isDraggable = false,
  onDragStart,
  draggingElement = null,
  showGuides = false,
}: CertificatePreviewProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [fontScale, setFontScale] = useState(1)
  const [imageError, setImageError] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [minimumSkeletonTimePassed, setMinimumSkeletonTimePassed] = useState(false)

  // Normalize mapping for rendering ONLY (applies backend font weight rules)
  const normalizedMapping = useMemo(() => normalizeCertificateMappings(mapping), [mapping])

  // Keep font sizes proportional to design canvas (same as backend render width)
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return

    const updateScale = () => {
      setFontScale(getCertificateFontScale(el.clientWidth))
    }

    updateScale()
    const ro = new ResizeObserver(updateScale)
    ro.observe(el)
    return () => ro.disconnect()
  }, [templateUrl, mapping])

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinimumSkeletonTimePassed(true)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const handleImageLoad = () => {
    setImageLoaded(true)
    setImageError(false)
  }

  const handleImageError = () => {
    console.error("Failed to load certificate template image:", templateUrl)
    setImageError(true)
    setImageLoaded(false)
  }

  const isPreviewReady =
    !!templateUrl && !!mapping && imageLoaded === true && minimumSkeletonTimePassed === true

  if (!mapping || !templateUrl) {
    return (
      <div className="flex items-center justify-center h-96 bg-muted rounded-lg">
        <p className="text-sm text-muted-foreground">No preview available</p>
      </div>
    )
  }

  const draggableAttributes = Object.keys(normalizedMapping.attributes || {}).filter(
    (attr) =>
      attr !== "heading2" &&
      !normalizedMapping.attributesInDescription?.includes(attr)
  )

  const scaled = (px: number) => `${px * fontScale}px`

  return (
    <div className="w-full">
      {imageError && (
        <div className="flex items-center justify-center h-96 bg-muted rounded-lg">
          <div className="text-center space-y-2">
            <svg
              className="mx-auto h-12 w-12 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <p className="text-sm text-muted-foreground">Failed to load certificate template</p>
          </div>
        </div>
      )}

      {!imageError && !isPreviewReady && (
        <div
          className="relative w-full bg-muted rounded-lg overflow-hidden"
          style={{ aspectRatio: `${CERTIFICATE_DESIGN.aspectRatio}` }}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center p-12 space-y-8">
            <div className="w-2/3 h-8 bg-gray-300 rounded-md animate-pulse" />
            <div className="w-1/2 h-6 bg-gray-300 rounded-md animate-pulse" style={{ animationDelay: "150ms" }} />
            <div className="w-3/5 h-10 bg-gray-300 rounded-md animate-pulse" style={{ animationDelay: "300ms" }} />
            <div className="w-4/5 space-y-3 mt-8">
              <div className="h-4 bg-gray-300 rounded animate-pulse" style={{ animationDelay: "450ms" }} />
              <div className="h-4 bg-gray-300 rounded w-5/6 animate-pulse" style={{ animationDelay: "600ms" }} />
            </div>
            <div className="w-1/3 h-5 bg-gray-300 rounded-md animate-pulse mt-8" style={{ animationDelay: "750ms" }} />
          </div>
        </div>
      )}

      {!imageError && (
        <div
          ref={canvasRef}
          className="relative w-full rounded-lg overflow-visible select-none"
          style={{
            cursor: draggingElement ? "grabbing" : "default",
            userSelect: "none",
            display: isPreviewReady ? "block" : "none",
            backgroundColor: "#ffffff",
            aspectRatio: `${CERTIFICATE_DESIGN.aspectRatio}`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={templateUrl}
            alt="Base Certificate"
            className="w-full h-full object-contain pointer-events-none"
            style={{ WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" }}
            onLoad={handleImageLoad}
            onError={handleImageError}
          />

          {isPreviewReady && (
            <>
              {showGuides && (
                <>
                  <div
                    className="absolute top-0 bottom-0 w-px bg-blue-500 pointer-events-none"
                    style={{ left: "50%", transform: "translateX(-50%)", zIndex: 10 }}
                  />
                  <div
                    className="absolute left-0 right-0 h-px bg-blue-500 pointer-events-none"
                    style={{ top: "50%", transform: "translateY(-50%)", zIndex: 10 }}
                  />
                </>
              )}

              {/* Heading */}
              <div
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 select-none ${
                  isDraggable ? "cursor-grab active:cursor-grabbing" : ""
                } ${draggingElement === "heading" ? "opacity-70" : ""}`}
                style={{
                  left: `${normalizedMapping.heading.x}%`,
                  top: `${normalizedMapping.heading.y}%`,
                  userSelect: "none",
                }}
                onMouseDown={isDraggable && onDragStart ? (e) => onDragStart(e, "heading") : undefined}
              >
                <div
                  className={`whitespace-nowrap select-none ${
                    isDraggable ? "hover:bg-primary/10 px-2 py-1 rounded" : ""
                  }`}
                  style={{
                    fontFamily: normalizedMapping.heading.style.fontFamily,
                    fontSize: scaled(normalizedMapping.heading.style.fontSize),
                    color: normalizedMapping.heading.style.color,
                    fontWeight: normalizedMapping.heading.style.fontWeight || 700,
                    textAlign: "center",
                    userSelect: "none",
                    WebkitFontSmoothing: "antialiased",
                    MozOsxFontSmoothing: "grayscale",
                  }}
                >
                  {normalizedMapping.heading.text.includes("<br>")
                    ? normalizedMapping.heading.text.split("<br>")[0]
                    : normalizedMapping.heading.text}
                </div>
              </div>

              {/* Heading 2 */}
              {normalizedMapping.heading.text.includes("<br>") && normalizedMapping.attributes.heading2 && (
                <div
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 select-none ${
                    isDraggable ? "cursor-grab active:cursor-grabbing" : ""
                  } ${draggingElement === "heading2" ? "opacity-70" : ""}`}
                  style={{
                    left: `${normalizedMapping.attributes.heading2.x}%`,
                    top: `${normalizedMapping.attributes.heading2.y}%`,
                    userSelect: "none",
                  }}
                  onMouseDown={isDraggable && onDragStart ? (e) => onDragStart(e, "heading2") : undefined}
                >
                  <div
                    className={`whitespace-nowrap select-none ${
                      isDraggable ? "hover:bg-primary/10 px-2 py-1 rounded" : ""
                    }`}
                    style={{
                      fontFamily: normalizedMapping.heading.style.fontFamily,
                      fontSize: scaled(normalizedMapping.attributes.heading2.style.fontSize || 24),
                      color: normalizedMapping.heading.style.color,
                      fontWeight: normalizedMapping.attributes.heading2.style.fontWeight || 600,
                      textAlign: "center",
                      userSelect: "none",
                      WebkitFontSmoothing: "antialiased",
                      MozOsxFontSmoothing: "grayscale",
                    }}
                  >
                    {normalizedMapping.heading.text.split("<br>")[1] || ""}
                  </div>
                </div>
              )}

              {/* Description Top */}
              <div
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 select-none ${
                  isDraggable ? "cursor-grab active:cursor-grabbing" : ""
                } ${draggingElement === "descriptionTop" ? "opacity-70" : ""}`}
                style={{
                  left: `${normalizedMapping.descriptionTop.x}%`,
                  top: `${normalizedMapping.descriptionTop.y}%`,
                  userSelect: "none",
                }}
                onMouseDown={
                  isDraggable && onDragStart ? (e) => onDragStart(e, "descriptionTop") : undefined
                }
              >
                <div
                  className={`select-none ${isDraggable ? "hover:bg-primary/10 px-2 py-1 rounded" : ""}`}
                  style={{
                    fontFamily: normalizedMapping.descriptionTop.style.fontFamily,
                    fontSize: scaled(normalizedMapping.descriptionTop.style.fontSize),
                    color: normalizedMapping.descriptionTop.style.color,
                    fontWeight: normalizedMapping.descriptionTop.style.fontWeight || 400,
                    textAlign: "center",
                    userSelect: "none",
                    WebkitFontSmoothing: "antialiased",
                    MozOsxFontSmoothing: "grayscale",
                  }}
                >
                  {normalizedMapping.descriptionTop.text}
                </div>
              </div>

              {/* Draggable attributes */}
              {draggableAttributes.map((attr) => {
                const pos = normalizedMapping.attributes[attr]
                if (!pos) return null

                const value = formData[attr] || `{${attr}}`

                return (
                  <div
                    key={attr}
                    className={`absolute transform -translate-x-1/2 -translate-y-1/2 select-none ${
                      isDraggable ? "cursor-grab active:cursor-grabbing" : ""
                    } ${draggingElement === attr ? "opacity-70" : ""}`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%`, userSelect: "none" }}
                    onMouseDown={isDraggable && onDragStart ? (e) => onDragStart(e, attr) : undefined}
                  >
                    <div
                      className={`whitespace-nowrap select-none ${
                        isDraggable ? "hover:bg-primary/10 px-3 py-1 rounded" : ""
                      }`}
                      style={{
                        fontFamily: pos.style.fontFamily,
                        fontSize: scaled(pos.style.fontSize),
                        color: pos.style.color,
                        fontWeight: pos.style.fontWeight || 500,
                        textAlign: "center",
                        userSelect: "none",
                        WebkitFontSmoothing: "antialiased",
                        MozOsxFontSmoothing: "grayscale",
                      }}
                    >
                      {value}
                    </div>
                  </div>
                )
              })}

              {/* Description Body */}
              <div
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 max-w-[80%] select-none ${
                  isDraggable ? "cursor-grab active:cursor-grabbing" : ""
                } ${draggingElement === "descriptionBody" ? "opacity-70" : ""}`}
                style={{
                  left: `${normalizedMapping.descriptionBody.x}%`,
                  top: `${normalizedMapping.descriptionBody.y}%`,
                  userSelect: "none",
                }}
                onMouseDown={
                  isDraggable && onDragStart ? (e) => onDragStart(e, "descriptionBody") : undefined
                }
              >
                <div
                  className={`select-none ${isDraggable ? "hover:bg-primary/10 px-2 py-1 rounded" : ""}`}
                  style={{
                    fontFamily: normalizedMapping.descriptionBody.style.fontFamily,
                    fontSize: scaled(normalizedMapping.descriptionBody.style.fontSize),
                    color: normalizedMapping.descriptionBody.style.color,
                    fontWeight: normalizedMapping.descriptionBody.style.fontWeight || 400,
                    textAlign: "center",
                    userSelect: "none",
                    WebkitFontSmoothing: "antialiased",
                    MozOsxFontSmoothing: "grayscale",
                  }}
                  dangerouslySetInnerHTML={{
                    __html: normalizedMapping.descriptionBody.text
                      .replace(/<br>/gi, "<br/>")
                      .replace(/\{([^}]+)\}/g, (match, attrName) => {
                        const attributeStyle = normalizedMapping.attributes[attrName]?.style
                        const attributeFontWeight = attributeStyle?.fontWeight || 600
                        const value = formData[attrName] || match
                        return `<span style="font-weight: ${attributeFontWeight} !important; display: inline;">${value}</span>`
                      }),
                  }}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
