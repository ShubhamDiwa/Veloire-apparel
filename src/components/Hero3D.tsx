import React, { useState } from 'react';
import { ArrowUpRight, Box, RotateCw, Layers, ShoppingBag, Check } from 'lucide-react';
import {
  HERO_COLORWAYS,
  PRODUCTS,
  type Colorway,
  type ModelGeometryType,
  type Product,
} from '../data/catalog';
import { Scene3D, type CameraViewPreset, type RenderMode } from './Scene3D';

interface Hero3DProps {
  onExploreClick: () => void;
  onInspectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: string, colorway: Colorway) => void;
}

export const Hero3D: React.FC<Hero3DProps> = ({
  onExploreClick,
  onInspectProduct,
  onAddToCart,
}) => {
  const [activeType, setActiveType] = useState<'footwear' | 'apparel'>('footwear');
  const [activeColorway, setActiveColorway] = useState<Colorway>(HERO_COLORWAYS[0]);
  const [renderMode, setRenderMode] = useState<RenderMode>('studio');
  const [cameraView, setCameraView] = useState<CameraViewPreset>('3/4');
  const [added, setAdded] = useState(false);

  const modelType: ModelGeometryType = activeType === 'footwear' ? 'sneaker' : 'jacket';
  const featuredProduct = activeType === 'footwear' ? PRODUCTS[0] : PRODUCTS[1];

  const handleHeroAdd = () => {
    onAddToCart(featuredProduct, featuredProduct.sizes[1], activeColorway);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden studio-radial pt-24 pb-12 flex items-center">
      {/* Subtle Architectural Grid Lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #22d3ee 1px, transparent 1px), linear-gradient(to bottom, #a855f7 1px, transparent 1px)',
          backgroundSize: '84px 84px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl w-full px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 min-w-0 space-y-6">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-hud text-[11px] font-mono-tech tracking-[0.2em] uppercase text-[#22d3ee]">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#fb7185] animate-pulse" />
            <span>Drop 04 // Chromatic Spatial Flagship</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.4rem] font-extrabold leading-[0.96] tracking-tight text-[#f8f9ff] break-words">
            WEAR THE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#22d3ee] via-[#a855f7] to-[#fb7185]">
              NEXT DIMENSION
            </span>
          </h1>

          <p className="text-[#a7b0d6] text-base sm:text-lg leading-relaxed max-w-md">
            Chromatic footwear and 3-layer technical outerwear in luminous
            finishes. Click any piece to view its exact studio shot and flip
            into interactive 360° 3D.
          </p>

          {/* 3D Category Mode Switcher */}
          <div className="space-y-3">
            <div className="text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#9aa2c6]">
              01 // Select Spatial Specimen
            </div>
            <div className="inline-flex p-1 rounded-xl glass-hud gap-1">
              <button
                onClick={() => setActiveType('footwear')}
                className={`px-4 py-2 rounded-lg text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                  activeType === 'footwear'
                    ? 'bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] font-semibold shadow-lg'
                    : 'text-[#9aa2c6] hover:text-white'
                }`}
              >
                Footwear // APEX-01
              </button>
              <button
                onClick={() => setActiveType('apparel')}
                className={`px-4 py-2 rounded-lg text-xs font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                  activeType === 'apparel'
                    ? 'bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] font-semibold shadow-lg'
                    : 'text-[#9aa2c6] hover:text-white'
                }`}
              >
                Apparel // VORTEX 3L
              </button>
            </div>
          </div>

          {/* Live 3D Colorway Customizer */}
          <div className="space-y-3">
            <div className="flex items-center justify-between max-w-xs">
              <span className="text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#9aa2c6]">
                02 // Chromatic Finish
              </span>
              <span className="text-[11px] font-mono-tech text-[#f8f9ff]">
                {activeColorway.name}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {HERO_COLORWAYS.map((cw) => {
                const isSelected = cw.id === activeColorway.id;
                return (
                  <button
                    key={cw.id}
                    onClick={() => setActiveColorway(cw)}
                    title={cw.name}
                    className={`group relative w-9 h-9 rounded-full p-0.5 transition-transform cursor-pointer ${
                      isSelected
                        ? 'scale-110 ring-2 ring-[#22d3ee] ring-offset-2 ring-offset-[#070814]'
                        : 'opacity-75 hover:opacity-100 hover:scale-105'
                    }`}
                  >
                    <span
                      className="block w-full h-full rounded-full border border-white/25 overflow-hidden relative"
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

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onExploreClick}
              className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-gradient-to-r from-[#22d3ee] via-[#a855f7] to-[#fb7185] text-[#070814] font-semibold text-sm tracking-wide hover:brightness-110 transition-all cursor-pointer shadow-lg"
            >
              <span>EXPLORE COLLECTION</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              onClick={() => onInspectProduct(featuredProduct)}
              className="inline-flex items-center gap-2.5 px-6 py-4 rounded-full glass-hud text-[#f8f9ff] font-medium text-sm tracking-wide hover:border-[#22d3ee]/60 hover:text-[#22d3ee] transition-all cursor-pointer"
            >
              <Box className="w-4 h-4" />
              <span>OPEN 3D STUDIO</span>
            </button>
          </div>
        </div>

        {/* Right Interactive 3D Stage */}
        <div className="lg:col-span-6 relative h-[480px] sm:h-[580px] lg:h-[620px] rounded-3xl glass-hud overflow-hidden">
          <div className="absolute top-5 left-5 z-20 flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-lg bg-black/55 backdrop-blur-md border border-white/10 text-[11px] font-mono-tech text-[#f8f9ff] flex items-center gap-2">
              <RotateCw className="w-3.5 h-3.5 text-[#22d3ee] animate-spin" style={{ animationDuration: '9s' }} />
              <span>DRAG TO ORBIT 360°</span>
            </div>
          </div>

          <div className="absolute top-5 right-5 z-20 flex items-center gap-1 p-1 rounded-xl bg-black/55 backdrop-blur-md border border-white/10">
            {(['studio', 'wireframe', 'clay'] as RenderMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setRenderMode(mode)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                  renderMode === mode
                    ? 'bg-[#22d3ee] text-[#070814] font-semibold'
                    : 'text-[#9aa2c6] hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="absolute top-16 left-5 z-20 flex flex-wrap items-center gap-1 p-1 rounded-xl bg-black/55 backdrop-blur-md border border-white/10">
            {(['3/4', 'front', 'back', 'side'] as CameraViewPreset[]).map((view) => (
              <button
                key={view}
                onClick={() => setCameraView(view)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-tech uppercase tracking-wider transition cursor-pointer ${
                  cameraView === view
                    ? 'bg-[#f8f9ff] text-[#070814] font-semibold'
                    : 'text-[#9aa2c6] hover:text-white'
                }`}
              >
                {view}
              </button>
            ))}
          </div>

          <Scene3D
            modelType={modelType}
            colorway={activeColorway}
            renderMode={renderMode}
            cameraView={cameraView}
            autoRotate={cameraView === '3/4'}
            allowZoom={false}
          />

          <div className="absolute bottom-5 left-5 right-5 z-20 flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-2xl bg-black/65 backdrop-blur-md border border-white/10">
            <div className="flex items-center gap-4">
              <div>
                <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#9aa2c6]">
                  Active Specimen
                </div>
                <div className="text-sm font-semibold text-[#f8f9ff]">
                  {featuredProduct.name}
                </div>
              </div>
              <div className="h-7 w-px bg-white/10 hidden sm:block" />
              <div className="hidden sm:block">
                <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#9aa2c6]">
                  Materiality
                </div>
                <div className="text-xs font-mono-tech text-[#22d3ee] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{featuredProduct.specs[0]}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-lg font-display font-bold text-[#f8f9ff] mr-1">
                ${featuredProduct.price.toLocaleString()}
              </span>
              <button
                onClick={() => onInspectProduct(featuredProduct)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 text-[#f8f9ff] text-xs font-mono-tech uppercase tracking-wider hover:border-[#22d3ee] transition cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D View</span>
              </button>
              <button
                onClick={handleHeroAdd}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono-tech font-semibold uppercase tracking-wider transition cursor-pointer ${
                  added
                    ? 'bg-emerald-400 text-[#070814]'
                    : 'bg-gradient-to-r from-[#22d3ee] to-[#a855f7] text-[#070814] hover:brightness-110'
                }`}
              >
                {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
                <span>{added ? 'Added' : 'Add to Bag'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
