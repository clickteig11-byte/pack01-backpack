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
    tuckX: 115,
    tuckY: 42,
    tuckRotate: -5,
    tuckScale: 0.74,
    depth: 1.55,
  },
  {
    id: 'bottle',
    hotspotId: 'bottle-pocket',
    src: '/assets/gear-bottle.png',
    alt: '32oz matte black insulated flask',
    className: 'left-[7.5%] top-[34.5%] w-[9.8%]',
    tuckX: 95,
    tuckY: 16,
    tuckRotate: 4,
    tuckScale: 0.8,
    depth: 1.35,
  },
  {
    id: 'tech-pouch',
    hotspotId: 'tech-pouch',
    src: '/assets/gear-tech-pouch.png',
    alt: 'Quick-access ballistic tech pouch',
    className: 'left-[1.2%] top-[68.5%] w-[24.1%]',
    tuckX: 118,
    tuckY: -48,
    tuckRotate: 5,
    tuckScale: 0.76,
    depth: 1.75,
  },
  {
    id: 'camera-cube',
    hotspotId: 'camera-cube',
    src: '/assets/gear-camera-cube.png',
    alt: 'Rangefinder camera module',
    className: 'left-[72.8%] top-[9.2%] w-[20.2%]',
    tuckX: -118,
    tuckY: 46,
    tuckRotate: 7,
    tuckScale: 0.76,
    depth: 1.65,
  },
  {
    id: 'headphones',
    src: '/assets/gear-headphones.png',
    alt: 'Matte black studio headphones',
    className: 'left-[74.8%] top-[29.5%] w-[23.8%]',
    tuckX: -125,
    tuckY: 14,
    tuckRotate: -6,
    tuckScale: 0.74,
    depth: 1.45,
  },
  {
    id: 'notebook',
    src: '/assets/gear-notebook.png',
    alt: 'Field notebook, GaN charger, and pen',
    className: 'left-[74.5%] top-[61.5%] w-[17.7%]',
    tuckX: -115,
    tuckY: -48,
    tuckRotate: -5,
    tuckScale: 0.76,
    depth: 1.8,
  },
];

interface KnollingGearLayerProps {
  layer: GearLayerConfig;
  assemblyProgress: MotionValue<number>;
  mouseX?: MotionValue<number>;
  mouseY?: MotionValue<number>;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  onSelect?: () => void;
}

function KnollingGearLayer({
  layer,
  assemblyProgress,
  mouseX,
  mouseY,
  isHighlighted,
  isDimmed,
  onSelect,
}: KnollingGearLayerProps) {
  const tx = useTransform(assemblyProgress, [0, 1], [0, layer.tuckX]);
  const ty = useTransform(assemblyProgress, [0, 1], [0, layer.tuckY]);
  const rot = useTransform(assemblyProgress, [0, 1], [0, layer.tuckRotate]);
  const scl = useTransform(assemblyProgress, [0, 1], [1, layer.tuckScale]);
  const layerOpacity = useTransform(assemblyProgress, [0, 0.85, 1], [1, 0.92, 0.25]);

  const mx = useTransform(() => (mouseX ? mouseX.get() * layer.depth : 0));
  const my = useTransform(() => (mouseY ? mouseY.get() * layer.depth : 0));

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
      onClick={onSelect}
      className={`absolute ${layer.className} will-change-transform ${
        onSelect ? 'cursor-pointer' : 'pointer-events-none'
      }`}
    >
      <motion.img
        src={layer.src}
        alt={layer.alt}
        draggable={false}
        animate={{
          scale: isHighlighted ? 1.07 : 1,
          opacity: isDimmed ? 0.45 : 1,
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className={`w-full h-auto block select-none transition-[filter] duration-300 ${
          isHighlighted ? 'drop-shadow-[0_12px_24px_rgba(74,82,59,0.38)]' : ''
        }`}
      />
    </motion.div>
  );
}

interface KnollingStageProps {
  colorway: Colorway;
  assemblyProgress: MotionValue<number>;
  mouseX?: MotionValue<number>;
  mouseY?: MotionValue<number>;
  hotspots?: Hotspot[];
  activeHotspotId?: string;
  onSelectHotspot?: (spot: Hotspot) => void;
}

export function KnollingStage({
  colorway,
  assemblyProgress,
  mouseX,
  mouseY,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
}: KnollingStageProps) {
  const packScale = useTransform(assemblyProgress, [0, 1], [1, 1.05]);
  const packY = useTransform(assemblyProgress, [0, 1], [0, -8]);

  return (
    <div className="relative w-full aspect-[1055/840] select-none">
      {/* Surrounding 6 Independent Gear Modules (z-10 inside stage) */}
      <div className="absolute inset-0 z-10">
        {GEAR_LAYERS.map((layer) => {
          const matchedSpot = hotspots?.find((h) => h.id === layer.hotspotId);
          const isHighlighted = Boolean(
            activeHotspotId && layer.hotspotId && activeHotspotId === layer.hotspotId,
          );
          const isDimmed = Boolean(
            activeHotspotId && layer.hotspotId !== activeHotspotId,
          );

          return (
            <KnollingGearLayer
              key={layer.id}
              layer={layer}
              assemblyProgress={assemblyProgress}
              mouseX={mouseX}
              mouseY={mouseY}
              isHighlighted={isHighlighted}
              isDimmed={hotspots ? isDimmed : false}
              onSelect={
                matchedSpot && onSelectHotspot
                  ? () => onSelectHotspot(matchedSpot)
                  : undefined
              }
            />
          );
        })}
      </div>

      {/* Center Backpack Chassis (z-20 inside stage) with Real Colorway Crossfade */}
      <motion.div
        style={{
          scale: packScale,
          y: packY,
          x: mouseX,
          translateY: mouseY,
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
            className="w-full h-auto block select-none"
          />
        </AnimatePresence>
      </motion.div>

      {/* Interactive Pulsing Hotspots (z-30 inside stage) */}
      {hotspots && onSelectHotspot && (
        <div className="absolute inset-0 z-30 pointer-events-none">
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
                  className={`relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 font-mono text-[11px] font-bold transition-all duration-200 ${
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
        </div>
      )}
    </div>
  );
}
