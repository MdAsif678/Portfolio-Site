import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { useExperienceStore, type QualityTier } from '@/state/useExperienceStore';
import { projects } from '@/data/portfolio.schema';
import { Starfield } from './particles/Starfield';
import { HeroPlanet } from './planet/HeroPlanet';
import { Descent } from './descent/Descent';
import { CameraRig } from './CameraRig';

const dpr: Record<QualityTier, [number, number]> = { high: [1, 1.6], medium: [1, 1.25], low: [1, 1] };

class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { useExperienceStore.getState().setWebglSupported(false); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function SpaceCanvas() {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const tier = useExperienceStore(s => s.qualityTier);
  const detail = useExperienceStore(s => s.activeProjectSlug);
  useEffect(() => {
    if (!frame.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    const element = frame.current;
    const onLoss = () => useExperienceStore.getState().setWebglSupported(false);
    element.addEventListener('webglcontextlost', onLoss, true);
    observer.observe(document.querySelector('.flight-content')!);
    const update = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => {
      element.removeEventListener('webglcontextlost', onLoss, true);
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  const active = visible && tabVisible && !detail;
  return (
    <div className="space-canvas" ref={frame} aria-hidden="true">
      <CanvasBoundary>
        <Canvas dpr={dpr[tier]} frameloop={active ? 'always' : 'demand'}
          camera={{ position: [0, 0, 22], fov: 13, near: 0.002, far: 140 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}>
          <Suspense fallback={null}>
            <CameraRig end={projects.length + 2} /><Starfield /><HeroPlanet />
            <Suspense fallback={null}><Descent end={projects.length + 2} /></Suspense>
          </Suspense>
        </Canvas>
      </CanvasBoundary>
    </div>
  );
}
