import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const CARD_WIDTH = 2.02;
const CARD_HEIGHT = 2.52;
const CARD_RADIUS = 0.14;
const CARD_DEPTH = 0.08;
const BEVEL_SIZE = 0.018;

const ROTATE_DURATION = 5.2;
const HOLD_DURATION = 0.65;
const SLIDE_DURATION = 0.85;
const SLIDE_DISTANCE = 3.2;

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const halfW = width / 2;
  const halfH = height / 2;
  const r = Math.min(radius, halfW, halfH);

  shape.moveTo(-halfW + r, -halfH);
  shape.lineTo(halfW - r, -halfH);
  shape.quadraticCurveTo(halfW, -halfH, halfW, -halfH + r);
  shape.lineTo(halfW, halfH - r);
  shape.quadraticCurveTo(halfW, halfH, halfW - r, halfH);
  shape.lineTo(-halfW + r, halfH);
  shape.quadraticCurveTo(-halfW, halfH, -halfW, halfH - r);
  shape.lineTo(-halfW, -halfH + r);
  shape.quadraticCurveTo(-halfW, -halfH, -halfW + r, -halfH);

  return shape;
}

function createNormalizedFaceGeometry(shape, width, height) {
  const geometry = new THREE.ShapeGeometry(shape, 24);
  const pos = geometry.attributes.position;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i += 1) {
    uvs[i * 2] = (pos.getX(i) + width / 2) / width;
    uvs[i * 2 + 1] = (pos.getY(i) + height / 2) / height;
  }

  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geometry;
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

