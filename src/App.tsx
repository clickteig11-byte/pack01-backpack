import { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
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
  const heroRef = useRef<HTMLElement>(null);
  const hotspotsRef = useRef<HTMLElement>(null);

  // Scroll parallax & knolling assembly for hero
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const textY = useTransform(heroScroll, [0, 1], [0, 90]);
  const textScale = useTransform(heroScroll, [0, 1], [1, 0.94]);
  const knollingScrollY = useTransform(heroScroll, [0, 1], [0, -70]);
  const knollingScrollScale = useTransform(heroScroll, [0, 1], [1, 1.04]);
  const heroAssembly = useTransform(heroScroll, [0, 0.85], [0, 1]);

  // Scroll-scrubbed knolling assembly for interactive hotspots section
  const { scrollYProgress: hotspotScroll } = useScroll({
    target: hotspotsRef,
    offset: ['start end', 'end start'],
  });
  const knollingInspectScale = useTransform(hotspotScroll, [0, 0.45, 1], [0.94, 1, 0.97]);
  const hotspotAssembly = useTransform(hotspotScroll, [0.05, 0.42, 0.72, 1], [0.75, 0, 0, 0.8]);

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
    <div className="min-h-screen bg-[#F6F6F3] text-[#111111] overflow-x-hidden">
      {/* z-30: 100% Transparent Top Navbar (no solid bar, no hairline border, no backdrop blur) */}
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

      {/* HERO SECTION: 3-Layer Nano Banana Z-Stack */}
      <main id="top">
        <section
          ref={heroRef}
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
          className="relative w-full min-h-[100svh] bg-[#F6F6F3] flex flex-col items-center justify-start pt-16 sm:pt-14 md:pt-12 pb-6 sm:pb-10 overflow-hidden"
        >
          {/* z-0: Bright studio off-white backdrop */}
          <div className="absolute inset-0 z-0 bg-[#F6F6F3]" aria-hidden="true" />

          {/* z-10: Massive jet-black stacked display text 'CARRY EVERYTHING.' / 'FEEL NOTHING.' */}
          <motion.div
            style={{ y: textY, scale: textScale }}
            className="relative z-10 w-full px-3 sm:px-6 text-center select-none will-change-transform"
          >
            <h1 className="font-display uppercase text-[#111111] tracking-[-0.015em] leading-[0.88] text-[15.2vw] sm:text-[13.5vw] md:text-[12.2vw] lg:text-[11.5vw]">
              <span className="block">CARRY EVERYTHING.</span>
              <span className="block">FEEL NOTHING.</span>
            </h1>
          </motion.div>

          {/* z-20: Multi-layer transparent PNG knolling assembly physically IN FRONT OF 'FEEL NOTHING.' */}
          <motion.div
            style={{
              y: knollingScrollY,
              scale: knollingScrollScale,
            }}
            className="relative z-20 pointer-events-none -mt-[7vw] sm:-mt-[6.2vw] md:-mt-[5.8vw] w-[92vw] sm:w-[74vw] md:w-[58vw] lg:w-[46vw] max-w-[740px] mx-auto will-change-transform"
          >
            <KnollingStage
              colorway={selectedColor}
              assemblyProgress={heroAssembly}
              mouseX={mouseX}
              mouseY={mouseY}
            />
          </motion.div>

          {/* z-30: Minimal Subline, Live Colorway Switcher & Buy Anchor at bottom corners */}
          <div className="relative z-30 w-full px-5 sm:px-8 lg:px-10 mt-auto pt-4 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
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
                EXPLORE MODULES ↓
              </a>
              <a
                href="#buy"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-[#4A523B] text-[#F6F6F3] font-mono text-[11px] tracking-[0.12em] uppercase font-medium transition-colors"
              >
                BUY — $240
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 1: Interactive Compartment Hotspots */}
        <section
          id="compartments"
          ref={hotspotsRef}
          className="relative py-20 sm:py-28 px-5 sm:px-8 lg:px-10 border-t border-[#111111]/10"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
              <div>
                <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#4A523B] mb-3">
                  01 // MODULAR ARCHITECTURE
                </p>
                <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-tight leading-[0.92]">
                  EVERY MILLIMETER ACCOUNTED FOR.
                </h2>
              </div>
              <p className="font-sans text-sm sm:text-base text-[#111111]/75 max-w-md">
                Scroll to watch the separated gear modules converge into the 24L chassis, or
                select any pulsing anchor to inspect compartment specs and Fidlock® hardware.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Interactive Multi-Layer Knolling Stage */}
              <motion.div
                style={{ scale: knollingInspectScale }}
                className="lg:col-span-7 relative bg-[#EFEFE9] border border-[#111111]/10 p-6 sm:p-10 overflow-hidden"
              >
                <div className="flex items-center justify-between mb-4 font-mono text-[10px] tracking-[0.12em] uppercase text-[#111111]/60">
                  <span>KNOLLING ASSEMBLY // {selectedColor.name}</span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-[#4A523B] rounded-full animate-pulse" />
                    SCROLL-SCRUBBED
                  </span>
                </div>
                <div className="relative w-full max-w-[600px] mx-auto">
                  <KnollingStage
                    colorway={selectedColor}
                    assemblyProgress={hotspotAssembly}
                    hotspots={HOTSPOTS}
                    activeHotspotId={activeHotspot.id}
                    onSelectHotspot={setActiveHotspot}
                  />
                </div>
              </motion.div>

              {/* Active Hotspot Detail Panel */}
              <div className="lg:col-span-5 space-y-6">
                <div className="flex flex-wrap gap-2">
                  {HOTSPOTS.map((spot) => {
                    const isActive = activeHotspot.id === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => setActiveHotspot(spot)}
                        className={`px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] uppercase border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#111111] text-[#F6F6F3] border-[#111111]'
                            : 'bg-transparent text-[#111111]/70 border-[#111111]/20 hover:border-[#111111]'
                        }`}
                      >
                        {spot.code} // {spot.title.split(' ').slice(-2).join(' ')}
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHotspot.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white border border-[#111111]/12 p-6 sm:p-8 space-y-5"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs tracking-[0.12em] uppercase text-[#4A523B] font-semibold">
                        ZONE {activeHotspot.code}
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.08em] uppercase px-2.5 py-1 bg-[#F6F6F3] border border-[#111111]/10">
                        {activeHotspot.included
                          ? 'INCLUDED WITH PACK 01'
                          : `MODULAR ADD-ON • +$${activeHotspot.addonPrice}`}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-3xl sm:text-4xl uppercase tracking-tight">
                          {activeHotspot.title}
                        </h3>
                        <p className="font-mono text-xs uppercase tracking-wider text-[#111111]/60 mt-1">
                          {activeHotspot.subtitle}
                        </p>
                      </div>
                      <div className="w-16 h-16 shrink-0 bg-[#F6F6F3] border border-[#111111]/10 p-1.5 flex items-center justify-center">
                        <img
                          src={activeHotspot.gearImage}
                          alt={activeHotspot.title}
                          className="max-w-full max-h-full object-contain select-none"
                          draggable={false}
                        />
                      </div>
                    </div>

                    <p className="font-sans text-sm sm:text-base leading-relaxed text-[#111111]/80">
                      {activeHotspot.description}
                    </p>

                    <ul className="space-y-2 pt-2 border-t border-[#111111]/10">
                      {activeHotspot.specs.map((spec) => (
                        <li
                          key={spec}
                          className="flex items-center gap-2.5 font-mono text-xs text-[#111111]/85"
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
                        className="w-full py-3.5 bg-[#4A523B] hover:bg-[#111111] text-[#F6F6F3] font-mono text-xs tracking-[0.12em] uppercase font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        ADD MODULE TO BAG — ${activeHotspot.addonPrice}
                      </button>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Cordura Ballistic Spec Breakdown */}
        <section
          id="specs"
          className="py-20 sm:py-28 px-5 sm:px-8 lg:px-10 border-t border-[#111111]/10 bg-[#EFEFE9]/60"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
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
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpecCategory.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
              >
                {activeSpecCategory.metrics.map((m) => (
                  <div
                    key={m.code}
                    className="bg-[#F6F6F3] border border-[#111111]/12 p-6 flex flex-col justify-between min-h-[210px]"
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
                  </div>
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
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredReviews.map((review) => (
                <article
                  key={review.id}
                  className="bg-white border border-[#111111]/12 p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-1 text-[#4A523B]">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-current" />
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
                </article>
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
            <div className="lg:col-span-6 space-y-6">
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
                      className="w-full h-auto block select-none"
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
            </div>

            <div className="lg:col-span-6 bg-white border border-[#111111]/12 p-6 sm:p-10 space-y-8">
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
            </div>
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
