import React, { useEffect, useState } from 'react';
import {
  X,
  RotateCw,
  Check,
  ShoppingBag,
  Layers,
  ShieldCheck,
  Mouse,
  Box,
  Image as ImageIcon,
} from 'lucide-react';
import type { Colorway, Product } from '../data/catalog';
import {
  Scene3D,
  type CameraViewPreset,
  type RenderMode,
  type ScrollBehaviorMode,
} from './Scene3D';

interface ProductStudioModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, colorway: Colorway) => void;
}

export const ProductStudioModal: React.FC<ProductStudioModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedColorway, setSelectedColorway] = useState<Colorway | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [renderMode, setRenderMode] = useState<RenderMode>('studio');
  const [cameraView, setCameraView] = useState<CameraViewPreset>('3/4');
  const [scrollMode, setScrollMode] = useState<ScrollBehaviorMode>('orbit');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (product) {
      setSelectedColorway(product.colorways[0]);
      setSelectedSize(product.sizes[Math.min(1, product.sizes.length - 1)]);
      setViewMode('photo');
      setCameraView('3/4');
      setRenderMode('studio');
      setTilt({ x: 0, y: 0 });
    }
  }, [product]);

  if (!product) return null;

  const activeColorway = selectedColorway || product.colorways[0];
  const activeSize = selectedSize || product.sizes[Math.min(1, product.sizes.length - 1)];

  const handleAdd = () => {
    onAddToCart(product, activeSize, activeColorway);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
    }, 1200);
  };

  const handlePhotoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 18, y: nx * 22 });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-6xl rounded-3xl bg-[#0c0e20] border border-white/15 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close Studio"
          className="absolute top-5 right-5 z-30 w-10 h-10 rounded-full glass-hud flex items-center justify-center text-[#f8f9ff] hover:text-[#22d3ee] hover:border-[#22d3ee]/60 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Viewport: Exact Clicked Photo (3D Tilt) <-> Interactive 360° 3D Model */}
        <div className="lg:col-span-7 relative h-[380px] sm:h-[480px] lg:h-[650px] studio-radial border-b lg:border-b-0 lg:border-r border-white/10 overflow-hidden">
          {/* Top-left Photo <-> 3D Switcher */}
          <div className="absolute top-5 left-5 z-20 flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-black/65 backdrop-blur-md border border-white/15 gap-1">
              <button
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono-tech uppercase tracking-wider transition cursor-pointer ${
                  viewMode === 'photo'
                    ? 'bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] font-semibold'
                    : 'text-[#9aa2c6] hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Studio Photo</span>
              </button>
              <button
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono-tech uppercase tracking-wider transition cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] font-semibold'
                    : 'text-[#9aa2c6] hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D 360° View</span>
              </button>
            </div>

            {viewMode === '3d' && (
              <button
                onClick={() =>
                  setScrollMode((prev) => (prev === 'orbit' ? 'zoom' : 'orbit'))
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/65 border border-white/15 text-[10px] font-mono-tech uppercase tracking-wider text-[#f8f9ff] hover:border-[#22d3ee] transition cursor-pointer"
                title="Toggle mouse wheel behavior"
              >
                <Mouse className="w-3 h-3 text-[#22d3ee]" />
                <span>Wheel: {scrollMode === 'orbit' ? '360° Spin' : 'Zoom'}</span>
              </button>
            )}
          </div>

          {viewMode === 'photo' ? (
            /* Exact Clicked Product Photo with Interactive 3D Perspective Tilt */
            <div
              onMouseMove={handlePhotoMouseMove}
              onMouseLeave={() => setTilt({ x: 0, y: 0 })}
              className="w-full h-full flex items-center justify-center p-8 sm:p-12"
              style={{ perspective: '1000px' }}
            >
              <div
                className="relative w-full h-full max-w-md max-h-[460px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl transition-transform duration-200 ease-out"
                style={{
                  transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.02)`,
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0 opacity-20 mix-blend-color"
                  style={{ backgroundColor: activeColorway.accent }}
                />
              </div>

              {/* Bottom CTA to switch into 360° 3D */}
              <button
                onClick={() => setViewMode('3d')}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-[#22d3ee] via-[#a855f7] to-[#fb7185] text-[#070814] font-semibold text-xs font-mono-tech uppercase tracking-wider shadow-xl hover:brightness-110 transition cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
                <span>Launch Interactive 360° 3D Model</span>
              </button>
            </div>
          ) : (
            /* Interactive 360° WebGL 3D Model */
            <>
              {/* Small reference thumbnail of the clicked image */}
              <button
                onClick={() => setViewMode('photo')}
                title="Back to Studio Photo"
                className="absolute top-5 right-18 z-20 w-12 h-12 rounded-xl overflow-hidden border border-white/25 hover:border-[#22d3ee] transition cursor-pointer shadow-lg hidden sm:block"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </button>

              <div className="absolute bottom-5 left-5 z-20 flex items-center gap-1 p-1 rounded-xl bg-black/65 border border-white/10">
                {(['studio', 'wireframe', 'clay'] as RenderMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setRenderMode(mode)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono-tech uppercase tracking-wider transition cursor-pointer ${
                      renderMode === mode
                        ? 'bg-[#22d3ee] text-[#070814] font-semibold'
                        : 'text-[#9aa2c6] hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="absolute bottom-5 right-5 z-20 flex items-center gap-1 p-1 rounded-xl bg-black/65 border border-white/10">
                {(['3/4', 'front', 'back', 'side', 'top'] as CameraViewPreset[]).map(
                  (view) => (
                    <button
                      key={view}
                      onClick={() => setCameraView(view)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono-tech uppercase tracking-wider transition cursor-pointer ${
                        cameraView === view
                          ? 'bg-[#f8f9ff] text-[#070814] font-semibold'
                          : 'text-[#9aa2c6] hover:text-white'
                      }`}
                    >
                      {view}
                    </button>
                  )
                )}
              </div>

              <Scene3D
                modelType={product.modelType}
                colorway={activeColorway}
                renderMode={renderMode}
                cameraView={cameraView}
                scrollMode={scrollMode}
                autoRotate={cameraView === '3/4'}
                allowZoom={true}
              />
            </>
          )}
        </div>

        {/* Right Product Configuration Panel */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2.5 text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#9aa2c6]">
                <span>{product.sku}</span>
                <span>•</span>
                <span className="text-[#22d3ee]">{product.category}</span>
              </div>
              <h2 className="font-display text-3xl font-bold text-[#f8f9ff] mt-2">
                {product.name}
              </h2>
              <p className="text-sm text-[#9aa2c6] mt-1">{product.subtitle}</p>
              <div className="text-2xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#22d3ee] to-[#a855f7] mt-4">
                ${product.price.toLocaleString()}
              </div>
            </div>

            <p className="text-sm text-[#c4cbe8] leading-relaxed">
              {product.description}
            </p>

            {/* Technical Specs */}
            <div className="flex flex-wrap gap-2">
              {product.specs.map((spec) => (
                <span
                  key={spec}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-[11px] font-mono-tech text-[#e2e6fa]"
                >
                  <Layers className="w-3 h-3 text-[#22d3ee]" />
                  {spec}
                </span>
              ))}
            </div>

            {/* Colorway Selector */}
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs font-mono-tech">
                <span className="uppercase tracking-wider text-[#9aa2c6]">
                  Colorway
                </span>
                <span className="text-[#f8f9ff]">{activeColorway.name}</span>
              </div>
              <div className="flex gap-3">
                {product.colorways.map((cw) => {
                  const selected = cw.id === activeColorway.id;
                  return (
                    <button
                      key={cw.id}
                      onClick={() => setSelectedColorway(cw)}
                      className={`w-10 h-10 rounded-full p-0.5 transition cursor-pointer ${
                        selected
                          ? 'ring-2 ring-[#22d3ee] ring-offset-2 ring-offset-[#0c0e20] scale-105'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      title={cw.name}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-white/25 relative overflow-hidden"
                        style={{ backgroundColor: cw.primary }}
                      >
                        <span
                          className="absolute bottom-0 right-0 w-4 h-4 rounded-tl-full"
                          style={{ backgroundColor: cw.accent }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs font-mono-tech">
                <span className="uppercase tracking-wider text-[#9aa2c6]">
                  Select Size
                </span>
                <span className="text-[#22d3ee]">{activeSize}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {product.sizes.map((size) => {
                  const isSelected = size === activeSize;
                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2.5 rounded-xl text-xs font-mono-tech uppercase transition cursor-pointer border ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] border-transparent font-semibold'
                          : 'bg-white/[0.04] text-[#c4cbe8] border-white/10 hover:border-white/30'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Add to Bag Footer */}
          <div className="pt-6 mt-6 border-t border-white/10 space-y-3">
            <button
              onClick={handleAdd}
              className={`w-full py-4 rounded-2xl font-semibold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                addedFeedback
                  ? 'bg-emerald-400 text-[#070814]'
                  : 'bg-gradient-to-r from-[#22d3ee] via-[#a855f7] to-[#fb7185] text-[#070814] hover:brightness-110'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>ADDED TO ATELIER BAG</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>ADD TO BAG — ${product.price.toLocaleString()}</span>
                </>
              )}
            </button>
            <div className="flex items-center justify-center gap-2 text-[11px] font-mono-tech text-[#9aa2c6]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#22d3ee]" />
              <span>Complimentary Express Courier &amp; NFC Authenticity Tag</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
