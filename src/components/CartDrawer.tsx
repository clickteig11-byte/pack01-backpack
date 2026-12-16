import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X, Check } from 'lucide-react';
import { useState } from 'react';

export interface CartItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const [checkedOut, setCheckedOut] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingThreshold = 240;
  const qualifiesFreeShipping = subtotal >= freeShippingThreshold;

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      onClear();
      setCheckedOut(false);
      onClose();
    }, 2200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#111111]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#F6F6F3] text-[#111111] border-l border-[#111111]/15 flex flex-col"
            aria-label="Shopping bag"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#111111]/12">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#4A523B]" />
                <span className="font-mono text-xs tracking-[0.14em] uppercase font-semibold">
                  PACK 01 // DISPATCH BAG ({items.reduce((s, i) => s + i.quantity, 0)})
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-[#111111]/70 hover:text-[#111111] transition-colors cursor-pointer"
                aria-label="Close bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free shipping bar */}
            <div className="px-6 py-3 bg-[#ECECE7] border-b border-[#111111]/10">
              <div className="flex items-center justify-between font-mono text-[11px] tracking-wider uppercase mb-1.5">
                <span>
                  {qualifiesFreeShipping
                    ? 'FREE EXPRESS SHIPPING UNLOCKED'
                    : `ADD $${freeShippingThreshold - subtotal} FOR FREE EXPRESS SHIPPING`}
                </span>
                <span>{Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))}%</span>
              </div>
              <div className="w-full h-1 bg-[#111111]/10 overflow-hidden">
                <div
                  className="h-full bg-[#4A523B] transition-all duration-300"
                  style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
              {checkedOut ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-12 h-12 rounded-full bg-[#4A523B] text-[#F6F6F3] flex items-center justify-center mb-4">
                    <Check className="w-6 h-6" />
                  </div>
                  <p className="font-display text-3xl tracking-tight uppercase mb-2">
                    ORDER CONFIRMED
                  </p>
                  <p className="font-mono text-xs text-[#111111]/70 max-w-xs">
                    Your PACK 01 modular kit is queued for dispatch. Lifetime Cordura warranty activated.
                  </p>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <p className="font-display text-3xl tracking-tight uppercase text-[#111111]/30 mb-2">
                    BAG IS EMPTY
                  </p>
                  <p className="font-mono text-xs text-[#111111]/60 max-w-xs">
                    Select your colorway and modular attachments below to build your 24L kit.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white border border-[#111111]/12 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-sans font-semibold text-sm text-[#111111] truncate">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#4A523B] mt-0.5">
                        {item.variant}
                      </p>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="inline-flex items-center border border-[#111111]/20">
                          <button
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="p-1.5 hover:bg-[#111111]/5 transition-colors cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 font-mono text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="p-1.5 hover:bg-[#111111]/5 transition-colors cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => onRemove(item.id)}
                          className="text-[#111111]/45 hover:text-[#111111] transition-colors cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-semibold whitespace-nowrap">
                      ${item.price * item.quantity}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && !checkedOut && (
              <div className="p-6 border-t border-[#111111]/12 bg-white space-y-4">
                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between text-[#111111]/70">
                    <span>SHIPPING</span>
                    <span>{qualifiesFreeShipping ? 'FREE' : '$15'}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#111111] pt-1 border-t border-[#111111]/10">
                    <span>TOTAL</span>
                    <span>${qualifiesFreeShipping ? subtotal : subtotal + 15}</span>
                  </div>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full py-4 bg-[#111111] hover:bg-[#4A523B] text-[#F6F6F3] font-mono text-xs tracking-[0.14em] uppercase font-semibold transition-colors cursor-pointer"
                >
                  CHECKOUT — ${qualifiesFreeShipping ? subtotal : subtotal + 15}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
