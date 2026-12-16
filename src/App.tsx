import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  AnimatePresence,
} from 'framer-motion';
import { ArrowRight, Check, Plus, ShieldCheck, Star } from 'lucide-react';
import {
  ADDONS,
  COLORWAYS,
  HOTSPOTS,
  REVIEWS,
  SPEC_CATEGORIES,
  type Hotspot,
} from './data/packData';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { KnollingStage } from './components/KnollingStage';

export default function App() {
  const stageRef = useRef<HTMLElement>(null);

  // Responsive check for tailored desktop vs mobile landing choreography
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Global page scroll for top hairline & progress rail
  const { scrollYProgress: globalScroll } = useScroll();
  const smoothGlobalScroll = useSpring(globalScroll, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.0005,
  });

  // 300vh Continuous Sticky Stage Scroll
  const { scrollYProgress: rawStageScroll } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });
  const stageScroll = useSpring(rawStageScroll, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.0005,
  });

  const [isLanded, setIsLanded] = useState(false);
  const [activePhase, setActivePhase] = useState<'HERO' | 'ASSEMBLE' | 'INSPECT'>('HERO');

  useMotionValueEvent(stageScroll, 'change', (v) => {
    setIsLanded(v >= 0.64);
    if (v < 0.25) {
      setActivePhase('HERO');
    } else if (v < 0.6) {
      setActivePhase('ASSEMBLE');
    } else {
      setActivePhase('INSPECT');
    }
  });

  // Phase 1 (0% - 25%): Knolling Hero — headline & bottom bar fade out as scroll begins
  const headlineOpacity = useTransform(stageScroll, [0, 0.12, 0.25], [1, 1, 0]);
  const headlineY = useTransform(stageScroll, [0, 0.26], [0, -75]);
  const headlineScale = useTransform(stageScroll, [0, 0.26], [1, 0.92]);
  const heroBottomOpacity = useTransform(stageScroll, [0, 0.12, 0.24], [1, 0.9, 0]);
  const heroBottomY = useTransform(stageScroll, [0, 0.24], [0, 24]);

  // Phase 2 (25% - 60%): Everything flies into the centered pack + Technical Callouts appear
  const assemblyProgress = useTransform(stageScroll, [0.25, 0.59], [0, 1]);
  const calloutProgress = useTransform(stageScroll, [0.26, 0.6], [0, 1]);
  const assemblyStatusOpacity = useTransform(
    stageScroll,
    [0.24, 0.3, 0.54, 0.61],
    [0, 1, 1, 0],
  );
  const assemblyBarScale = useTransform(stageScroll, [0.25, 0.59], [0, 1]);

  // Phase 3 (60% - 100%): Packed backpack glides down-left and lands ("locks") onto its studio pedestal
  const hotspotProgress = useTransform(stageScroll, [0.76, 0.9], [0, 1]);
  const gridOpacity = useTransform(stageScroll, [0.25, 0.55, 0.82], [0, 0.6, 1]);
  const pedestalOpacity = useTransform(stageScroll, [0.6, 0.78], [0, 1]);
  const pedestalScale = useTransform(stageScroll, [0.6, 0.82], [0.94, 1]);

  // Backpack stays centered through 60%, then glides down-left onto the pedestal (60% - 82%) and locks
  const packStageX = useTransform(
    stageScroll,
    [0, 0.6, 0.82, 1],
    isDesktop ? ['0%', '0%', '-22.5%', '-22.5%'] : ['0%', '0%', '0%', '0%'],
  );
  const packStageY = useTransform(
    stageScroll,
    [0, 0.25, 0.6, 0.82, 0.86, 1],
    isDesktop
      ? ['0vh', '-4vh', '-3vh', '2.2vh', '1.2vh', '1.2vh']
      : ['0vh', '-6vh', '-8vh', '-16.5vh', '-17vh', '-17vh'],
  );
  const packStageScale = useTransform(
    stageScroll,
    [0, 0.25, 0.6, 0.82, 1],
    isDesktop ? [1, 1.04, 1.07, 0.98, 0.98] : [1, 1.02, 0.98, 0.74, 0.74],
  );

  // Landed Interactive Panel (slides in alongside the landed backpack at 64% - 82%)
  const panelOpacity = useTransform(stageScroll, [0.64, 0.82], [0, 1]);
  const panelX = useTransform(
    stageScroll,
    [0.64, 0.82],
    isDesktop ? [48, 0] : [0, 0],
  );
  const panelY = useTransform(
    stageScroll,
    [0.64, 0.82],
    isDesktop ? [0, 0] : [48, 0],
  );

  // Subtle mouse parallax on hero foreground cutout
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseX = useSpring(rawMouseX, { stiffness: 120, damping: 24 });
  const mouseY = useSpring(rawMouseY, { stiffness: 120, damping: 24 });

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawMouseX.set(nx * -18);
    rawMouseY.set(ny * -12);
  };

  const handleHeroMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  // Interactive states
  const [activeHotspot, setActiveHotspot] = useState<Hotspot>(HOTSPOTS[0]);
  const [activeSpecTab, setActiveSpecTab] = useState<string>(SPEC_CATEGORIES[0].id);
  const [reviewFilter, setReviewFilter] = useState<'ALL' | 'PHOTOGRAPHY' | 'COMMUTE' | 'TRAVEL'>('ALL');

  // Configurator & Cart state
  const [selectedColor, setSelectedColor] = useState(COLORWAYS[0]);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const addItemToCart = (newItem: Omit<CartItem, 'quantity'>) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) => (i.id === newItem.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleBuyConfigured = () => {
    setCart((prev) => {
      let next = [...prev];
      const packId = `pack01-${selectedColor.id}`;
      const existingPack = next.find((i) => i.id === packId);
      if (existingPack) {
        next = next.map((i) => (i.id === packId ? { ...i, quantity: i.quantity + 1 } : i));
      } else {
        next.push({
          id: packId,
          name: 'PACK 01 — 24L Modular Backpack',
          variant: `${selectedColor.name} • 1680D CORDURA`,
          price: 240,
          quantity: 1,
        });
      }

      for (const addonId of selectedAddons) {
        const addon = ADDONS.find((a) => a.id === addonId);
        if (!addon) continue;
        const existingAddon = next.find((i) => i.id === addon.id);
        if (existingAddon) {
          next = next.map((i) => (i.id === addon.id ? { ...i, quantity: i.quantity + 1 } : i));
        } else {
          next.push({
            id: addon.id,
            name: addon.name,
            variant: addon.spec,
            price: addon.price,
            quantity: 1,
          });
        }
      }
      return next;
    });
    setIsCartOpen(true);
  };

  const handleQuickBuyNav = () => {
    if (cart.length > 0) {
      setIsCartOpen(true);
    } else {
      addItemToCart({
        id: `pack01-${selectedColor.id}`,
        name: 'PACK 01 — 24L Modular Backpack',
        variant: `${selectedColor.name} • 1680D CORDURA`,
        price: 240,
      });
    }
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const removeCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const totalItemsInBag = cart.reduce((sum, i) => sum + i.quantity, 0);
  const configuredTotal =
    240 +
    selectedAddons.reduce((sum, id) => {
      const found = ADDONS.find((a) => a.id === id);
      return sum + (found ? found.price : 0);
    }, 0);

  const activeSpecCategory =
    SPEC_CATEGORIES.find((c) => c.id === activeSpecTab) ?? SPEC_CATEGORIES[0];

  const filteredReviews =
    reviewFilter === 'ALL' ? REVIEWS : REVIEWS.filter((r) => r.category === reviewFilter);

  return (
    <div className="min-h-screen bg-[#F6F6F3] text-[#111111]">
      {/* Scroll-Linked Top Hairline Progress */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothGlobalScroll }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#4A523B] origin-left z-50 pointer-events-none"
      />

      {/* z-30: 100% Transparent Top Navbar */}
      <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className="w-full px-5 sm:px-8 lg:px-10 pt-5 sm:pt-6 flex items-center justify-between"
        >
          <a
            href="#top"
            className="pointer-events-auto font-mono text-[11px] sm:text-xs tracking-[0.08em] uppercase text-[#111111] hover:text-[#4A523B] transition-colors"
          >
            PACK 01 // MODULAR
          </a>

          <div className="pointer-events-auto flex items-center gap-4 sm:gap-7 font-mono text-[11px] sm:text-xs tracking-[0.08em] uppercase text-[#111111]">
            <a href="#compartments" className="hidden sm:inline hover:text-[#4A523B] transition-colors">
              MODULES
            </a>
            <a href="#specs" className="hover:text-[#4A523B] transition-colors">
              SPECS
            </a>
            <a href="#reviews" className="hover:text-[#4A523B] transition-colors">
              REVIEWS
            </a>
            <button
              onClick={handleQuickBuyNav}
              className="hover:text-[#4A523B] transition-colors cursor-pointer font-medium"
            >
              {totalItemsInBag > 0 ? `BAG (${totalItemsInBag}) — $240` : 'BUY — $240'}
            </button>
          </div>
        </nav>
      </header>

      {/* Scroll-Linked Vertical Progress Rail (Desktop) */}
      <aside
        aria-label="Scroll progress indicator"
        className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3 pointer-events-auto"
      >
        <div className="flex flex-col items-end gap-2 font-mono text-[9px] tracking-[0.14em] uppercase">
          <a
            href="#top"
            className={`transition-colors ${
              activePhase === 'HERO' ? 'text-[#111111] font-bold' : 'text-[#111111]/40 hover:text-[#111111]'
            }`}
          >
            01 HERO
          </a>
          <a
            href="#compartments"
            className={`transition-colors ${
              activePhase === 'ASSEMBLE' ? 'text-[#4A523B] font-bold' : 'text-[#111111]/40 hover:text-[#111111]'
            }`}
          >
            02 ASSEMBLE
          </a>
          <a
            href="#compartments"
            className={`transition-colors ${
              activePhase === 'INSPECT' ? 'text-[#4A523B] font-bold' : 'text-[#111111]/40 hover:text-[#111111]'
            }`}
          >
            03 INSPECT
          </a>
          <a href="#specs" className="text-[#111111]/40 hover:text-[#111111] transition-colors">
            04 SPECS
          </a>
          <a href="#buy" className="text-[#111111]/40 hover:text-[#111111] transition-colors">
            05 CONFIGURE
          </a>
        </div>
        <div className="w-[2px] h-24 bg-[#111111]/12 relative overflow-hidden">
          <motion.div
            style={{ scaleY: smoothGlobalScroll }}
            className="absolute inset-0 bg-[#4A523B] origin-top"
          />
        </div>
      </aside>

      <main>
        {/* =====================================================================
            CONTINUOUS 300VH STICKY SCROLL STAGE:
            0%–35%  : Hero (CARRY EVERYTHING. FEEL NOTHING. behind 7-layer knolling)
            35%–70% : Mid-Scroll Assembly (Gear curves & tucks in + Callouts)
            70%–100%: Lands ("lays") directly into Interactive Hotspot & Colorway Configurator
           ===================================================================== */}
        <section
          id="top"
          ref={stageRef}
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
          className="relative w-full h-[300vh] bg-[#F6F6F3]"
        >
          {/* Anchor for #compartments right at the landed stage (~73% into the 300vh scroll) */}
          <div id="compartments" className="absolute top-[218vh] left-0 w-px h-px" aria-hidden="true" />

          <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between pt-16 sm:pt-14 md:pt-12 pb-5 sm:pb-8">
            {/* z-0: Bright studio off-white backdrop + subtle architectural grid */}
            <div className="absolute inset-0 z-0 bg-[#F6F6F3]" aria-hidden="true" />
            <motion.div
              aria-hidden="true"
              style={{ opacity: gridOpacity }}
              className="absolute inset-0 z-0 bg-studio-grid pointer-events-none"
            />

            {/* z-5: Landed Studio Pedestal Card (left side on desktop, upper area on mobile) */}
            <div className="absolute inset-0 z-5 pointer-events-none flex items-center justify-center px-5 sm:px-8 lg:px-10">
              <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <motion.div
                  style={{ opacity: pedestalOpacity, scale: pedestalScale }}
                  className="lg:col-span-6 relative bg-[#EFEFE9]/90 border border-[#111111]/12 h-[40vh] sm:h-[46vh] lg:h-[68vh] max-h-[620px] flex flex-col justify-between p-5 sm:p-7"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-[#111111]/60">
                    <span>CHASSIS INSPECTION // {selectedColor.name}</span>
                    <span className="flex items-center gap-1.5 text-[#4A523B] font-semibold">
                      <span className="w-1.5 h-1.5 bg-[#4A523B] rounded-full animate-pulse" />
                      CLICK HOTSPOTS 01–04
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] uppercase text-[#111111]/45">
                    <span>24L CLAMSHELL • 1.18 KG</span>
                    <span>1680D CORDURA®</span>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* z-10: Massive jet-black stacked display text 'CARRY EVERYTHING.' / 'FEEL NOTHING.' */}
            <motion.div
              style={{
                opacity: headlineOpacity,
                y: headlineY,
                scale: headlineScale,
              }}
              className="relative z-10 w-full px-3 sm:px-6 text-center select-none will-change-transform pointer-events-none"
            >
              <h1 className="font-display uppercase text-[#111111] tracking-[-0.015em] leading-[0.88] text-[15.2vw] sm:text-[13.5vw] md:text-[12.2vw] lg:text-[11.5vw]">
                <span className="block">CARRY EVERYTHING.</span>
                <span className="block">FEEL NOTHING.</span>
              </h1>
            </motion.div>

            {/* z-20: Continuous 7-Layer Knolling Stage that assembles & lands into the pedestal */}
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
              <motion.div
                style={{
                  x: packStageX,
                  y: packStageY,
                  scale: packStageScale,
                }}
                className="w-[92vw] sm:w-[74vw] md:w-[58vw] lg:w-[46vw] max-w-[700px] will-change-transform pointer-events-none"
              >
                <KnollingStage
                  colorway={selectedColor}
                  assemblyProgress={assemblyProgress}
                  calloutProgress={calloutProgress}
                  hotspotProgress={hotspotProgress}
                  mouseX={mouseX}
                  mouseY={mouseY}
                  hotspots={HOTSPOTS}
                  activeHotspotId={activeHotspot.id}
                  onSelectHotspot={setActiveHotspot}
                />
              </motion.div>
            </div>

            {/* z-25: Landed Interactive Hotspot & Colorway Configurator Panel (Right side on desktop, bottom on mobile) */}
            <div
              className={`absolute inset-0 z-25 flex items-end lg:items-center justify-center px-4 sm:px-8 lg:px-10 pb-4 lg:pb-0 ${
                isLanded ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="hidden lg:block lg:col-span-6" />

                <motion.div
                  style={{
                    opacity: panelOpacity,
                    x: panelX,
                    y: panelY,
                  }}
                  className="lg:col-span-6 space-y-3 sm:space-y-4 will-change-transform"
                >
                  <div className="hidden sm:flex items-center justify-between">
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#4A523B] font-semibold">
                        01 // MODULAR ARCHITECTURE
                      </p>
                      <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-tight leading-none mt-1">
                        EVERY MILLIMETER ACCOUNTED FOR.
                      </h2>
                    </div>
                  </div>

                  {/* Hotspot Selector Pills */}
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {HOTSPOTS.map((spot) => {
                      const isActive = activeHotspot.id === spot.id;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => setActiveHotspot(spot)}
                          className={`px-2.5 sm:px-3 py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.08em] uppercase border transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#111111] text-[#F6F6F3] border-[#111111]'
                              : 'bg-[#F6F6F3]/95 text-[#111111]/75 border-[#111111]/20 hover:border-[#111111]'
                          }`}
                        >
                          {spot.code} // {spot.title.split(' ').slice(-2).join(' ')}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Hotspot Detail Card */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeHotspot.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                      className="bg-white/95 backdrop-blur-[2px] border border-[#111111]/12 p-4 sm:p-6 space-y-3 sm:space-y-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#4A523B] font-semibold">
                          ZONE {activeHotspot.code}
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.08em] uppercase px-2 py-0.5 bg-[#F6F6F3] border border-[#111111]/10">
                          {activeHotspot.included
                            ? 'INCLUDED WITH PACK 01'
                            : `MODULAR ADD-ON • +$${activeHotspot.addonPrice}`}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-tight leading-none">
                            {activeHotspot.title}
                          </h3>
                          <p className="font-mono text-[11px] uppercase tracking-wider text-[#111111]/60 mt-1">
                            {activeHotspot.subtitle}
                          </p>
                        </div>
                        <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 bg-[#F6F6F3] border border-[#111111]/10 p-1.5 flex items-center justify-center">
                          <img
                            src={activeHotspot.gearImage}
                            alt={activeHotspot.title}
                            className="max-w-full max-h-full object-contain select-none"
                            draggable={false}
                          />
                        </div>
                      </div>

                      <p className="font-sans text-xs sm:text-sm leading-relaxed text-[#111111]/80 line-clamp-3 sm:line-clamp-none">
                        {activeHotspot.description}
                      </p>

                      <ul className="hidden sm:grid grid-cols-1 gap-1.5 pt-2 border-t border-[#111111]/10">
                        {activeHotspot.specs.map((spec) => (
                          <li
                            key={spec}
                            className="flex items-center gap-2 font-mono text-[11px] text-[#111111]/85"
                          >
                            <span className="w-1.5 h-1.5 bg-[#4A523B] shrink-0" />
                            {spec}
                          </li>
                        ))}
                      </ul>

                      {!activeHotspot.included && activeHotspot.addonPrice && (
                        <button
                          type="button"
                          onClick={() =>
                            addItemToCart({
                              id: activeHotspot.id,
                              name: activeHotspot.title,
                              variant: activeHotspot.subtitle,
                              price: activeHotspot.addonPrice!,
                            })
                          }
                          className="w-full py-2.5 sm:py-3 bg-[#4A523B] hover:bg-[#111111] text-[#F6F6F3] font-mono text-[11px] tracking-[0.12em] uppercase font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          ADD MODULE TO BAG — ${activeHotspot.addonPrice}
                        </button>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Live Colorway & Quick Configurator Strip inside Landed Stage */}
                  <div className="bg-[#EFEFE9]/95 border border-[#111111]/12 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {COLORWAYS.map((c) => {
                        const isActive = selectedColor.id === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setSelectedColor(c)}
                            aria-label={`Select ${c.name} colorway`}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 border font-mono text-[10px] tracking-[0.08em] uppercase transition-all cursor-pointer ${
                              isActive
                                ? 'border-[#111111] bg-[#111111] text-[#F6F6F3]'
                                : 'border-[#111111]/20 bg-white/80 text-[#111111]/80 hover:border-[#111111]'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 border border-white/25 shrink-0"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span>{c.name.split(' ')[0]}</span>
                          </button>
                        );
                      })}
                    </div>
                    <a
                      href="#buy"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#111111] hover:bg-[#4A523B] text-[#F6F6F3] font-mono text-[10px] tracking-[0.12em] uppercase font-semibold transition-colors"
                    >
                      CONFIGURE KIT — ${configuredTotal}
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* z-30: Mid-Scroll Assembly Status Pill (35% - 70%) */}
            <motion.div
              style={{ opacity: assemblyStatusOpacity }}
              className="pointer-events-none fixed bottom-7 left-1/2 -translate-x-1/2 z-30 hidden sm:flex items-center gap-4 bg-[#111111] text-[#F6F6F3] px-4 py-2.5 shadow-lg"
            >
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase">
                ASSEMBLING 24L CHASSIS
              </span>
              <div className="w-28 h-1 bg-[#F6F6F3]/20 overflow-hidden">
                <motion.div
                  style={{ scaleX: assemblyBarScale }}
                  className="h-full bg-[#F6F6F3] origin-left"
                />
              </div>
              <span className="font-mono text-[10px] tracking-[0.12em] text-[#F6F6F3]/70">
                6 MODULES
              </span>
            </motion.div>

            {/* z-30: Hero Bottom Bar (0% - 30% scroll) */}
            <motion.div
              style={{
                opacity: heroBottomOpacity,
                y: heroBottomY,
              }}
              className={`relative z-30 w-full px-5 sm:px-8 lg:px-10 mt-auto flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 ${
                activePhase === 'HERO' ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <p className="font-mono text-[11px] sm:text-xs tracking-[0.1em] uppercase text-[#111111]/75">
                  24L CORDURA BALLISTIC • WEATHERPROOF
                </p>
                <div
                  role="group"
                  aria-label="Select backpack colorway"
                  className="flex items-center gap-2"
                >
                  {COLORWAYS.map((c) => {
                    const isActive = selectedColor.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        title={c.name}
                        aria-label={`Switch colorway to ${c.name}`}
                        className={`flex items-center gap-1.5 px-2 py-1 border font-mono text-[10px] tracking-[0.08em] uppercase transition-all cursor-pointer ${
                          isActive
                            ? 'border-[#111111] bg-[#111111] text-[#F6F6F3]'
                            : 'border-[#111111]/20 bg-[#F6F6F3]/80 text-[#111111]/75 hover:border-[#111111]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 border border-white/25 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span className="hidden md:inline">{c.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <a
                  href="#compartments"
                  className="font-mono text-[11px] tracking-[0.1em] uppercase text-[#111111]/70 hover:text-[#111111] transition-colors"
                >
                  SCROLL TO ASSEMBLE ↓
                </a>
                <a
                  href="#buy"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-[#4A523B] text-[#F6F6F3] font-mono text-[11px] tracking-[0.12em] uppercase font-medium transition-colors"
                >
                  BUY — $240
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 2: Cordura Ballistic Spec Breakdown */}
        <section
          id="specs"
          className="py-20 sm:py-28 px-5 sm:px-8 lg:px-10 border-t border-[#111111]/10 bg-[#EFEFE9]/60"
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
            >
              <div>
                <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#4A523B] mb-3">
                  02 // TECHNICAL SPECIFICATION
                </p>
                <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-tight leading-[0.92]">
                  1680D CORDURA® BALLISTIC.
                </h2>
              </div>

              {/* Spec Category Switcher */}
              <div className="flex flex-wrap gap-2">
                {SPEC_CATEGORIES.map((cat) => {
                  const isSelected = cat.id === activeSpecTab;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveSpecTab(cat.id)}
                      className={`px-4 py-2.5 font-mono text-[11px] tracking-[0.09em] uppercase border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#111111] text-[#F6F6F3] border-[#111111]'
                          : 'bg-[#F6F6F3] text-[#111111] border-[#111111]/20 hover:border-[#111111]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpecCategory.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
              >
                {activeSpecCategory.metrics.map((m, idx) => (
                  <motion.div
                    key={m.code}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, type: 'spring', stiffness: 180, damping: 22 }}
                    whileHover={{ y: -4 }}
                    className="bg-[#F6F6F3] border border-[#111111]/12 p-6 flex flex-col justify-between min-h-[210px] transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#111111]/50">
                      <span>{m.code}</span>
                      <span className="w-2 h-2 bg-[#4A523B]" />
                    </div>
                    <div className="my-4">
                      <p className="font-display text-5xl sm:text-6xl tracking-tight text-[#111111] leading-none">
                        {m.value}
                      </p>
                      <p className="font-mono text-xs uppercase tracking-wider text-[#4A523B] font-semibold mt-2">
                        {m.label}
                      </p>
                    </div>
                    <p className="font-sans text-sm text-[#111111]/75 leading-relaxed">
                      {m.detail}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* SECTION 3: Field Reviews */}
        <section
          id="reviews"
          className="py-20 sm:py-28 px-5 sm:px-8 lg:px-10 border-t border-[#111111]/10"
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
            >
              <div>
                <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#4A523B] mb-3">
                  03 // FIELD REPORTS
                </p>
                <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-tight leading-[0.92]">
                  4.9 / 5.0 ACROSS 312 CARRIES.
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['ALL', 'PHOTOGRAPHY', 'COMMUTE', 'TRAVEL'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setReviewFilter(cat)}
                    className={`px-3.5 py-2 font-mono text-[11px] tracking-[0.08em] uppercase border transition-colors cursor-pointer ${
                      reviewFilter === cat
                        ? 'bg-[#4A523B] text-[#F6F6F3] border-[#4A523B]'
                        : 'bg-transparent text-[#111111]/75 border-[#111111]/20 hover:border-[#111111]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredReviews.map((review, idx) => (
                <motion.article
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.08, type: 'spring', stiffness: 140, damping: 22 }}
                  whileHover={{ y: -4 }}
                  className="bg-white border border-[#111111]/12 p-6 sm:p-8 flex flex-col justify-between gap-6 transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-1 text-[#4A523B]">
                        {Array.from({ length: review.rating }).map((_, starIdx) => (
                          <Star key={starIdx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      <span className="font-mono text-[11px] tracking-wider text-[#111111]/50">
                        {review.date}
                      </span>
                    </div>
                    <p className="font-sans text-sm sm:text-base leading-relaxed text-[#111111]/85">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#111111]/10 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-xs font-semibold tracking-wider">
                        {review.author}
                      </p>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#111111]/55">
                        {review.location}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-[#111111]/65">{review.role}</p>
                    <p className="font-mono text-[11px] text-[#4A523B] pt-1">
                      KIT: {review.loadout}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: Modular Configurator & Buy */}
        <section
          id="buy"
          className="py-20 sm:py-28 px-5 sm:px-8 lg:px-10 border-t border-[#111111]/10 bg-[#EFEFE9]/75"
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#4A523B]">
                04 // CONFIGURE YOUR KIT
              </p>
              <h2 className="font-display text-5xl sm:text-7xl uppercase tracking-tight leading-[0.88]">
                PACK 01 — 24L.
              </h2>
              <p className="font-sans text-base text-[#111111]/75 max-w-lg leading-relaxed">
                Includes the 24L Cordura Ballistic chassis, suspended 16-inch laptop sleeve,
                Fidlock® magnetic sternum strap, and lifetime structural warranty.
              </p>

              <div className="bg-[#F6F6F3] border border-[#111111]/12 p-6 sm:p-8 flex flex-col items-center justify-center gap-6">
                <div className="w-full flex items-center justify-between font-mono text-[10px] tracking-[0.12em] uppercase text-[#111111]/60">
                  <span>CHASSIS // {selectedColor.name}</span>
                  <span>{selectedColor.tag}</span>
                </div>

                <div className="relative w-full max-w-[300px] min-h-[340px] flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={selectedColor.id}
                      src={selectedColor.image}
                      alt={`PACK 01 ${selectedColor.name} configuration`}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                      className="w-full h-auto block select-none drop-shadow-[0_16px_28px_rgba(17,17,17,0.12)]"
                      draggable={false}
                    />
                  </AnimatePresence>
                </div>

                {selectedAddons.length > 0 && (
                  <div className="w-full pt-4 border-t border-[#111111]/10">
                    <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#4A523B] mb-3">
                      ATTACHED MODULES ({selectedAddons.length})
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <AnimatePresence>
                        {selectedAddons.map((addonId) => {
                          const addon = ADDONS.find((a) => a.id === addonId);
                          if (!addon) return null;
                          return (
                            <motion.div
                              key={addon.id}
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.85 }}
                              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                              className="flex items-center gap-2.5 px-2.5 py-2 bg-white border border-[#111111]/12"
                            >
                              <img
                                src={addon.image}
                                alt={addon.name}
                                className="w-9 h-9 object-contain select-none"
                                draggable={false}
                              />
                              <div className="font-mono text-[10px] leading-tight">
                                <p className="font-semibold text-[#111111]">{addon.name}</p>
                                <p className="text-[#4A523B]">+${addon.price}</p>
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 120, damping: 22 }}
              className="lg:col-span-6 bg-white border border-[#111111]/12 p-6 sm:p-10 space-y-8"
            >
              {/* Colorway Selector */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs tracking-[0.12em] uppercase font-semibold">
                    01 / SELECT COLORWAY
                  </span>
                  <span className="font-mono text-xs text-[#4A523B]">
                    {selectedColor.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {COLORWAYS.map((c) => {
                    const isSelected = selectedColor.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        className={`p-3.5 border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#111111] bg-[#F6F6F3]'
                            : 'border-[#111111]/15 hover:border-[#111111]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className="w-5 h-5 border border-[#111111]/20"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span className="font-mono text-[10px] tracking-wider text-[#111111]/55">
                            {c.tag}
                          </span>
                        </div>
                        <p className="font-mono text-xs font-semibold">{c.name}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Modular Add-Ons */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs tracking-[0.12em] uppercase font-semibold">
                    02 / OPTIONAL MODULES
                  </span>
                  <span className="font-mono text-xs text-[#111111]/55">
                    {selectedAddons.length} SELECTED
                  </span>
                </div>
                <div className="space-y-2.5">
                  {ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`w-full p-4 border flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#4A523B] bg-[#4A523B]/6'
                            : 'border-[#111111]/15 hover:border-[#111111]/45'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`w-5 h-5 border flex items-center justify-center transition-colors ${
                              checked
                                ? 'bg-[#4A523B] border-[#4A523B] text-[#F6F6F3]'
                                : 'border-[#111111]/30'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <div>
                            <p className="font-sans text-sm font-semibold">{addon.name}</p>
                            <p className="font-mono text-[11px] text-[#111111]/60">{addon.spec}</p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-semibold">+${addon.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Summary & Buy CTA */}
              <div className="pt-6 border-t border-[#111111]/12 space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#111111]/65">
                    CONFIGURED TOTAL
                  </span>
                  <span className="font-display text-4xl tracking-tight">
                    ${configuredTotal}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleBuyConfigured}
                  className="w-full py-4 bg-[#111111] hover:bg-[#4A523B] text-[#F6F6F3] font-mono text-xs tracking-[0.14em] uppercase font-semibold transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>BUY — ${configuredTotal}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-2 font-mono text-[11px] text-[#111111]/60 pt-1">
                  <ShieldCheck className="w-4 h-4 text-[#4A523B]" />
                  <span>FREE EXPRESS SHIPPING • 30-DAY FIELD TRIAL • LIFETIME WARRANTY</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#111111]/12 px-5 sm:px-8 lg:px-10 py-10 bg-[#F6F6F3]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] tracking-[0.1em] uppercase text-[#111111]/65">
          <span>PACK 01 // MODULAR — 24L CORDURA BALLISTIC</span>
          <span>CARRY EVERYTHING. FEEL NOTHING.</span>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={updateCartQty}
        onRemove={removeCartItem}
        onClear={() => setCart([])}
      />
    </div>
  );
}
