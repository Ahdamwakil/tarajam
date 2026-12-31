import { useEffect, useRef } from 'react'

export function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvasEl = canvasRef.current
    if (!canvasEl) return

    const ctx = canvasEl.getContext('2d')
    if (!ctx) return

    const canvas = canvasEl
    const context = ctx

    let dpr = 1
    let lastPoint: { x: number; y: number } | null = null
    let touchActive = false
    let touchStartPoint: { x: number; y: number } | null = null
    let touchMoved = false
    let fadeFrame = 0

    function resizeCanvas() {
      dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2))
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.lineCap = 'round'
      context.lineJoin = 'round'
    }

    function drawStroke(
      x: number,
      y: number,
      pressure: number,
      pointerType: 'mouse' | 'touch',
    ) {
      if (!lastPoint) {
        lastPoint = { x, y }
        return
      }

      const startX = lastPoint.x
      const startY = lastPoint.y
      const dx = x - startX
      const dy = y - startY
      const distance = Math.hypot(dx, dy)
      if (distance < 0.25) return

      const isTouch = pointerType === 'touch'
      const width = isTouch
        ? 13
        : Math.max(8, Math.min(30, 11 + (pressure || 0.45) * 17))
      const steps = Math.max(2, Math.ceil(distance / (isTouch ? 1.5 : 4)))

      context.save()
      context.globalCompositeOperation = 'source-over'
      context.strokeStyle = isTouch
        ? 'rgba(40, 92, 255, 0.40)'
        : 'rgba(40, 92, 255, 0.46)'
      context.lineWidth = width
      context.shadowColor = 'rgba(40, 92, 255, 0.42)'
      context.shadowBlur = isTouch ? 16 : 24
      context.beginPath()
      context.moveTo(startX, startY)
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps
        context.lineTo(startX + dx * t, startY + dy * t)
      }
      context.stroke()
      context.restore()
      lastPoint = { x, y }
    }

    function onMouseMove(event: MouseEvent) {
      drawStroke(event.clientX, event.clientY, 0.45, 'mouse')
    }

    function onTouchStart(event: TouchEvent) {
      if ((event.target as Element | null)?.closest('.contact')) return
      const touch = event.touches[0]
      if (!touch) return
      touchActive = true
      touchMoved = false
      touchStartPoint = { x: touch.clientX, y: touch.clientY }
      lastPoint = { ...touchStartPoint }
    }

    function onTouchMove(event: TouchEvent) {
      if (!touchActive) return
      const touch = event.touches[0]
      if (!touch) return
      if (
        touchStartPoint &&
        Math.hypot(
          touch.clientX - touchStartPoint.x,
          touch.clientY - touchStartPoint.y,
        ) > 6
      ) {
        touchMoved = true
      }
      if (touchMoved) {
        drawStroke(touch.clientX, touch.clientY, 0.5, 'touch')
        event.preventDefault()
      }
    }

    function endTouch() {
      touchActive = false
      touchMoved = false
      touchStartPoint = null
      lastPoint = null
    }

    function fadeDrawing() {
      context.save()
      context.globalCompositeOperation = 'destination-out'
      context.fillStyle = 'rgba(0, 0, 0, 0.012)'
      context.fillRect(0, 0, window.innerWidth, window.innerHeight)
      context.restore()
      fadeFrame = requestAnimationFrame(fadeDrawing)
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', endTouch, { passive: true })
    window.addEventListener('touchcancel', endTouch, { passive: true })
    window.addEventListener('blur', endTouch)
    window.addEventListener('resize', resizeCanvas)

    resizeCanvas()
    fadeDrawing()

    return () => {
      cancelAnimationFrame(fadeFrame)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', endTouch)
      window.removeEventListener('touchcancel', endTouch)
      window.removeEventListener('blur', endTouch)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  return <canvas ref={canvasRef} className="drawing-canvas" aria-hidden="true" />
}
