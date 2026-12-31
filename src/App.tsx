import { useEffect, useRef } from 'react'
import { GodRays, HalftoneDots } from '@paper-design/shaders-react'

export default function App() {
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const page = pageRef.current
    if (!page) return

    let frame = 0

    const update = () => {
      frame = 0
      const distance = Math.max(window.innerHeight * 1.35, 1)
      const progress = Math.min(1, Math.max(0, window.scrollY / distance))
      page.style.setProperty('--progress', progress.toFixed(4))
      const settled = progress >= 0.92
      page.classList.toggle('is-settled', settled)
      const footer = page.querySelector('.footer')
      if (footer instanceof HTMLElement) footer.inert = !settled
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="page" ref={pageRef}>
      <div className="god-rays-wrap">
        <GodRays
          className="god-rays"
          fit="cover"
          maxPixelCount={220_000}
          colors={['#6e548c', '#2a7f70', '#8f7aa3', '#2c384c', '#d8cce0']}
          colorBack="#070b12"
          colorBloom="#efe4f2"
          intensity={0.7}
          density={0.2}
          spotty={0.62}
          midSize={0.22}
          midIntensity={0.58}
          bloom={0.2}
          speed={0.62}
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
          src="/second-page.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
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
