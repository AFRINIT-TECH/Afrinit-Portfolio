import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const MAX_WIDTH = 2.2;
const MAX_HEIGHT = 2.6;
const SLICE_OFFSETS = [-0.01, -0.005, 0, 0.005, 0.01];
const FACE_OFFSET_Z = 0.014;

const ROTATE_DURATION = 5.2;
const HOLD_DURATION = 0.65;
const SLIDE_DURATION = 0.85;
const SLIDE_DISTANCE = 3.2;

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function getPlaneSize(texture) {
  const img = texture?.image;
  if (!img || !img.width || !img.height) {
    return [2.0, 2.5];
  }
  const aspect = img.width / img.height;
  if (aspect > MAX_WIDTH / MAX_HEIGHT) {
    return [MAX_WIDTH, MAX_WIDTH / aspect];
  }
  return [MAX_HEIGHT * aspect, MAX_HEIGHT];
}

function createFloorShadowTexture() {
  if (typeof document === "undefined") return null;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.48,
  );
  gradient.addColorStop(0, "rgba(0, 0, 0, 0.22)");
  gradient.addColorStop(0.55, "rgba(0, 0, 0, 0.09)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

class WebGLErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("MerchShowcase3D WebGL fallback activated:", error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const MerchStage = ({ items, animate }) => {
  const [textureState, setTextureState] = useState({ ready: false, textures: [] });
  const itemRefs = useRef([]);
  const materialRefs = useRef([]);
  const activeIndexRef = useRef(0);
  const phaseRef = useRef("rotate");
  const elapsedRef = useRef(0);

  const { shadowGeometry, shadowTexture } = useMemo(() => {
    const shadow = new THREE.PlaneGeometry(MAX_WIDTH * 0.9, 0.65);
    const shadowTex = createFloorShadowTexture();

    return {
      shadowGeometry: shadow,
      shadowTexture: shadowTex,
    };
  }, []);

  useEffect(() => {
    return () => {
      shadowGeometry.dispose();
      shadowTexture?.dispose();
    };
  }, [shadowGeometry, shadowTexture]);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const loadedTextures = new Array(items.length).fill(null);
    let settledCount = 0;

    setTextureState({ ready: false, textures: [] });
    activeIndexRef.current = 0;
    phaseRef.current = "rotate";
    elapsedRef.current = 0;

    if (items.length === 0) {
      setTextureState({ ready: true, textures: [] });
      return undefined;
    }

    const markSettled = () => {
      settledCount += 1;
      if (!cancelled && settledCount === items.length) {
        setTextureState({ ready: true, textures: loadedTextures });
      }
    };

    items.forEach((item, index) => {
      loader.load(
        item.src,
        (texture) => {
          if (cancelled) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.wrapS = THREE.ClampToEdgeWrapping;
          texture.wrapT = THREE.ClampToEdgeWrapping;
          texture.anisotropy = 8;
          texture.needsUpdate = true;
          loadedTextures[index] = texture;
          markSettled();
        },
        undefined,
        (err) => {
          console.error(`Failed to load merch texture: ${item.src}`, err);
          markSettled();
        },
      );
    });

    return () => {
      cancelled = true;
      loadedTextures.forEach((tex) => tex?.dispose());
    };
  }, [items]);

  const itemLayouts = useMemo(() => {
    if (!textureState.ready) return [];
    return items.map((_, index) => {
      const texture = textureState.textures[index] || null;
      const [width, height] = getPlaneSize(texture);
      return {
        geometry: new THREE.PlaneGeometry(width, height),
        height,
      };
    });
  }, [items, textureState]);

  useEffect(() => {
    return () => {
      itemLayouts.forEach((layout) => layout.geometry.dispose());
    };
  }, [itemLayouts]);

  const setItemOpacity = (index, opacity) => {
    const mats = materialRefs.current[index];
    if (!mats) return;
    if (mats.front) mats.front.opacity = opacity;
    if (mats.back) mats.back.opacity = opacity;
    if (mats.slices) {
      mats.slices.forEach((sliceMat) => {
        if (sliceMat) sliceMat.opacity = opacity;
      });
    }
    if (mats.shadow) mats.shadow.opacity = opacity * 0.75;
  };

  useEffect(() => {
    if (!textureState.ready) return;
    itemRefs.current.forEach((group, index) => {
      if (!group) return;
      const isInitial = index === 0;
      group.visible = isInitial;
      group.position.set(0, -0.02, 0);
      group.rotation.set(0, 0, 0);
      setItemOpacity(index, isInitial ? 1 : 0);
    });
  }, [items, textureState.ready]);

  useFrame((_, delta) => {
    if (!animate || !textureState.ready || items.length === 0) return;

    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;

    const count = items.length;
    const activeIdx = activeIndexRef.current % count;
    const activeItem = itemRefs.current[activeIdx];
    if (!activeItem) return;

    if (phaseRef.current === "rotate") {
      const t = Math.min(elapsedRef.current / ROTATE_DURATION, 1);
      const smoothProgress = 0.35 * t + 0.65 * (0.5 - 0.5 * Math.cos(Math.PI * t));
      activeItem.visible = true;
      activeItem.position.set(0, -0.02 + Math.sin(t * Math.PI * 2) * 0.04, 0);
      activeItem.rotation.set(
        Math.sin(t * Math.PI * 2) * 0.035,
        smoothProgress * Math.PI * 2,
        0,
      );
      setItemOpacity(activeIdx, 1);

      if (t >= 1) {
        elapsedRef.current = 0;
        phaseRef.current = count > 1 ? "hold" : "rotate";
      }
      return;
    }

    if (phaseRef.current === "hold") {
      activeItem.visible = true;
      activeItem.position.set(0, -0.02, 0);
      activeItem.rotation.set(0, 0, 0);
      setItemOpacity(activeIdx, 1);

      if (elapsedRef.current >= HOLD_DURATION) {
        elapsedRef.current = 0;
        phaseRef.current = "slide";
      }
      return;
    }

    if (phaseRef.current === "slide") {
      const nextIdx = (activeIdx + 1) % count;
      const nextItem = itemRefs.current[nextIdx];
      const t = Math.min(elapsedRef.current / SLIDE_DURATION, 1);
      const eased = easeInOutCubic(t);

      activeItem.visible = true;
      activeItem.position.set(-SLIDE_DISTANCE * eased, -0.02, 0);
      activeItem.rotation.set(0, -0.22 * eased, 0);
      setItemOpacity(activeIdx, Math.max(0, 1 - eased * 1.15));

      if (nextItem) {
        nextItem.visible = true;
        nextItem.position.set(SLIDE_DISTANCE * (1 - eased), -0.02, 0);
        nextItem.rotation.set(0, 0.22 * (1 - eased), 0);
        setItemOpacity(nextIdx, Math.min(1, eased * 1.25));
      }

      if (t >= 1) {
        activeItem.visible = false;
        activeItem.position.set(0, -0.02, 0);
        activeItem.rotation.set(0, 0, 0);
        setItemOpacity(activeIdx, 0);

        if (nextItem) {
          nextItem.visible = true;
          nextItem.position.set(0, -0.02, 0);
          nextItem.rotation.set(0, 0, 0);
          setItemOpacity(nextIdx, 1);
        }

        activeIndexRef.current = nextIdx;
        phaseRef.current = "rotate";
        elapsedRef.current = 0;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={1.95} />
      <directionalLight position={[3.5, 4.5, 5]} intensity={0.95} color="#ffffff" />
      <directionalLight position={[-4, 2, -3]} intensity={0.45} color="#f5e6ea" />

      {textureState.ready &&
        items.map((item, index) => {
          const texture = textureState.textures[index] || null;
          const layout = itemLayouts[index];
          if (!layout) return null;

          const materialKey = texture ? texture.uuid : "placeholder";
          if (!materialRefs.current[index]) {
            materialRefs.current[index] = { slices: [] };
          } else if (!materialRefs.current[index].slices) {
            materialRefs.current[index].slices = [];
          }

          return (
            <group
              key={item.src}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              visible={index === 0}
              position={[0, -0.02, 0]}
            >
              {/* Front silhouette cutout */}
              <mesh geometry={layout.geometry} position={[0, 0, FACE_OFFSET_Z]}>
                <meshStandardMaterial
                  key={`front-${materialKey}`}
                  ref={(el) => {
                    materialRefs.current[index].front = el;
                    if (el && texture) el.needsUpdate = true;
                  }}
                  map={texture}
                  color="#ffffff"
                  roughness={0.72}
                  metalness={0.02}
                  transparent
                  alphaTest={0.08}
                  side={THREE.FrontSide}
                  opacity={index === 0 ? 1 : 0}
                />
              </mesh>

              {/* Back silhouette cutout */}
              <mesh
                geometry={layout.geometry}
                position={[0, 0, -FACE_OFFSET_Z]}
                rotation={[0, Math.PI, 0]}
              >
                <meshStandardMaterial
                  key={`back-${materialKey}`}
                  ref={(el) => {
                    materialRefs.current[index].back = el;
                    if (el && texture) el.needsUpdate = true;
                  }}
                  map={texture}
                  color="#ffffff"
                  roughness={0.72}
                  metalness={0.02}
                  transparent
                  alphaTest={0.08}
                  side={THREE.FrontSide}
                  opacity={index === 0 ? 1 : 0}
                />
              </mesh>

              {/* Inner silhouette depth slices (follows cutout alpha, no rectangular card) */}
              {SLICE_OFFSETS.map((zOffset, sliceIdx) => (
                <mesh
                  key={`slice-${sliceIdx}`}
                  geometry={layout.geometry}
                  position={[0, 0, zOffset]}
                >
                  <meshStandardMaterial
                    key={`slice-mat-${sliceIdx}-${materialKey}`}
                    ref={(el) => {
                      materialRefs.current[index].slices[sliceIdx] = el;
                      if (el && texture) el.needsUpdate = true;
                    }}
                    map={texture}
                    color="#e4e1dc"
                    roughness={0.88}
                    metalness={0.0}
                    transparent
                    alphaTest={0.5}
                    side={THREE.DoubleSide}
                    opacity={index === 0 ? 1 : 0}
                  />
                </mesh>
              ))}

              {/* Soft studio floor shadow directly beneath standalone merch item */}
              {shadowTexture && (
                <mesh
                  geometry={shadowGeometry}
                  position={[0, -layout.height / 2 - 0.16, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <meshBasicMaterial
                    ref={(el) => {
                      materialRefs.current[index].shadow = el;
                    }}
                    map={shadowTexture}
                    transparent
                    depthWrite={false}
                    opacity={index === 0 ? 0.75 : 0}
                  />
                </mesh>
              )}
            </group>
          );
        })}
    </>
  );
};

export const MerchShowcase3D = ({ items = [], className = "" }) => {
  const containerRef = useRef(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mediaQuery) return undefined;

    const updateMotionPreference = () => setReduceMotion(Boolean(mediaQuery.matches));
    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => setIsPageVisible(!document.hidden);
    handleVisibilityChange();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const firstItem = items[0];
  const staticFallback = firstItem ? (
    <img
      src={firstItem.src}
      alt={firstItem.alt || "Azzmar studio merchandise"}
      className="h-full w-full object-contain object-center select-none"
      loading="eager"
    />
  ) : null;

  if (!items.length || reduceMotion) {
    return <div className={`h-full w-full ${className}`}>{staticFallback}</div>;
  }

  const shouldAnimate = !reduceMotion && isVisible && isPageVisible;

  return (
    <div
      ref={containerRef}
      className={`h-full w-full ${className}`}
      role="img"
      aria-label="Azzmar studio merchandise 3D showcase"
    >
      <WebGLErrorBoundary fallback={staticFallback}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 5.2], fov: 34 }}
          frameloop={shouldAnimate ? "always" : "demand"}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        >
          <MerchStage items={items} animate={shouldAnimate} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};

export default MerchShowcase3D;
