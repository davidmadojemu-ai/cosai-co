import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BackSide,
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Mesh,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
} from "three";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Line, OrbitControls, Stars } from "@react-three/drei";

type Point3 = [number, number, number];

function toSpherePoint(latitude: number, longitude: number, radius: number): Point3 {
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

const REGIONS = [
  {
    id: "north-america",
    label: "North America",
    shortLabel: "N. America",
    count: 142,
    latitude: 37.77,
    longitude: -122.42,
  },
  {
    id: "europe",
    label: "Europe",
    shortLabel: "Europe",
    count: 96,
    latitude: 51.51,
    longitude: -0.12,
  },
  {
    id: "africa",
    label: "West Africa",
    shortLabel: "Africa",
    count: 48,
    latitude: 6.52,
    longitude: 3.38,
  },
  {
    id: "asia-pacific",
    label: "Asia Pacific",
    shortLabel: "Asia Pacific",
    count: 78,
    latitude: 1.35,
    longitude: 103.82,
  },
] as const;

type RegionId = (typeof REGIONS)[number]["id"];

const CONNECTIONS: readonly [RegionId, RegionId][] = [
  ["north-america", "europe"],
  ["europe", "africa"],
  ["europe", "asia-pacific"],
];

function createConnectionCurve(from: RegionId, to: RegionId) {
  const startRegion = REGIONS.find((region) => region.id === from)!;
  const endRegion = REGIONS.find((region) => region.id === to)!;
  const start = new Vector3(...toSpherePoint(startRegion.latitude, startRegion.longitude, 1.015));
  const end = new Vector3(...toSpherePoint(endRegion.latitude, endRegion.longitude, 1.015));
  const control = start.clone().add(end).normalize().multiplyScalar(1.23);
  return new CatmullRomCurve3([start, control, end]);
}

function TravelParticle({
  curve,
  phase,
  reducedMotion,
}: {
  curve: CatmullRomCurve3;
  phase: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const progress = reducedMotion ? phase : (clock.elapsedTime * 0.06 + phase) % 1;
    meshRef.current.position.copy(curve.getPoint(progress));
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.012, 8, 8]} />
      <meshBasicMaterial color="#F6A66C" toneMapped={false} />
    </mesh>
  );
}

function GlobeSphere({
  selectedRegion,
  onRegionSelect,
  reducedMotion,
}: {
  selectedRegion: RegionId;
  onRegionSelect: (regionId: RegionId) => void;
  reducedMotion: boolean;
}) {
  const graticule = useMemo(createGraticule, []);
  const texture = useLoader(TextureLoader, "/admin-ops-globe-texture.png");
  texture.colorSpace = SRGBColorSpace;
  const arcs = useMemo(
    () =>
      CONNECTIONS.map(([from, to], index) => ({
        id: `${from}-${to}`,
        curve: createConnectionCurve(from, to),
        phase: index / CONNECTIONS.length,
      })),
    [],
  );

  return (
    <group>
      <mesh>
        <sphereGeometry args={[1, 96, 64]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#406477"
          emissiveIntensity={0.24}
          roughness={0.88}
          metalness={0.08}
        />
      </mesh>
      <lineSegments geometry={graticule}>
        <lineBasicMaterial color="#7DD3FC" transparent opacity={0.15} depthWrite={false} />
      </lineSegments>
      {arcs.map(({ id, curve, phase }) => (
        <group key={id}>
          <Line
            points={curve.getPoints(48)}
            color="#7DD3FC"
            lineWidth={1.1}
            transparent
            opacity={0.42}
          />
          <TravelParticle curve={curve} phase={phase} reducedMotion={reducedMotion} />
        </group>
      ))}
      {REGIONS.map((region) => {
        const position = toSpherePoint(region.latitude, region.longitude, 1.03);
        const active = selectedRegion === region.id;
        return (
          <group key={region.id} position={position}>
            <mesh
              onClick={(event) => {
                event.stopPropagation();
                onRegionSelect(region.id);
              }}
            >
              <sphereGeometry args={[active ? 0.033 : 0.023, 16, 16]} />
              <meshBasicMaterial color={active ? "#F6A66C" : "#7DD3FC"} toneMapped={false} />
            </mesh>
            <mesh scale={active ? 2.5 : 1.9}>
              <sphereGeometry args={[0.025, 12, 12]} />
              <meshBasicMaterial
                color={active ? "#F6A66C" : "#7DD3FC"}
                transparent
                opacity={0.16}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}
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
  const [selectedRegion, setSelectedRegion] = useState<RegionId>("north-america");
  const region = REGIONS.find((item) => item.id === selectedRegion) ?? REGIONS[0];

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
      role="group"
      aria-label="Illustrative interactive 3D globe with simulated regional activity"
    >
      <div className="absolute inset-0" aria-hidden="true">
        {webglAvailable ? (
          <GlobeCanvasBoundary>
            <Canvas
              aria-hidden="true"
              dpr={[1, 1.35]}
              camera={{ position: [0, 0, 3.25], fov: 44 }}
              fallback={<GlobeFallback />}
              gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
            >
              <ambientLight intensity={0.6} />
              <directionalLight position={[-3, 2, 4]} intensity={1.25} color="#D8F3FF" />
              <pointLight position={[2, -2, -1]} intensity={0.55} color="#7DD3FC" />
              <GlobeSphere
                selectedRegion={selectedRegion}
                onRegionSelect={setSelectedRegion}
                reducedMotion={reducedMotion}
              />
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
      <div className="absolute inset-x-3 bottom-3 flex flex-col gap-2 sm:inset-x-4 sm:bottom-4">
        <p
          aria-live="polite"
          className="w-fit rounded-lg border border-border/70 bg-background/85 px-3 py-1.5 text-[11px] text-foreground backdrop-blur"
        >
          {region.label} · {region.count} simulated creators
        </p>
        <div
          role="group"
          aria-label="Choose simulated region"
          className="flex gap-1 overflow-x-auto pb-0.5"
        >
          {REGIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selectedRegion === item.id}
              onClick={() => setSelectedRegion(item.id)}
              className={`shrink-0 rounded-md border px-2 py-1 text-[10px] backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selectedRegion === item.id ? "border-signal/50 bg-signal/15 text-foreground" : "border-border/70 bg-background/80 text-muted-foreground hover:text-foreground"}`}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
