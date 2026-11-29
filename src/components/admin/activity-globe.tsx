import { Component, useEffect, useMemo, useState, type ReactNode } from "react";
import { BackSide, BufferGeometry, Float32BufferAttribute } from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";

function toSpherePoint(latitude: number, longitude: number, radius: number) {
  const polar = ((90 - latitude) * Math.PI) / 180;
  const azimuth = (longitude * Math.PI) / 180;

  return [
    radius * Math.sin(polar) * Math.cos(azimuth),
    radius * Math.cos(polar),
    radius * Math.sin(polar) * Math.sin(azimuth),
  ];
}

function createGraticule() {
  const vertices: number[] = [];
  const radius = 1.005;
  const segments = 72;

  for (let latitude = -75; latitude <= 75; latitude += 15) {
    for (let segment = 0; segment < segments; segment += 1) {
      const start = (segment / segments) * 360;
      const end = ((segment + 1) / segments) * 360;
      vertices.push(
        ...toSpherePoint(latitude, start, radius),
        ...toSpherePoint(latitude, end, radius),
      );
    }
  }

  for (let longitude = 0; longitude < 360; longitude += 15) {
    for (let segment = 0; segment < segments; segment += 1) {
      const start = -90 + (segment / segments) * 180;
      const end = -90 + ((segment + 1) / segments) * 180;
      vertices.push(
        ...toSpherePoint(start, longitude, radius),
        ...toSpherePoint(end, longitude, radius),
      );
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  return geometry;
}

function GlobeSphere() {
  const graticule = useMemo(createGraticule, []);

  return (
    <group>
      <mesh>
        <sphereGeometry args={[1, 72, 48]} />
        <meshStandardMaterial
          color="#173146"
          emissive="#07131d"
          emissiveIntensity={0.55}
          roughness={0.82}
          metalness={0.12}
        />
      </mesh>
      <lineSegments geometry={graticule}>
        <lineBasicMaterial color="#7DD3FC" transparent opacity={0.18} depthWrite={false} />
      </lineSegments>
      <mesh scale={1.075}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshBasicMaterial
          color="#7DD3FC"
          transparent
          opacity={0.055}
          side={BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

class GlobeCanvasBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  override state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) return <GlobeFallback />;
    return this.props.children;
  }
}

function canRenderWebGl() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

function GlobeFallback() {
  return (
    <div className="grid h-full min-h-64 place-items-center" aria-hidden="true">
      <div className="relative grid size-48 place-items-center overflow-hidden rounded-full border border-glacier/35 bg-[radial-gradient(circle_at_32%_28%,rgba(125,211,252,0.18),#0C1C27_65%)] shadow-[0_0_60px_rgba(125,211,252,0.12)] sm:size-56">
        <div className="absolute inset-3 rounded-full border border-glacier/25" />
        <div className="absolute inset-y-2 left-1/2 w-[38%] -translate-x-1/2 rounded-[50%] border border-glacier/25" />
        <div className="absolute inset-y-2 left-1/2 w-[70%] -translate-x-1/2 rounded-[50%] border border-glacier/20" />
        <div className="absolute inset-x-2 top-1/3 h-[18%] rounded-[50%] border-y border-glacier/20" />
        <div className="absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-glacier/25" />
        <span className="relative rounded-full border border-glacier/20 bg-matte/90 px-3 py-1.5 text-center font-mono text-[9px] uppercase tracking-wider text-glacier">
          3D unavailable
        </span>
      </div>
    </div>
  );
}

export default function ActivityGlobe() {
  const [reducedMotion, setReducedMotion] = useState(true);
  const [webglAvailable, setWebglAvailable] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    setWebglAvailable(canRenderWebGl());
    preference.addEventListener("change", updatePreference);

    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  return (
    <div
      className="absolute inset-0"
      role="img"
      aria-label={
        webglAvailable
          ? "Illustrative interactive 3D globe. No user locations, regional counts, or activity markers are shown."
          : "Static decorative globe preview. 3D rendering is unavailable, and no user locations or activity markers are shown."
      }
    >
      {webglAvailable ? (
        <GlobeCanvasBoundary>
          <Canvas
            dpr={[1, 1.35]}
            camera={{ position: [0, 0, 3.25], fov: 44 }}
            fallback={<GlobeFallback />}
            gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
          >
            <ambientLight intensity={0.6} />
            <directionalLight position={[-3, 2, 4]} intensity={1.25} color="#D8F3FF" />
            <pointLight position={[2, -2, -1]} intensity={0.55} color="#7DD3FC" />
            <GlobeSphere />
            <Stars
              radius={7}
              depth={16}
              count={90}
              factor={1.1}
              saturation={0}
              fade
              speed={reducedMotion ? 0 : 0.12}
            />
            <OrbitControls
              enablePan={false}
              enableZoom
              minDistance={2.3}
              maxDistance={4.6}
              autoRotate={!reducedMotion}
              autoRotateSpeed={0.22}
              rotateSpeed={0.55}
              zoomSpeed={0.6}
            />
          </Canvas>
        </GlobeCanvasBoundary>
      ) : (
        <GlobeFallback />
      )}
    </div>
  );
}
