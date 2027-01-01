import { useEffect, useRef, useState } from 'react'
import { GodRays, HalftoneDots } from '@paper-design/shaders-react'

function readCompact() {
  return window.matchMedia('(max-width: 720px), (pointer: coarse)').matches
}

function readPointerReveal() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

export default function App() {
  const pageRef = useRef<HTMLDivElement>(null)
  const revealMaskRef = useRef<SVGMaskElement>(null)
  const revealBlobsRef = useRef<SVGGElement>(null)
  const videoArmed = useRef(false)
  const raysLiveRef = useRef(true)
  const [compact, setCompact] = useState(readCompact)
  const [pointerReveal, setPointerReveal] = useState(readPointerReveal)
  const [raysLive, setRaysLive] = useState(true)
  const [videoOn, setVideoOn] = useState(false)

  useEffect(() => {
    const compactMedia = window.matchMedia('(max-width: 720px), (pointer: coarse)')
    const revealMedia = window.matchMedia('(hover: hover) and (pointer: fine)')
    const syncCompact = () => setCompact(compactMedia.matches)
    const syncReveal = () => setPointerReveal(revealMedia.matches)
    syncCompact()
    syncReveal()
    compactMedia.addEventListener('change', syncCompact)
    revealMedia.addEventListener('change', syncReveal)
    return () => {
      compactMedia.removeEventListener('change', syncCompact)
      revealMedia.removeEventListener('change', syncReveal)
    }
  }, [])

  useEffect(() => {
    const page = pageRef.current
    if (!page) return

    let frame = 0

    const syncViewport = () => {
      const height = window.visualViewport?.height ?? window.innerHeight
      document.documentElement.style.setProperty('--app-height', `${Math.round(height)}px`)
      const mask = revealMaskRef.current
      if (mask) {
        mask.setAttribute('width', String(window.innerWidth))
        mask.setAttribute('height', String(Math.round(height)))
      }
    }

    const update = () => {
      frame = 0
      const distance = Math.max(window.innerHeight * 1.35, 1)
      const progress = Math.min(1, Math.max(0, window.scrollY / distance))
      page.style.setProperty('--progress', progress.toFixed(4))
      const settled = progress >= 0.92
      page.classList.toggle('is-settled', settled)
      const footer = page.querySelector('.footer')
      if (footer instanceof HTMLElement) footer.inert = !settled

      const live = progress < 0.98
      if (live !== raysLiveRef.current) {
        raysLiveRef.current = live
        setRaysLive(live)
      }
      if (progress > 0.12 && !videoArmed.current) {
        videoArmed.current = true
        setVideoOn(true)
      }
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }

    let pointerFrame = 0
    let pointerX = 0
    let pointerY = 0

    const paintPointer = () => {
      pointerFrame = 0
      revealBlobsRef.current?.setAttribute(
        'transform',
        `translate(${pointerX} ${pointerY})`,
      )
      page.classList.add('has-pointer')
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      if (pointerFrame) return
      pointerFrame = requestAnimationFrame(paintPointer)
    }

    const onPointerLeave = () => {
      page.classList.remove('has-pointer')
    }

    syncViewport()
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('resize', syncViewport)
    window.visualViewport?.addEventListener('resize', syncViewport)
    window.visualViewport?.addEventListener('scroll', syncViewport)
    if (pointerReveal) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onPointerLeave)
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('resize', syncViewport)
      window.visualViewport?.removeEventListener('resize', syncViewport)
      window.visualViewport?.removeEventListener('scroll', syncViewport)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      page.classList.remove('has-pointer')
      if (frame) cancelAnimationFrame(frame)
      if (pointerFrame) cancelAnimationFrame(pointerFrame)
    }
  }, [pointerReveal])

  return (
    <div className="page" ref={pageRef}>
      <div className="god-rays-wrap">
        {pointerReveal ? (
        <>
        <svg className="reveal-mask" aria-hidden="true">
          <defs>
            <filter id="reveal-edge-blur" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="26" />
            </filter>
            <radialGradient id="reveal-falloff" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff" stopOpacity="1" />
              <stop offset="38%" stopColor="#fff" stopOpacity="0.96" />
              <stop offset="62%" stopColor="#fff" stopOpacity="0.42" />
              <stop offset="82%" stopColor="#fff" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask
              id="video-reveal"
              ref={revealMaskRef}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="1280"
              height="800"
            >
              <rect width="100%" height="100%" fill="#000" />
              <g ref={revealBlobsRef} filter="url(#reveal-edge-blur)">
                <ellipse cx="0" cy="0" rx="172" ry="150" fill="url(#reveal-falloff)" />
                <ellipse cx="52" cy="-30" rx="108" ry="92" fill="#fff" fillOpacity="0.38" />
                <ellipse cx="-44" cy="36" rx="96" ry="114" fill="#fff" fillOpacity="0.28" />
              </g>
            </mask>
          </defs>
        </svg>
        <video
          className="god-rays-video"
          src="/second-page.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        </>
        ) : null}
        <GodRays
          className="god-rays"
          fit="cover"
          minPixelRatio={compact ? 1 : 2}
          maxPixelCount={compact ? 120_000 : 220_000}
          colors={['#6e548c', '#2a7f70', '#8f7aa3', '#2c384c', '#d8cce0']}
          colorBack="#070b12"
          colorBloom="#efe4f2"
          intensity={0.7}
          density={0.2}
          spotty={0.62}
          midSize={0.22}
          midIntensity={0.58}
          bloom={0.2}
          speed={raysLive ? 0.62 : 0}
          scale={1.18}
          offsetX={-0.06}
          offsetY={0.04}
        />
      </div>
      <div className="logo" role="img" aria-label="Tara Jam">
        <HalftoneDots
          className="logo-halftone"
          contrast={0.4}
          originalColors={false}
          inverted={false}
          grid="hex"
          radius={1.25}
          size={0.5}
          scale={1}
          image="/tara-jam-logo-source.png"
          grainMixer={0.2}
          grainOverlay={0}
          grainSize={0.5}
          type="holes"
          fit="contain"
          colorFront="#FFFFFF"
          colorBack="#00000000"
        />
        <img className="logo-blue" src="/tara-jam-logo-blue.png" alt="" />
      </div>
      <div className="video-stripe">
        <video
          src={videoOn ? '/second-page.mp4' : undefined}
          autoPlay={videoOn}
          muted
          loop
          playsInline
          preload={videoOn ? 'auto' : 'none'}
          aria-label="Tara Jam video"
        />
      </div>
      <footer className="footer">
        <nav className="footer-group" aria-label="Tour and merch">
          <a href="#tour">tour</a>
          <a href="#merch">merch</a>
        </nav>
        <nav className="footer-group" aria-label="EPK and contact">
          <a href="#epk">epk</a>
          <a href="#contact">contact</a>
        </nav>
      </footer>
      <div className="scroll-track" aria-hidden="true" />
    </div>
  )
}
