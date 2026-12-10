import React, { useState } from 'react';
import { X, Minus, Plus, Trash2, ArrowRight, CheckCircle2, ShoppingBag } from 'lucide-react';
import type { Colorway, Product } from '../data/catalog';

export interface CartItem {
  key: string;
  product: Product;
  size: string;
  colorway: Colorway;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}) => {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      onClear();
      setCheckedOut(false);
      onClose();
    }, 2400);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#0c0e20] border-l border-white/15 h-full flex flex-col justify-between p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#22d3ee]" />
            <h3 className="font-display text-xl font-bold text-[#f8f9ff]">
              ATELIER BAG ({items.reduce((a, b) => a + b.quantity, 0)})
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full glass-hud flex items-center justify-center text-[#9aa2c6] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 space-y-4">
          {checkedOut ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-4">
              <div className="w-16 h-16 rounded-full bg-[#22d3ee]/15 border border-[#22d3ee] flex items-center justify-center text-[#22d3ee]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="font-display text-2xl font-bold text-[#f8f9ff]">
                ORDER CONFIRMED
              </h4>
              <p className="text-sm text-[#9aa2c6]">
                Your VÉLOIR Atelier pieces are being prepared with NFC digital
                passports for priority dispatch.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 text-[#9aa2c6]">
              <ShoppingBag className="w-10 h-10 opacity-30" />
              <p className="font-mono-tech text-xs uppercase tracking-widest">
                Your Atelier Bag is Empty
              </p>
              <p className="text-sm max-w-xs text-[#7981a6]">
                Click any piece to view its studio photo &amp; 3D model, or add
                directly to bag.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-20 h-24 object-cover rounded-xl bg-[#161936]"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm text-[#f8f9ff]">
                        {item.product.name}
                      </h4>
                      <button
                        onClick={() => onRemove(item.key)}
                        className="text-[#7981a6] hover:text-rose-400 transition cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] font-mono-tech text-[#9aa2c6]">
                      <span>{item.size}</span>
                      <span>•</span>
                      <span>{item.colorway.name}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center gap-2 rounded-lg bg-black/50 border border-white/10 px-2 py-1">
                      <button
                        onClick={() => onUpdateQty(item.key, -1)}
                        className="text-[#9aa2c6] hover:text-white cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-mono-tech w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQty(item.key, 1)}
                        className="text-[#9aa2c6] hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-display font-bold text-sm text-[#f8f9ff]">
                      ${(item.product.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !checkedOut && (
          <div className="pt-5 border-t border-white/10 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#9aa2c6]">
                <span>Express Air Freight</span>
                <span className="font-mono-tech text-[#22d3ee]">COMPLIMENTARY</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#f8f9ff] pt-1">
                <span>TOTAL</span>
                <span className="font-display text-xl">
                  ${subtotal.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#22d3ee] via-[#a855f7] to-[#fb7185] text-[#070814] font-semibold text-sm tracking-wide flex items-center justify-center gap-2 hover:brightness-110 transition cursor-pointer"
            >
              <span>PROCEED TO CHECKOUT</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