function applyCoverFit(texture, targetWidth, targetHeight) {
  const img = texture.image;
  if (!img || !img.width || !img.height) return;

  const imageAspect = img.width / img.height;
  const cardAspect = targetWidth / targetHeight;

  if (imageAspect > cardAspect) {
    const repeatX = cardAspect / imageAspect;
    texture.repeat.set(repeatX, 1);
    texture.offset.set((1 - repeatX) / 2, 0);
  } else {
    const repeatY = imageAspect / cardAspect;
    texture.repeat.set(1, repeatY);
    texture.offset.set(0, (1 - repeatY) / 2);
  }
  texture.needsUpdate = true;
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
  const cardRefs = useRef([]);
  const materialRefs = useRef([]);
  const activeIndexRef = useRef(0);
  const phaseRef = useRef("rotate");
  const elapsedRef = useRef(0);

  const { bodyGeometry, faceGeometry, shadowGeometry, shadowTexture } = useMemo(() => {
    const shape = createRoundedRectShape(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
    const body = new THREE.ExtrudeGeometry(shape, {
      depth: CARD_DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL_SIZE,
      bevelSize: BEVEL_SIZE,
      bevelSegments: 4,
      curveSegments: 24,
    });
    body.translate(0, 0, -CARD_DEPTH / 2);

    const face = createNormalizedFaceGeometry(shape, CARD_WIDTH, CARD_HEIGHT);
    const shadow = new THREE.PlaneGeometry(CARD_WIDTH * 1.15, 0.72);
    const shadowTex = createFloorShadowTexture();

    return {
      bodyGeometry: body,
      faceGeometry: face,
      shadowGeometry: shadow,
      shadowTexture: shadowTex,
    };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeometry.dispose();
      faceGeometry.dispose();
      shadowGeometry.dispose();
      shadowTexture?.dispose();
    };
  }, [bodyGeometry, faceGeometry, shadowGeometry, shadowTexture]);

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
          applyCoverFit(texture, CARD_WIDTH, CARD_HEIGHT);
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

  const setCardOpacity = (index, opacity) => {
    const mats = materialRefs.current[index];
    if (!mats) return;
    if (mats.body) mats.body.opacity = opacity;
    if (mats.front) mats.front.opacity = opacity;
    if (mats.back) mats.back.opacity = opacity;
    if (mats.shadow) mats.shadow.opacity = opacity * 0.85;
  };

  useEffect(() => {
    if (!textureState.ready) return;
    cardRefs.current.forEach((group, index) => {
      if (!group) return;
      const isInitial = index === 0;
      group.visible = isInitial;
      group.position.set(0, -0.04, 0);
      group.rotation.set(0, 0, 0);
      setCardOpacity(index, isInitial ? 1 : 0);
    });
  }, [items, textureState.ready]);

  useFrame((_, delta) => {
    if (!animate || !textureState.ready || items.length === 0) return;

    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;

    const count = items.length;
    const activeIdx = activeIndexRef.current % count;
    const activeCard = cardRefs.current[activeIdx];
    if (!activeCard) return;

    if (phaseRef.current === "rotate") {
      const t = Math.min(elapsedRef.current / ROTATE_DURATION, 1);
      const smoothProgress = 0.35 * t + 0.65 * (0.5 - 0.5 * Math.cos(Math.PI * t));
      activeCard.visible = true;
      activeCard.position.set(0, -0.04 + Math.sin(t * Math.PI * 2) * 0.04, 0);
      activeCard.rotation.set(
        Math.sin(t * Math.PI * 2) * 0.035,
        smoothProgress * Math.PI * 2,
        0,
      );
      setCardOpacity(activeIdx, 1);

      if (t >= 1) {
        elapsedRef.current = 0;
        phaseRef.current = count > 1 ? "hold" : "rotate";
      }
      return;
    }

    if (phaseRef.current === "hold") {
      activeCard.visible = true;
      activeCard.position.set(0, -0.04, 0);
      activeCard.rotation.set(0, 0, 0);
      setCardOpacity(activeIdx, 1);

      if (elapsedRef.current >= HOLD_DURATION) {
        elapsedRef.current = 0;
        phaseRef.current = "slide";
      }
      return;
    }

    if (phaseRef.current === "slide") {
      const nextIdx = (activeIdx + 1) % count;
      const nextCard = cardRefs.current[nextIdx];
      const t = Math.min(elapsedRef.current / SLIDE_DURATION, 1);
      const eased = easeInOutCubic(t);

      activeCard.visible = true;
      activeCard.position.set(-SLIDE_DISTANCE * eased, -0.04, 0);
      activeCard.rotation.set(0, -0.22 * eased, 0);
      setCardOpacity(activeIdx, Math.max(0, 1 - eased * 1.15));

      if (nextCard) {
        nextCard.visible = true;
        nextCard.position.set(SLIDE_DISTANCE * (1 - eased), -0.04, 0);
        nextCard.rotation.set(0, 0.22 * (1 - eased), 0);
        setCardOpacity(nextIdx, Math.min(1, eased * 1.25));
      }

      if (t >= 1) {
        activeCard.visible = false;
        activeCard.position.set(0, -0.04, 0);
        activeCard.rotation.set(0, 0, 0);
        setCardOpacity(activeIdx, 0);

        if (nextCard) {
          nextCard.visible = true;
          nextCard.position.set(0, -0.04, 0);
          nextCard.rotation.set(0, 0, 0);
          setCardOpacity(nextIdx, 1);
        }

        activeIndexRef.current = nextIdx;
        phaseRef.current = "rotate";
        elapsedRef.current = 0;
      }
    }
  });

  const faceOffsetZ = CARD_DEPTH / 2 + BEVEL_SIZE + 0.002;

  return (
    <>
      <ambientLight intensity={1.8} />
      <directionalLight position={[3.5, 4.5, 5]} intensity={1.0} color="#ffffff" />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#f5e6ea" />

      {textureState.ready &&
        items.map((item, index) => {
          const texture = textureState.textures[index] || null;
          const materialKey = texture ? texture.uuid : "placeholder";
          if (!materialRefs.current[index]) {
            materialRefs.current[index] = {};
          }

          return (
            <group
              key={item.src}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              visible={index === 0}
              position={[0, -0.04, 0]}
            >
              <mesh geometry={bodyGeometry}>
                <meshStandardMaterial
                  ref={(el) => {
                    materialRefs.current[index].body = el;
                  }}
                  color="#1f1f22"
                  metalness={0.32}
                  roughness={0.38}
                  transparent
                  opacity={index === 0 ? 1 : 0}
                />
              </mesh>

              <mesh geometry={faceGeometry} position={[0, 0, faceOffsetZ]}>
                <meshStandardMaterial
                  key={`front-${materialKey}`}
                  ref={(el) => {
                    materialRefs.current[index].front = el;
                    if (el && texture) el.needsUpdate = true;
                  }}
                  map={texture}
                  color={texture ? "#ffffff" : "#e5e5e5"}
                  roughness={0.55}
                  metalness={0.04}
                  transparent
                  opacity={index === 0 ? 1 : 0}
                />
              </mesh>

              <mesh
                geometry={faceGeometry}
                position={[0, 0, -faceOffsetZ]}
                rotation={[0, Math.PI, 0]}
              >
                <meshStandardMaterial
                  key={`back-${materialKey}`}
                  ref={(el) => {
                    materialRefs.current[index].back = el;
                    if (el && texture) el.needsUpdate = true;
                  }}
                  map={texture}
                  color={texture ? "#ffffff" : "#e5e5e5"}
                  roughness={0.55}
                  metalness={0.04}
                  transparent
                  opacity={index === 0 ? 1 : 0}
                />
              </mesh>

              {shadowTexture && (
                <mesh
                  geometry={shadowGeometry}
                  position={[0, -CARD_HEIGHT / 2 - 0.16, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <meshBasicMaterial
                    ref={(el) => {
                      materialRefs.current[index].shadow = el;
                    }}
                    map={shadowTexture}
                    transparent
                    depthWrite={false}
                    opacity={index === 0 ? 0.85 : 0}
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
      className="h-full w-full object-cover object-center select-none"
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
