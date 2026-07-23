/** @paper-design/shaders-react@0.0.76 */
import { NeuroNoise } from '@paper-design/shaders-react'

/**
 * from Paper
 * https://app.paper.design/file/01KK2AJ7VA6K5ZVR669N22WBCR/01KK2AJ7VAF3Y69AJNA7DCTKYP/2Y-0
 * on Jul 23, 2026
 */
export default function App() {
  return (
    <div
      style={{
        boxSizing: 'border-box',
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      <NeuroNoise
        scale={0.55}
        speed={1}
        contrast={0}
        brightness={0.21}
        frame={980726.4869999947}
        colorBack="#00000000"
        colorMid="#FBF2FF"
        colorFront="#D7B0D0"
        style={{
          backgroundColor: '#FFFFFF',
          height: '100%',
          left: 0,
          position: 'absolute',
          top: 0,
          width: '100%',
        }}
      />
      <div
        style={{
          backgroundImage: 'url(/hero.png)',
          backgroundPosition: '50%',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          boxSizing: 'border-box',
          height: '50.25%',
          left: '11.625%',
          position: 'absolute',
          top: '24.833%',
          width: '76.625%',
        }}
      />
    </div>
  )
}
