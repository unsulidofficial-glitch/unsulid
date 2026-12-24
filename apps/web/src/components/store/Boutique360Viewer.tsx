'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import * as THREE from 'three';
import {
  ArrowRight,
  Check,
  Compass,
  Crown,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { ProductDetailData } from '@/data/products';
import type { MilestoneData } from '@/lib/catalog';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export interface Boutique360ViewerProps {
  product: ProductDetailData;
  milestone: MilestoneData;
  className?: string;
}

type StationId = 'plinth' | 'racks' | 'consultation' | 'sanctuary';

interface BoutiqueStation {
  id: StationId;
  code: string;
  label: string;
  subtitle: string;
  fx: number; // [0..1] in source interior photo
  fy: number; // [0..1] in source interior photo
  targetYawDeg: number;
  targetPitchDeg: number;
  targetFov: number;
}

const STATIONS: BoutiqueStation[] = [
  {
    id: 'plinth',
    code: '01',
    label: 'HIGH CLASS Plinth',
    subtitle: 'Center Display • Inspect & Checkout',
    fx: 0.495,
    fy: 0.72,
    targetYawDeg: 0,
    targetPitchDeg: -9,
    targetFov: 68,
  },
  {
    id: 'racks',
    code: '02',
    label: 'Glass Display Racks',
    subtitle: 'Perfume Wall & Craftsmanship',
    fx: 0.21,
    fy: 0.49,
    targetYawDeg: -52,
    targetPitchDeg: 0,
    targetFov: 66,
  },
  {
    id: 'consultation',
    code: '03',
    label: 'Consultation Bar',
    subtitle: '4,000 Bottle Fashion Milestone',
    fx: 0.76,
    fy: 0.65,
    targetYawDeg: 50,
    targetPitchDeg: -7,
    targetFov: 66,
  },
  {
    id: 'sanctuary',
    code: '04',
    label: 'Private Sanctuary',
    subtitle: 'Enter The Private Circle',
    fx: 0.498,
    fy: 0.24,
    targetYawDeg: 0,
    targetPitchDeg: 8,
    targetFov: 68,
  },
];

const SPHERE_RADIUS = 26;
// Photo spans vertical band of the 2:1 equirectangular canvas so looking up shows seamless
// limestone ceiling and looking down shows seamless travertine stone floor
const BAND_TOP = 0.22;
const BAND_BOTTOM = 0.78;

const HIGH_CLASS_ANGLES = [
  { label: 'Front', src: '/images/products/high-class-front.jpg' },
  { label: 'Studio', src: '/images/products/high-class-quiet-luxury.jpg' },
  { label: 'Detail', src: '/images/products/high-class-closeup.jpg' },
  { label: 'Lifestyle', src: '/images/products/high-class-lifestyle.jpg' },
];

function imgCoordsTo3DSphere(fx: number, fy: number): THREE.Vector3 {
  const phiU = fx * Math.PI; // Left half [0..0.5] spans phi in [0..PI]; center fx=0.5 sits at +Z (phi=PI/2)
  const v = BAND_TOP + fy * (BAND_BOTTOM - BAND_TOP);
  const lat = (0.5 - v) * Math.PI;
  return new THREE.Vector3(
    SPHERE_RADIUS * 0.9 * Math.cos(lat) * Math.cos(phiU),
    SPHERE_RADIUS * 0.9 * Math.sin(lat),
    SPHERE_RADIUS * 0.9 * Math.cos(lat) * Math.sin(phiU)
  );
}

/**
 * Generates a full 2:1 spherical equirectangular canvas from the flagship interior photo
 * with continuous ivory architectural ceiling above and travertine marble floor below
 * so 360° look up/down feels natural like inside a real flagship hall.
 */
function buildEquirectangularCanvas(
  img: HTMLImageElement,
  maxTexSize: number
): HTMLCanvasElement {
  const w = Math.min(4096, maxTexSize, Math.max(2048, img.width * 2));
  const h = Math.round(w / 2);
  const halfW = w / 2;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const bandY = Math.round(h * BAND_TOP);
  const bandH = Math.round(h * (BAND_BOTTOM - BAND_TOP));

  // 1. Upper Ceiling Cap (zenith -> wall horizon blend)
  const ceilGrad = ctx.createLinearGradient(0, 0, 0, bandY + 18);
  ceilGrad.addColorStop(0, '#EBE6DC');
  ceilGrad.addColorStop(0.65, '#F0ECE2');
  ceilGrad.addColorStop(1, '#E8E3D8');
  ctx.fillStyle = ceilGrad;
  ctx.fillRect(0, 0, w, bandY + 18);

  // Subtle architectural ceiling grid & soft recessed track lines
  ctx.strokeStyle = 'rgba(130, 122, 108, 0.14)';
  ctx.lineWidth = 2;
  for (let y = Math.round(bandY * 0.25); y < bandY; y += Math.round(bandY * 0.28)) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 252, 245, 0.65)';
  for (let x = Math.round(w / 12); x < w; x += Math.round(w / 6)) {
    ctx.beginPath();
    ctx.ellipse(x, Math.round(bandY * 0.55), 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Lower Limestone Floor Cap (horizon -> nadir blend)
  const floorTop = bandY + bandH - 18;
  const floorGrad = ctx.createLinearGradient(0, floorTop, 0, h);
  floorGrad.addColorStop(0, '#DDD5C7');
  floorGrad.addColorStop(0.45, '#D4CCBD');
  floorGrad.addColorStop(1, '#C9C0B0');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorTop, w, h - floorTop);

  // Architectural limestone floor tiles radiating smoothly
  ctx.strokeStyle = 'rgba(95, 88, 76, 0.16)';
  ctx.lineWidth = 2;
  for (let y = floorTop + 36; y < h; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  for (let x = 0; x <= w; x += Math.round(w / 16)) {
    ctx.beginPath();
    ctx.moveTo(x, floorTop);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // 3. Draw Primary + Mirrored Seamless Architectural Panorama into Mid Spherical Band
  ctx.drawImage(img, 0, bandY, halfW, bandH);
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(img, 0, bandY, halfW, bandH);
  ctx.restore();

  // Soft feather blends across ceiling & floor seams so horizon transitions smoothly
  const topFeather = ctx.createLinearGradient(0, bandY - 22, 0, bandY + 48);
  topFeather.addColorStop(0, 'rgba(235, 230, 220, 1)');
  topFeather.addColorStop(1, 'rgba(235, 230, 220, 0)');
  ctx.fillStyle = topFeather;
  ctx.fillRect(0, bandY - 22, w, 70);

  const botFeather = ctx.createLinearGradient(0, floorTop - 36, 0, floorTop + 26);
  botFeather.addColorStop(0, 'rgba(221, 213, 199, 0)');
  botFeather.addColorStop(1, 'rgba(221, 213, 199, 1)');
  ctx.fillStyle = botFeather;
  ctx.fillRect(0, floorTop - 36, w, 62);

  return canvas;
}

export const Boutique360Viewer: React.FC<Boutique360ViewerProps> = ({
  product,
  milestone,
  className,
}) => {
  const router = useRouter();
  const { addToCart, startDirectCheckout } = useCart();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const markerRefs = useRef<Record<StationId, HTMLButtonElement | null>>({
    plinth: null,
    racks: null,
    consultation: null,
    sanctuary: null,
  });

  // Smooth drone camera state (full 360° yaw + ceiling/floor pitch + spacious FOV)
  const camStateRef = useRef({
    yaw: 0,
    pitch: -3,
    fov: 78,
    targetYaw: 0,
    targetPitch: -3,
    targetFov: 78,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    userInteracted: false,
  });

  const [isLoaded, setIsLoaded] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [isCursorInside, setIsCursorInside] = useState(false);
  const [activeStation, setActiveStation] = useState<StationId | null>(null);
  const [angleIdx, setAngleIdx] = useState(0);
  const [isAdded, setIsAdded] = useState(false);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 6000);
    return () => clearTimeout(timer);
  }, []);

  // Cursor-scoped scroll lock: wheel zooms inside the 360 store; cursor outside scrolls page normally.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      const scrollBox = target?.closest('[data-boutique-scroll="true"]') as HTMLElement | null;

      e.stopPropagation();

      if (scrollBox) {
        const atTop = scrollBox.scrollTop <= 0 && e.deltaY < 0;
        const atBottom =
          scrollBox.scrollTop + scrollBox.clientHeight >= scrollBox.scrollHeight - 1 && e.deltaY > 0;
        if (atTop || atBottom || scrollBox.scrollHeight <= scrollBox.clientHeight) {
          e.preventDefault();
        }
        return;
      }

      e.preventDefault();
      camStateRef.current.userInteracted = true;
      camStateRef.current.targetFov = Math.max(
        44,
        Math.min(88, camStateRef.current.targetFov + e.deltaY * 0.032)
      );
      setShowHint(false);
    };

    const handleNativeTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-boutique-scroll="true"]')) return;
      e.preventDefault();
      e.stopPropagation();
    };

    viewport.addEventListener('wheel', handleNativeWheel, { passive: false });
    viewport.addEventListener('touchmove', handleNativeTouchMove, { passive: false });

    return () => {
      viewport.removeEventListener('wheel', handleNativeWheel);
      viewport.removeEventListener('touchmove', handleNativeTouchMove);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let sphereGeo: THREE.SphereGeometry | null = null;
    let sphereMat: THREE.MeshBasicMaterial | null = null;
    let texture: THREE.Texture | null = null;
    let rafId = 0;
    let disposed = false;

    try {
      const width = container.clientWidth || 960;
      const height = container.clientHeight || 600;

      scene = new THREE.Scene();
      scene.background = new THREE.Color('#E8E2D5');

      camera = new THREE.PerspectiveCamera(camStateRef.current.fov, width / height, 0.1, 100);
      camera.position.set(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const maxTex = renderer.capabilities.maxTextureSize || 4096;

      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;

        const eqCanvas = buildEquirectangularCanvas(img, maxTex);
        texture = new THREE.CanvasTexture(eqCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.anisotropy = Math.min(16, maxAniso);

        sphereGeo = new THREE.SphereGeometry(SPHERE_RADIUS, 72, 48);
        sphereGeo.scale(-1, 1, 1);

        sphereMat = new THREE.MeshBasicMaterial({ map: texture });
        const domeMesh = new THREE.Mesh(sphereGeo, sphereMat);
        scene?.add(domeMesh);
        setIsLoaded(true);
      };
      img.onerror = () => {
        if (!disposed) setWebglError(true);
      };
      img.src = '/images/store/boutique-interior-360.jpg';

      const handleResize = () => {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      };

      window.addEventListener('resize', handleResize);

      const stationVectors = STATIONS.map((s) => ({
        id: s.id,
        vec: imgCoordsTo3DSphere(s.fx, s.fy),
      }));

      const animate = () => {
        if (disposed || !renderer || !scene || !camera) return;

        const st = camStateRef.current;

        // Silky drone momentum interpolation
        st.yaw += (st.targetYaw - st.yaw) * 0.068;
        st.pitch += (st.targetPitch - st.pitch) * 0.068;
        st.fov += (st.targetFov - st.fov) * 0.08;

        if (Math.abs(camera.fov - st.fov) > 0.02) {
          camera.fov = st.fov;
          camera.updateProjectionMatrix();
        }

        const lat = THREE.MathUtils.degToRad(st.pitch);
        const phi = Math.PI / 2 + THREE.MathUtils.degToRad(st.yaw);

        const lookTarget = new THREE.Vector3(
          Math.cos(lat) * Math.cos(phi),
          Math.sin(lat),
          Math.cos(lat) * Math.sin(phi)
        );
        camera.lookAt(lookTarget);

        renderer.render(scene, camera);

        const cWidth = container.clientWidth;
        const cHeight = container.clientHeight;
        const camForward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);

        for (const item of stationVectors) {
          const el = markerRefs.current[item.id];
          if (!el) continue;

          const toPoint = item.vec.clone().normalize();
          const inFront = camForward.dot(toPoint) > 0.22;

          if (!inFront) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            continue;
          }

          const projected = item.vec.clone().project(camera);
          const screenX = (projected.x * 0.5 + 0.5) * cWidth;
          const screenY = (-projected.y * 0.5 + 0.5) * cHeight;

          if (screenX < 76 || screenX > cWidth - 96 || screenY < 32 || screenY > cHeight - 36) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          } else {
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
            el.style.transform = `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, -50%)`;
          }
        }

        rafId = window.requestAnimationFrame(animate);
      };

      rafId = window.requestAnimationFrame(animate);

      return () => {
        disposed = true;
        window.removeEventListener('resize', handleResize);
        if (rafId) window.cancelAnimationFrame(rafId);
        if (renderer?.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        sphereGeo?.dispose();
        sphereMat?.dispose();
        texture?.dispose();
        renderer?.dispose();
      };
    } catch {
      setWebglError(true);
    }
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement)?.closest('[data-boutique-ui="true"]')) return;
    camStateRef.current.isDragging = true;
    camStateRef.current.userInteracted = true;
    camStateRef.current.lastX = e.clientX;
    camStateRef.current.lastY = e.clientY;
    setShowHint(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = camStateRef.current;
    if (!st.isDragging) return;
    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;

    st.targetYaw -= dx * 0.25;
    // Full ceiling (+58°) to stone floor (-58°) inspection
    st.targetPitch = Math.max(-58, Math.min(58, st.targetPitch + dy * 0.22));
  };

  const handlePointerUp = () => {
    camStateRef.current.isDragging = false;
  };

  const focusStation = (station: BoutiqueStation) => {
    camStateRef.current.userInteracted = true;
    camStateRef.current.targetYaw = station.targetYawDeg;
    camStateRef.current.targetPitch = station.targetPitchDeg;
    camStateRef.current.targetFov = station.targetFov;
    setShowHint(false);

    if (station.id === 'sanctuary') {
      router.push('/archive');
      return;
    }
    setActiveStation(station.id);
  };

  const resetView = () => {
    camStateRef.current.targetYaw = 0;
    camStateRef.current.targetPitch = -3;
    camStateRef.current.targetFov = 78;
    setActiveStation(null);
  };

  const zoomBy = (delta: number) => {
    camStateRef.current.userInteracted = true;
    camStateRef.current.targetFov = Math.max(
      44,
      Math.min(88, camStateRef.current.targetFov + delta)
    );
  };

  const handleAddToBag = () => {
    addToCart({
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg',
      size: product.availableSizes[0] || '50 ml Eau de Parfum',
      quantity: 1,
      pricePlaceholder: product.pricePlaceholder,
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleDirectCheckout = () => {
    startDirectCheckout({
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: product.gallery[0]?.src || '/images/products/high-class-quiet-luxury.jpg',
      size: product.availableSizes[0] || '50 ml Eau de Parfum',
      quantity: 1,
      pricePlaceholder: product.pricePlaceholder,
    });
    router.push('/checkout');
  };

  return (
    <div
      ref={viewportRef}
      onPointerEnter={() => setIsCursorInside(true)}
      onPointerLeave={() => {
        setIsCursorInside(false);
        handlePointerUp();
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ overscrollBehavior: 'contain' }}
      className={cn(
        'relative w-full h-[76vh] min-h-[540px] max-h-[820px] rounded-3xl overflow-hidden bg-[#E8E2D5] border border-[#08090B]/15 shadow-[0_24px_70px_rgba(8,9,11,0.16)] select-none touch-none transition-shadow duration-300',
        isCursorInside && 'ring-2 ring-[#08090B]',
        className
      )}
    >
      {/* Subtle architectural glass edge hairline */}
      <div className="pointer-events-none absolute inset-0 z-10 rounded-3xl ring-1 ring-inset ring-white/30" />

      {/* Three.js 360 Spherical Drone Room */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Clean Seamless Backdrop While WebGL Initializes */}
      {(!isLoaded || webglError) && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#E8E2D5]">
          <Image
            src="/images/store/boutique-interior-360.jpg"
            alt="UNSULID Flagship Boutique Interior"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          {webglError && (
            <div className="relative z-10 px-6 py-4 rounded-2xl bg-[#08090B]/85 backdrop-blur-md border border-white/15 text-center text-[#FAF8F3]">
              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/70 block mb-1">
                UNSULID® FLAGSHIP ATELIER
              </span>
              <p className="font-serif text-xl">Boutique Stations Ready</p>
            </div>
          )}
        </div>
      )}

      {/* Projected 3D Interactive Hotspots */}
      {isLoaded &&
        !webglError &&
        STATIONS.map((station) => {
          const isOpen = activeStation === station.id;
          return (
            <button
              key={station.id}
              ref={(el) => {
                markerRefs.current[station.id] = el;
              }}
              type="button"
              data-boutique-ui="true"
              onClick={() => focusStation(station)}
              className={cn(
                'absolute top-0 left-0 z-20 opacity-0 transition-shadow duration-300 cursor-pointer group',
                'flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full backdrop-blur-md border shadow-lg',
                isOpen
                  ? 'bg-[#FAF8F3] text-[#08090B] border-[#08090B]'
                  : 'bg-[#08090B]/85 text-[#FAF8F3] border-white/25 hover:bg-[#FAF8F3] hover:text-[#08090B] hover:border-[#08090B]'
              )}
            >
              <span
                className={cn(
                  'w-5 h-5 rounded-full text-[9px] font-mono font-bold flex items-center justify-center shrink-0',
                  isOpen
                    ? 'bg-[#08090B] text-[#FAF8F3]'
                    : 'bg-white text-[#08090B] group-hover:bg-[#08090B] group-hover:text-[#FAF8F3]'
                )}
              >
                {station.code}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] font-semibold whitespace-nowrap">
                {station.label}
              </span>
            </button>
          );
        })}

      {/* TOP HUD */}
      <div
        data-boutique-ui="true"
        className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-3 pointer-events-none"
      >
        <div className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#08090B]/82 backdrop-blur-md border border-white/15 text-[#FAF8F3]">
          {isCursorInside ? (
            <Lock className="w-3.5 h-3.5 text-[#FAF8F3]" />
          ) : (
            <Compass className="w-3.5 h-3.5 text-white/80" />
          )}
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] font-semibold">
            {isCursorInside
              ? 'Inside Store • Page Scroll Locked'
              : '360° Flagship Boutique'}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => zoomBy(-7)}
            aria-label="Zoom in"
            className="w-9 h-9 rounded-full bg-[#08090B]/82 backdrop-blur-md border border-white/15 text-white hover:bg-white hover:text-[#08090B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(7)}
            aria-label="Zoom out"
            className="w-9 h-9 rounded-full bg-[#08090B]/82 backdrop-blur-md border border-white/15 text-white hover:bg-white hover:text-[#08090B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetView}
            aria-label="Reset camera view"
            className="w-9 h-9 rounded-full bg-[#08090B]/82 backdrop-blur-md border border-white/15 text-white hover:bg-white hover:text-[#08090B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Onboarding Drag Hint */}
      {showHint && isLoaded && !activeStation && (
        <div className="pointer-events-none hidden sm:block absolute bottom-[72px] left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-[#08090B]/75 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-[0.18em] text-white/90 whitespace-nowrap">
          Drag 360° (Ceiling &amp; Floor) • Wheel to Zoom • Cursor Outside to Scroll Page
        </div>
      )}

      {/* BOTTOM NAVIGATION RAIL */}
      <div
        data-boutique-ui="true"
        className="absolute bottom-4 left-4 right-4 z-30 flex items-center justify-center pointer-events-none"
      >
        <div className="pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-full bg-[#08090B]/88 backdrop-blur-md border border-white/15 overflow-x-auto max-w-full">
          {STATIONS.map((s) => {
            const isActive = activeStation === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => focusStation(s)}
                className={cn(
                  'px-3.5 py-2 rounded-full text-[9.5px] font-mono uppercase tracking-[0.16em] font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5',
                  isActive
                    ? 'bg-[#FAF8F3] text-[#08090B]'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                )}
              >
                <span className="opacity-60">{s.code}</span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STATION 01: HIGH CLASS COUNTER DRAWER */}
      {activeStation === 'plinth' && (
        <div
          data-boutique-ui="true"
          data-boutique-scroll="true"
          style={{ overscrollBehavior: 'contain' }}
          className="absolute inset-x-4 bottom-20 sm:inset-x-auto sm:right-5 sm:top-16 sm:bottom-20 sm:w-[400px] z-40 rounded-3xl bg-[#FAF8F3]/98 backdrop-blur-xl text-[#08090B] border border-[#08090B]/20 shadow-2xl p-5 sm:p-6 flex flex-col justify-between overflow-y-auto"
        >
          <div>
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#08090B]/10 mb-4">
              <div>
                <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#08090B]/55 font-semibold block">
                  CENTER PLINTH • EDITION 01
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#08090B]">
                  {product.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveStation(null)}
                aria-label="Close counter"
                className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#08090B] mb-3 border border-[#08090B]/15">
              <Image
                src={HIGH_CLASS_ANGLES[angleIdx].src}
                alt={`UNSULID HIGH CLASS ${HIGH_CLASS_ANGLES[angleIdx].label}`}
                fill
                sizes="400px"
                className="object-cover object-center"
              />
              <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#08090B]/85 text-[#FAF8F3] text-[9px] font-mono uppercase tracking-wider">
                {HIGH_CLASS_ANGLES[angleIdx].label}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 mb-4">
              {HIGH_CLASS_ANGLES.map((ang, idx) => (
                <button
                  key={ang.label}
                  type="button"
                  onClick={() => setAngleIdx(idx)}
                  className={cn(
                    'py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider font-semibold border transition-colors cursor-pointer',
                    idx === angleIdx
                      ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B]'
                      : 'bg-white text-[#08090B]/70 border-[#08090B]/15 hover:border-[#08090B]'
                  )}
                >
                  {ang.label}
                </button>
              ))}
            </div>

            <div className="flex items-baseline justify-between mb-2">
              <span className="font-serif text-2xl font-medium text-[#08090B]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#08090B]/60">
                50 ml EDP • {product.stockStatus}
              </span>
            </div>

            <p className="text-xs font-sans text-[#08090B]/70 leading-relaxed mb-4">
              {product.description}
            </p>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#08090B]/10">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleAddToBag}
                className={cn(
                  'py-3 rounded-full border text-[10px] font-mono uppercase tracking-[0.14em] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                  isAdded
                    ? 'bg-[#08090B] text-[#FAF8F3] border-[#08090B]'
                    : 'bg-white text-[#08090B] border-[#08090B]'
                )}
              >
                {isAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
                <span>{isAdded ? 'Added' : 'Add to Bag'}</span>
              </button>

              <button
                type="button"
                onClick={handleDirectCheckout}
                className="py-3 rounded-full bg-[#08090B] text-[#FAF8F3] hover:bg-[#17191E] text-[10px] font-mono uppercase tracking-[0.14em] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <Link
              href={`/product/${product.slug}`}
              className="block text-center text-[10px] font-mono uppercase tracking-wider text-[#08090B]/60 hover:text-[#08090B] underline underline-offset-4 pt-1"
            >
              Open Full Bottle Page →
            </Link>
          </div>
        </div>
      )}

      {/* STATION 02: GLASS DISPLAY RACKS DRAWER */}
      {activeStation === 'racks' && (
        <div
          data-boutique-ui="true"
          data-boutique-scroll="true"
          style={{ overscrollBehavior: 'contain' }}
          className="absolute inset-x-4 bottom-20 sm:inset-x-auto sm:left-5 sm:top-16 sm:w-[360px] z-40 rounded-3xl bg-[#FAF8F3]/98 backdrop-blur-xl text-[#08090B] border border-[#08090B]/20 shadow-2xl p-6 space-y-4 overflow-y-auto max-h-[68vh]"
        >
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#08090B]/10">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#08090B]/55 font-semibold block">
                ATELIER SHELVES • SURAT
              </span>
              <h3 className="font-serif text-2xl font-semibold text-[#08090B]">
                Direct-Crafted Editions
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveStation(null)}
              aria-label="Close atelier drawer"
              className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs font-sans text-[#08090B]/75 leading-relaxed">
            Every bottle showcased along our tempered glass wall racks is compounded, blended,
            and aged in small batches inside our Surat atelier—delivering pure extrait-grade craft
            directly to you without retail markups.
          </p>

          <div className="space-y-2.5">
            <div className="p-3.5 rounded-2xl bg-white border border-[#08090B]/10 flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#08090B]/60">
                Origin &amp; Craft
              </span>
              <span className="text-xs font-serif font-semibold">Surat, India</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-[#08090B]/10 flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#08090B]/60">
                Current Release
              </span>
              <span className="text-xs font-serif font-semibold">HIGH CLASS (50 ml)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                const plinth = STATIONS.find((s) => s.id === 'plinth');
                if (plinth) focusStation(plinth);
              }}
              className="py-3 rounded-full bg-[#08090B] text-[#FAF8F3] text-[10px] font-mono uppercase tracking-[0.14em] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Inspect Bottle</span>
            </button>
            <Link
              href="/about"
              className="py-3 rounded-full border border-[#08090B] text-[#08090B] hover:bg-[#08090B] hover:text-[#FAF8F3] text-[10px] font-mono uppercase tracking-[0.14em] font-semibold flex items-center justify-center transition-colors"
            >
              Our Story →
            </Link>
          </div>
        </div>
      )}

      {/* STATION 03: CONSULTATION & 4,000 MILESTONE BAR DRAWER */}
      {activeStation === 'consultation' && (
        <div
          data-boutique-ui="true"
          data-boutique-scroll="true"
          style={{ overscrollBehavior: 'contain' }}
          className="absolute inset-x-4 bottom-20 sm:inset-x-auto sm:right-5 sm:top-16 sm:w-[375px] z-40 rounded-3xl bg-[#08090B]/96 backdrop-blur-xl text-[#FAF8F3] border border-white/15 shadow-2xl p-6 space-y-4 overflow-y-auto max-h-[68vh]"
        >
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-white/55 font-semibold block">
                MAISON EXPANSION TRACKER
              </span>
              <h3 className="font-serif text-2xl font-semibold text-[#FAF8F3]">
                Road to 4,000 Bottles
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveStation(null)}
              aria-label="Close milestone drawer"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs font-sans text-white/75 leading-relaxed">
            Once <strong className="text-white">4,000 Signature Bottles</strong> are claimed nationwide,
            UNSULID officially crosses from Haute Parfumerie into an invitation-only Luxury Lifestyle
            &amp; Fashion Maison.
          </p>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
              <span className="text-white/60">Live Reserve Progress</span>
              <span className="font-bold text-white">{milestone.percent}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#FAF8F3] rounded-full transition-all duration-700"
                style={{ width: `${Math.max(4, milestone.percent)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-white/55">
              <span>{milestone.soldBottles} bottles placed</span>
              <span>{milestone.remainingBottles.toLocaleString('en-IN')} remaining</span>
            </div>
          </div>

          <Link
            href="/archive"
            className="w-full py-3.5 rounded-full bg-[#FAF8F3] text-[#08090B] hover:bg-white text-[10.5px] font-mono uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Enter The Private Circle →</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Boutique360Viewer;
