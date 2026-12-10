import React, { useRef, useState } from 'react';
import {
  Box,
  ShoppingBag,
  ArrowUpRight,
  Cpu,
  Shield,
  Sparkles,
  Check,
  Plus,
} from 'lucide-react';
import {
  HERO_COLORWAYS,
  PRODUCTS,
  type Colorway,
  type Product,
  type ProductCategory,
} from './data/catalog';
import { Hero3D } from './components/Hero3D';
import { Scene3D } from './components/Scene3D';
import { ProductStudioModal } from './components/ProductStudioModal';
import { CartDrawer, type CartItem } from './components/CartDrawer';

export function App() {
  const [filter, setFilter] = useState<'all' | ProductCategory>('all');
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [quickAddedId, setQuickAddedId] = useState<string | null>(null);

  const collectionRef = useRef<HTMLElement>(null);
  const engineeringRef = useRef<HTMLElement>(null);

  const filteredProducts =
    filter === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === filter);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (
    product: Product,
    size: string,
    colorway: Colorway
  ) => {
    const key = `${product.id}-${size}-${colorway.id}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key, product, size, colorway, quantity: 1 }];
    });
  };

  const handleQuickAdd = (
    e: React.MouseEvent,
    product: Product
  ) => {
    e.stopPropagation();
    const defaultSize = product.sizes[Math.min(1, product.sizes.length - 1)];
    handleAddToCart(product, defaultSize, product.colorways[0]);
    setQuickAddedId(product.id);
    setTimeout(() => setQuickAddedId(null), 1100);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const scrollToCollection = (cat?: 'all' | ProductCategory) => {
    if (cat) setFilter(cat);
    collectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div className="min-h-screen text-[#f8f9ff] selection:bg-[#22d3ee] selection:text-[#070814]">
      {/* Sticky Glassmorphic Navigation */}
      <header className="fixed top-4 left-0 right-0 z-40 px-4 sm:px-8">
        <nav className="mx-auto max-w-7xl rounded-2xl glass-hud px-5 py-3.5 flex items-center justify-between">
          <a
            href="#"
            className="flex items-center gap-2.5 font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#f8f9ff]"
          >
            <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-tr from-[#22d3ee] to-[#a855f7] rotate-45 inline-block" />
            <span>VÉLOIR</span>
            <span className="hidden sm:inline text-[10px] font-mono-tech font-normal text-[#9aa2c6] tracking-[0.2em] ml-1">
              // ATELIER
            </span>
          </a>

          <div className="hidden md:flex items-center gap-7 text-xs font-mono-tech uppercase tracking-[0.16em] text-[#a7b0d6]">
            <button
              onClick={() => scrollToCollection('all')}
              className="hover:text-[#22d3ee] transition cursor-pointer"
            >
              Collection
            </button>
            <button
              onClick={() => scrollToCollection('footwear')}
              className="hover:text-[#a855f7] transition cursor-pointer"
            >
              Footwear
            </button>
            <button
              onClick={() => scrollToCollection('apparel')}
              className="hover:text-[#fb7185] transition cursor-pointer"
            >
              Apparel
            </button>
            <button
              onClick={() =>
                engineeringRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-[#34d399] transition cursor-pointer"
            >
              3D Lab
            </button>
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/[0.07] border border-white/15 hover:border-[#22d3ee]/70 text-xs font-mono-tech uppercase tracking-wider transition cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#22d3ee]" />
            <span>Bag ({totalItems})</span>
          </button>
        </nav>
      </header>

      {/* Hero Spatial 3D Stage */}
      <Hero3D
        onExploreClick={() => scrollToCollection('all')}
        onInspectProduct={(p) => setInspectProduct(p)}
        onAddToCart={handleAddToCart}
      />

      {/* Infinite Kinetic Marquee */}
      <div className="border-y border-white/10 bg-[#0b0d1f] py-3.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10 text-xs font-mono-tech uppercase tracking-[0.25em] text-[#9aa2c6]">
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-10">
              <span className="text-[#22d3ee]">VÉLOIR ATELIER // DROP 04</span>
              <span>•</span>
              <span className="text-[#a855f7]">CHROMATIC FOOTWEAR</span>
              <span>•</span>
              <span className="text-[#fb7185]">3-LAYER TECHNICAL OUTERWEAR</span>
              <span>•</span>
              <span>CLICK ANY PHOTO FOR 360° 3D</span>
              <span>•</span>
              <span className="text-[#34d399]">COMPLIMENTARY GLOBAL EXPRESS</span>
              <span>•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Collection Grid */}
      <section
        ref={collectionRef}
        className="mx-auto max-w-7xl px-6 lg:px-10 py-24 space-y-12"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="text-[11px] font-mono-tech uppercase tracking-[0.22em] text-[#22d3ee]">
              Curated Archive // Click Any Card for Photo + 3D
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#f8f9ff] mt-2">
              FOOTWEAR &amp; APPAREL
            </h2>
          </div>

          <div className="inline-flex p-1.5 rounded-2xl glass-hud gap-1 self-start md:self-auto">
            {(
              [
                { id: 'all', label: 'All Pieces' },
                { id: 'footwear', label: 'Footwear' },
                { id: 'apparel', label: 'Apparel' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-mono-tech uppercase tracking-wider transition cursor-pointer ${
                  filter === tab.id
                    ? 'bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] font-semibold'
                    : 'text-[#9aa2c6] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => {
            const isJustAdded = quickAddedId === product.id;
            return (
              <article
                key={product.id}
                onClick={() => setInspectProduct(product)}
                className="card-luxury rounded-3xl overflow-hidden flex flex-col justify-between group cursor-pointer"
              >
                <div className="relative h-80 bg-[#0c0e20] overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c1c] via-transparent to-transparent opacity-80" />

                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    {product.badge ? (
                      <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-mono-tech uppercase tracking-widest text-[#22d3ee]">
                        {product.badge}
                      </span>
                    ) : (
                      <span />
                    )}

                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-[11px] font-mono-tech uppercase tracking-wider text-[#f8f9ff] group-hover:bg-gradient-to-r group-hover:from-[#22d3ee] group-hover:to-[#a855f7] group-hover:text-[#070814] group-hover:border-transparent transition">
                      <Box className="w-3.5 h-3.5" />
                      <span>Photo + 3D</span>
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-5 text-[10px] font-mono-tech tracking-[0.2em] text-[#9aa2c6]">
                    {product.sku} // {product.category.toUpperCase()}
                  </div>
                </div>

                <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-bold text-[#f8f9ff]">
                        {product.name}
                      </h3>
                      <span className="font-display text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#22d3ee] to-[#fb7185]">
                        ${product.price.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-[#9aa2c6] mt-1">
                      {product.subtitle}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {product.colorways.map((cw) => (
                        <span
                          key={cw.id}
                          title={cw.name}
                          className="w-4 h-4 rounded-full border border-white/25 inline-block"
                          style={{
                            background: `linear-gradient(135deg, ${cw.primary} 50%, ${cw.accent} 50%)`,
                          }}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectProduct(product);
                        }}
                        className="px-3.5 py-2 rounded-xl border border-white/15 text-xs font-mono-tech uppercase tracking-wider text-[#e2e6fa] hover:border-[#22d3ee] transition cursor-pointer"
                      >
                        3D View
                      </button>
                      <button
                        onClick={(e) => handleQuickAdd(e, product)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono-tech font-semibold uppercase tracking-wider transition cursor-pointer ${
                          isJustAdded
                            ? 'bg-emerald-400 text-[#070814]'
                            : 'bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] hover:brightness-110'
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Spatial 3D Engineering Split Showcase */}
      <section
        ref={engineeringRef}
        className="mx-auto max-w-7xl px-6 lg:px-10 py-16"
      >
        <div className="rounded-3xl glass-hud overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-8 sm:p-12 space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#a855f7]">
              <Cpu className="w-4 h-4" />
              <span>Spatial Design Lab</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-[#f8f9ff]">
              ENGINEERED IN 3D BEFORE A SINGLE STITCH IS CUT.
            </h2>
            <p className="text-[#a7b0d6] leading-relaxed">
              Every VÉLOIR footwear last and outerwear pattern is sculpted in
              real-time spatial CAD. Inspect the exact studio photograph, then
              flip into interactive 360° 3D to check every front, side, and back
              detail.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
                <Sparkles className="w-5 h-5 text-[#22d3ee]" />
                <div className="font-semibold text-sm">
                  Dual-Density Nitrogen
                </div>
                <p className="text-xs text-[#9aa2c6]">
                  84% energy return outsole geometry with carbon shank stability.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
                <Shield className="w-5 h-5 text-[#fb7185]" />
                <div className="font-semibold text-sm">
                  28,000mm Storm Membrane
                </div>
                <p className="text-xs text-[#9aa2c6]">
                  Ultrasonically seam-welded Japanese 3L shell textiles.
                </p>
              </div>
            </div>

            <button
              onClick={() => setInspectProduct(PRODUCTS[2])}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#22d3ee] via-[#a855f7] to-[#fb7185] text-[#070814] font-semibold text-xs font-mono-tech uppercase tracking-wider hover:brightness-110 transition cursor-pointer"
            >
              <span>Inspect LUNAR-X Boot in 3D</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6 h-[420px] sm:h-[480px] studio-radial relative border-t lg:border-t-0 lg:border-l border-white/10">
            <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-black/60 border border-white/10 text-[10px] font-mono-tech uppercase tracking-widest text-[#22d3ee]">
              LUNAR-X // 3D PREVIEW
            </div>
            <Scene3D
              modelType="boot"
              colorway={HERO_COLORWAYS[1]}
              renderMode="studio"
              autoRotate={true}
              allowZoom={false}
            />
          </div>
        </div>
      </section>

      {/* Private Drop Dispatch */}
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-20">
        <div className="rounded-3xl bg-gradient-to-br from-[#161936] via-[#11132b] to-[#0a0c1e] border border-white/15 p-8 sm:p-14 text-center space-y-6">
          <div className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-[#22d3ee]">
            Private Client Access
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold max-w-2xl mx-auto">
            JOIN THE DROP 05 PRIORITY LIST
          </h2>
          <p className="text-sm sm:text-base text-[#9aa2c6] max-w-lg mx-auto">
            Receive encrypted early-access links 24 hours before public release
            for numbered footwear and atelier outerwear editions.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#22d3ee]/15 border border-[#22d3ee] text-[#22d3ee] text-xs font-mono-tech uppercase tracking-widest">
              <Check className="w-4 h-4" />
              <span>Priority Access Confirmed</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto pt-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ENTER YOUR EMAIL"
                className="w-full px-5 py-3.5 rounded-full bg-black/60 border border-white/15 text-xs font-mono-tech text-[#f8f9ff] placeholder:text-[#7981a6] focus:outline-none focus:border-[#22d3ee]"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] font-semibold text-xs font-mono-tech uppercase tracking-wider hover:brightness-110 transition cursor-pointer shrink-0"
              >
                Request Access
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Minimal Luxury Footer */}
      <footer className="border-t border-white/10 py-10 px-6 lg:px-10">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono-tech text-[#7981a6]">
          <div className="flex items-center gap-2 text-[#f8f9ff]">
            <span className="w-2 h-2 rounded-xs bg-gradient-to-tr from-[#22d3ee] to-[#a855f7] rotate-45 inline-block" />
            <span className="font-display font-bold tracking-wider">VÉLOIR</span>
            <span className="text-[#7981a6]">© 2026</span>
          </div>
          <div className="flex items-center gap-6 uppercase tracking-widest">
            <span>Paris</span>
            <span>Tokyo</span>
            <span>New York</span>
          </div>
        </div>
      </footer>

      {/* Photo + 3D Atelier Product Inspector Modal */}
      <ProductStudioModal
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Shopping Bag Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClear={() => setCart([])}
      />
    </div>
  );
}

export default App;
