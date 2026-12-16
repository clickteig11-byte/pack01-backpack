import {
  AnimatePresence,
  motion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import type { Colorway, Hotspot } from '../data/packData';

interface GearLayerConfig {
  id: string;
  hotspotId?: string;
  src: string;
  alt: string;
  className: string;
  // Mid-flight curved arc waypoint (at assemblyProgress = 0.45)
  arcX: number;
  arcY: number;
  arcRotate: number;
  // Final tucked compartment target (at assemblyProgress = 1)
  tuckX: number;
  tuckY: number;
  tuckRotate: number;
  tuckScale: number;
  depth: number;
}

const GEAR_LAYERS: GearLayerConfig[] = [
  {
    id: 'laptop',
    hotspotId: 'laptop-sleeve',
    src: '/assets/gear-laptop.png',
    alt: '16-inch aluminum workstation laptop',
    className: 'left-[1%] top-[7.5%] w-[24.2%]',
    arcX: 62,
    arcY: -38,
    arcRotate: -9,
    tuckX: 155,
    tuckY: 42,
    tuckRotate: -4,
    tuckScale: 0.68,
    depth: 1.55,
  },
  {
    id: 'bottle',
    hotspotId: 'bottle-pocket',
    src: '/assets/gear-bottle.png',
    alt: '32oz matte black insulated flask',
    className: 'left-[7.5%] top-[34.5%] w-[9.8%]',
    arcX: 34,
    arcY: -22,
    arcRotate: 8,
    tuckX: 120,
    tuckY: 24,
    tuckRotate: 3,
    tuckScale: 0.72,
    depth: 1.35,
  },
  {
    id: 'tech-pouch',
    hotspotId: 'tech-pouch',
    src: '/assets/gear-tech-pouch.png',
    alt: 'Quick-access ballistic tech pouch',
    className: 'left-[1.2%] top-[68.5%] w-[24.1%]',
    arcX: 48,
    arcY: 18,
    arcRotate: 10,
    tuckX: 150,
    tuckY: -56,
    tuckRotate: 4,
    tuckScale: 0.7,
    depth: 1.75,
  },
  {
    id: 'camera-cube',
    hotspotId: 'camera-cube',
    src: '/assets/gear-camera-cube.png',
    alt: 'Rangefinder camera module',
    className: 'left-[72.8%] top-[9.2%] w-[20.2%]',
    arcX: -56,
    arcY: -34,
    arcRotate: 11,
    tuckX: -158,
    tuckY: 54,
    tuckRotate: 5,
    tuckScale: 0.7,
    depth: 1.65,
  },
  {
    id: 'headphones',
    src: '/assets/gear-headphones.png',
    alt: 'Matte black studio headphones',
    className: 'left-[74.8%] top-[29.5%] w-[23.8%]',
    arcX: -62,
    arcY: -16,
    arcRotate: -10,
    tuckX: -164,
    tuckY: 18,
    tuckRotate: -4,
    tuckScale: 0.68,
    depth: 1.45,
  },
  {
    id: 'notebook',
    src: '/assets/gear-notebook.png',
    alt: 'Field notebook, GaN charger, and pen',
    className: 'left-[74.5%] top-[61.5%] w-[17.7%]',
    arcX: -54,
    arcY: 22,
    arcRotate: -9,
    tuckX: -154,
    tuckY: -52,
    tuckRotate: -4,
    tuckScale: 0.7,
    depth: 1.8,
  },
];

interface KnollingGearLayerProps {
  layer: GearLayerConfig;
  assemblyProgress: MotionValue<number>;
  mouseX?: MotionValue<number>;
  mouseY?: MotionValue<number>;
  isHighlighted?: boolean;
}

function KnollingGearLayer({
  layer,
  assemblyProgress,
  mouseX,
  mouseY,
  isHighlighted,
}: KnollingGearLayerProps) {
  // Smooth 4-keyframe curved trajectory into the backpack
  const tx = useTransform(
    assemblyProgress,
    [0, 0.45, 0.85, 1],
    [0, layer.arcX, layer.tuckX * 0.96, layer.tuckX],
  );
  const ty = useTransform(
    assemblyProgress,
    [0, 0.45, 0.85, 1],
    [0, layer.arcY, layer.tuckY * 0.92, layer.tuckY],
  );
  const rot = useTransform(
    assemblyProgress,
    [0, 0.45, 0.85, 1],
    [0, layer.arcRotate, layer.tuckRotate, layer.tuckRotate],
  );
  const scl = useTransform(
    assemblyProgress,
    [0, 0.45, 0.85, 1],
    [1, 0.92, layer.tuckScale, layer.tuckScale * 0.9],
  );
  const layerOpacity = useTransform(
    assemblyProgress,
    [0, 0.68, 0.9, 1],
    [1, 0.96, 0.35, 0],
  );

  // Mouse parallax fades out as items tuck into the pack
  const parallaxWeight = useTransform(assemblyProgress, [0, 0.6], [1, 0]);
  const mx = useTransform(() =>
    mouseX ? mouseX.get() * layer.depth * parallaxWeight.get() : 0,
  );
  const my = useTransform(() =>
    mouseY ? mouseY.get() * layer.depth * parallaxWeight.get() : 0,
  );

  return (
    <motion.div
      style={{
        x: tx,
        y: ty,
        rotate: rot,
        scale: scl,
        opacity: layerOpacity,
        translateX: mx,
        translateY: my,
      }}
      className={`absolute ${layer.className} will-change-transform pointer-events-none`}
    >
      <img
        src={layer.src}
        alt={layer.alt}
        draggable={false}
        className={`w-full h-auto block select-none transition-[filter] duration-300 ${
          isHighlighted
            ? 'drop-shadow-[0_14px_26px_rgba(74,82,59,0.45)]'
            : 'drop-shadow-[0_12px_20px_rgba(17,17,17,0.08)]'
        }`}
      />
    </motion.div>
  );
}

interface KnollingStageProps {
  colorway: Colorway;
  assemblyProgress: MotionValue<number>;
  calloutProgress?: MotionValue<number>;
  hotspotProgress?: MotionValue<number>;
  mouseX?: MotionValue<number>;
  mouseY?: MotionValue<number>;
  hotspots?: Hotspot[];
  activeHotspotId?: string;
  onSelectHotspot?: (spot: Hotspot) => void;
}

export function KnollingStage({
  colorway,
  assemblyProgress,
  calloutProgress,
  hotspotProgress,
  mouseX,
  mouseY,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
}: KnollingStageProps) {
  const packScale = useTransform(assemblyProgress, [0, 0.55, 1], [1, 1.07, 1.12]);
  const packY = useTransform(assemblyProgress, [0, 0.55, 1], [0, -6, 0]);
  const shadowOpacity = useTransform(assemblyProgress, [0, 0.5, 1], [0.06, 0.14, 0.2]);
  const shadowScale = useTransform(assemblyProgress, [0, 1], [0.85, 1.08]);

  const mxPack = useTransform(() => (mouseX ? mouseX.get() * 0.7 : 0));
  const myPack = useTransform(() => (mouseY ? mouseY.get() * 0.7 : 0));

  // Technical callout animations (mid-scroll assembly 0.35 - 0.70)
  const calloutOpacity = useTransform(
    calloutProgress ?? assemblyProgress,
    [0, 0.2, 0.5, 0.85, 1],
    [0, 1, 1, 0.9, 0],
  );
  const calloutLeftX = useTransform(
    calloutProgress ?? assemblyProgress,
    [0, 0.3, 1],
    [-22, 0, -10],
  );
  const calloutRightX = useTransform(
    calloutProgress ?? assemblyProgress,
    [0, 0.3, 1],
    [22, 0, 10],
  );

  // Hotspots reveal (landing phase 0.70 - 1.00)
  const hsOpacity = useTransform(
    hotspotProgress ?? assemblyProgress,
    [0, 0.4, 1],
    [0, 0.8, 1],
  );
  const hsScale = useTransform(
    hotspotProgress ?? assemblyProgress,
    [0, 0.6, 1],
    [0.65, 1.04, 1],
  );

  return (
    <div className="relative w-full aspect-[1055/840] select-none">
      {/* Ground Contact Shadow under the backpack */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: shadowOpacity, scale: shadowScale }}
        className="absolute left-[31%] right-[31%] bottom-[6%] h-[7%] rounded-full bg-[#111111] blur-2xl pointer-events-none z-0"
      />

      {/* Surrounding 6 Independent Gear Modules (z-10 inside stage) */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {GEAR_LAYERS.map((layer) => {
          const isHighlighted = Boolean(
            activeHotspotId && layer.hotspotId && activeHotspotId === layer.hotspotId,
          );
          return (
            <KnollingGearLayer
              key={layer.id}
              layer={layer}
              assemblyProgress={assemblyProgress}
              mouseX={mouseX}
              mouseY={mouseY}
              isHighlighted={isHighlighted}
            />
          );
        })}
      </div>

      {/* Center Backpack Chassis (z-20 inside stage) with Real Colorway Crossfade */}
      <motion.div
        style={{
          scale: packScale,
          y: packY,
          x: mxPack,
          translateY: myPack,
        }}
        className="absolute left-[25.1%] top-[1.8%] w-[45.7%] z-20 will-change-transform pointer-events-none"
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={colorway.id}
            src={colorway.image}
            alt={`PACK 01 24L ${colorway.name} Cordura backpack`}
            draggable={false}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="w-full h-auto block select-none drop-shadow-[0_18px_32px_rgba(17,17,17,0.14)]"
          />
        </AnimatePresence>
      </motion.div>

      {/* Mid-Scroll Technical Callouts (z-25 inside stage) */}
      {calloutProgress && (
        <motion.div
          style={{ opacity: calloutOpacity }}
          className="absolute inset-0 z-25 pointer-events-none hidden sm:block"
        >
          {/* Callout 1: 16" SUSPENDED SLEEVE */}
          <motion.div
            style={{ x: calloutLeftX }}
            className="absolute left-[2%] top-[21%] flex items-center gap-2"
          >
            <div className="bg-[#F6F6F3]/95 border border-[#111111]/20 px-2.5 py-1.5 shadow-sm">
              <p className="font-mono text-[9px] tracking-[0.14em] text-[#4A523B] font-semibold">
                ZONE 01 // PROTECTION
              </p>
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#111111] font-bold">
                16&quot; SUSPENDED SLEEVE
              </p>
            </div>
            <div className="w-10 md:w-16 h-px bg-[#111111]/40 relative">
              <span className="absolute right-0 -top-[3px] w-1.5 h-1.5 bg-[#4A523B] rounded-full" />
            </div>
          </motion.div>

          {/* Callout 2: MAGNETIC CAMERA CUBE */}
          <motion.div
            style={{ x: calloutRightX }}
            className="absolute right-[2%] top-[34%] flex items-center gap-2"
          >
            <div className="w-10 md:w-16 h-px bg-[#111111]/40 relative">
              <span className="absolute left-0 -top-[3px] w-1.5 h-1.5 bg-[#4A523B] rounded-full" />
            </div>
            <div className="bg-[#F6F6F3]/95 border border-[#111111]/20 px-2.5 py-1.5 shadow-sm">
              <p className="font-mono text-[9px] tracking-[0.14em] text-[#4A523B] font-semibold">
                ZONE 02 // FIDLOCK RAIL
              </p>
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#111111] font-bold">
                MAGNETIC CAMERA CUBE
              </p>
            </div>
          </motion.div>

          {/* Callout 3: 1680D CORDURA */}
          <motion.div
            style={{ x: calloutLeftX }}
            className="absolute left-[4%] bottom-[16%] flex items-center gap-2"
          >
            <div className="bg-[#111111] text-[#F6F6F3] px-3 py-1.5 shadow-sm">
              <p className="font-mono text-[9px] tracking-[0.14em] text-[#F6F6F3]/65">
                CHASSIS SHELL
              </p>
              <p className="font-mono text-[11px] tracking-[0.1em] font-bold">
                1680D CORDURA® BALLISTIC
              </p>
            </div>
            <div className="w-10 md:w-14 h-px bg-[#111111]/40 relative">
              <span className="absolute right-0 -top-[3px] w-1.5 h-1.5 bg-[#111111] rounded-full" />
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Interactive Pulsing Hotspots (z-30 inside stage) */}
      {hotspots && onSelectHotspot && (
        <motion.div
          style={{ opacity: hsOpacity, scale: hsScale }}
          className="absolute inset-0 z-30 pointer-events-none"
        >
          {hotspots.map((spot) => {
            const isActive = activeHotspotId === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => onSelectHotspot(spot)}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                aria-label={`Inspect ${spot.title}`}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#4A523B]/45 animate-ping"
                  />
                )}
                <span
                  className={`relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 font-mono text-[11px] font-bold transition-all duration-200 shadow-md ${
                    isActive
                      ? 'bg-[#4A523B] text-[#F6F6F3] scale-110 ring-4 ring-[#4A523B]/25'
                      : 'bg-[#111111] text-[#F6F6F3] hover:bg-[#4A523B] hover:scale-105'
                  }`}
                >
                  {spot.code}
                </span>
              </button>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
