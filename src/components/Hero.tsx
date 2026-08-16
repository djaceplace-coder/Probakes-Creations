import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, PerspectiveCamera, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const WEDGES_COUNT = 8;
const PI2 = Math.PI * 2;

// Generate a procedural noise texture for buttercream bump mapping
function useFrostingTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128; // Reduced for performance
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    
    // Generate soft cellular-like noise for fondant/buttercream texture
    const imgData = ctx.createImageData(128, 128);
    for (let i = 0; i < imgData.data.length; i += 4) {
      // Blend multiple frequencies of noise roughly
      const val = (Math.random() * 0.4 + Math.random() * 0.6) * 255;
      imgData.data[i] = val;
      imgData.data[i+1] = val;
      imgData.data[i+2] = val;
      imgData.data[i+3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4); // Increased repeat to match smaller base
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.needsUpdate = true;
    
    return texture;
  }, []);
}

function SolidWedge({ 
  radius, 
  height, 
  index, 
  color, 
  scrollProgress 
}: { 
  radius: number; 
  height: number; 
  index: number; 
  color: string; 
  scrollProgress: any;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bumpTexture = useFrostingTexture();
  
  const thetaLength = PI2 / WEDGES_COUNT;
  const thetaStart = index * thetaLength;
  
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.arc(0, 0, radius, thetaStart, thetaStart + thetaLength, false);
    shape.lineTo(0, 0);
    
    return new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3, // Optimized from 8
      curveSegments: 24, // Optimized from 64
    });
  }, [radius, height, thetaStart, thetaLength]);

  const decorations = useMemo(() => {
    const items = [];
    
    // Top border piping (classic pearl border)
    const topCount = Math.floor(radius * 4); // Optimized from 7
    for (let i = 0; i <= topCount; i++) {
      const angle = thetaStart + (i / topCount) * thetaLength;
      const isEdge = i === 0 || i === topCount;
      items.push({
        x: Math.cos(angle) * (radius - 0.12),
        y: Math.sin(angle) * (radius - 0.12),
        z: height,
        radius: isEdge ? 0.08 : 0.12, // Taper at the wedge splits
        isGold: index % 2 === 0, // Alternate wedges have gold borders
        color: index % 2 === 0 ? '#FFD700' : color,
        scaleZ: 0.9
      });
    }

    // Bottom border (larger dollops)
    const bottomCount = Math.floor(radius * 3); // Optimized from 6
    for (let i = 0; i <= bottomCount; i++) {
      const angle = thetaStart + (i / bottomCount) * thetaLength;
      items.push({
        x: Math.cos(angle) * (radius - 0.02),
        y: Math.sin(angle) * (radius - 0.02),
        z: 0.08,
        radius: 0.15,
        isGold: false,
        color: color,
        scaleZ: 0.7 // flatten them slightly against the board
      });
    }
    
    // Gold Foil / Floral abstract accents on the sides
    if (index % 3 === 0) {
      items.push({
        x: Math.cos(thetaStart + thetaLength * 0.5) * (radius + 0.03),
        y: Math.sin(thetaStart + thetaLength * 0.5) * (radius + 0.03),
        z: height * 0.6,
        radius: 0.2,
        isGold: true,
        color: '#FFD700',
        scaleZ: 1.5 // stretched vertically
      });
    }

    return items;
  }, [radius, height, thetaStart, thetaLength, color, index]);

  const midAngle = thetaStart + thetaLength / 2;
  const dirX = Math.cos(midAngle);
  const dirY = Math.sin(midAngle);

  useFrame(() => {
    if (!groupRef.current) return;
    
    const p = scrollProgress.get();
    
    // Explosion phase: 0.1 -> 0.7
    let explodeP = Math.max(0, Math.min(1, (p - 0.1) / 0.6));
    explodeP = explodeP * explodeP * (3 - 2 * explodeP); // smoothstep
    
    const explodeDistance = explodeP * 8;
    
    const rotX = explodeP * Math.PI * 2 * (index % 2 === 0 ? 1 : -1);
    const rotY = explodeP * Math.PI * (index % 3 === 0 ? -1 : 1);
    const rotZ = explodeP * Math.PI * 0.5;
    
    groupRef.current.position.set(
      dirX * explodeDistance,
      dirY * explodeDistance,
      explodeP * (index % 2 === 0 ? 3 : -3)
    );
    
    groupRef.current.rotation.set(rotX, rotY, rotZ);
  });
  
  return (
    <group ref={groupRef}>
      {/* Main Wedge Body */}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial 
          color={color} 
          roughness={0.8} 
          metalness={0.0}
          clearcoat={0.15}
          clearcoatRoughness={0.3}
          bumpMap={bumpTexture || undefined}
          bumpScale={0.003} // Subtle fondant/buttercream texture
        />
      </mesh>
      
      {/* Decorations (Piping, Pearls, Foil) */}
      {decorations.map((dec, i) => (
        <mesh 
          key={i} 
          position={[dec.x, dec.y, dec.z]} 
          scale={[1, 1, dec.scaleZ]}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[dec.radius, 12, 12]} />
          {dec.isGold ? (
            <meshPhysicalMaterial 
              color="#FFD700" 
              roughness={0.15} 
              metalness={1} 
              clearcoat={1} 
              clearcoatRoughness={0.1}
            />
          ) : (
            <meshPhysicalMaterial 
              color={dec.color} 
              roughness={0.7} 
              metalness={0.0}
              bumpMap={bumpTexture || undefined}
              bumpScale={0.005}
            />
          )}
        </mesh>
      ))}
    </group>
  );
}

function TierGroup({ 
  zOffset, 
  children, 
  tIdx, 
  loadProgress 
}: { 
  zOffset: number; 
  children: React.ReactNode; 
  tIdx: number; 
  loadProgress: React.MutableRefObject<number>;
}) {
  const ref = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (!ref.current) return;
    const p = loadProgress.current;
    
    const delay = tIdx * 0.2;
    let localP = Math.max(0, Math.min(1, (p - delay) / 0.6));
    localP = 1 - Math.pow(1 - localP, 4); // easeOutQuart
    
    // Fall into place from above
    ref.current.position.z = zOffset + (1 - localP) * 15;
    
    // Gentle scale up
    const scale = 0.5 + 0.5 * localP;
    ref.current.scale.setScalar(scale);
  });
  
  return <group ref={ref}>{children}</group>;
}

function CakeTiers({ scrollProgress }: { scrollProgress: any }) {
  const group = useRef<THREE.Group>(null);
  const loadProgress = useRef(0);
  
  const tiers = [
    { radius: 2.6, height: 1.4, color: '#FFD1C1' }, // Blush Pink base
    { radius: 1.9, height: 1.2, color: '#FFFFFF' }, // Vanilla White mid
    { radius: 1.2, height: 1.0, color: '#C01A4F' }, // Deep Berry top
  ];
  
  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const p = scrollProgress.get();
    
    if (loadProgress.current < 1.2) {
       loadProgress.current += delta * 0.8;
    }
    
    // Slow continuous rotation
    group.current.rotation.y = clock.elapsedTime * 0.15;
    
    // Final phase: backing into perspective (0.7 -> 1.0)
    let backP = Math.max(0, Math.min(1, (p - 0.7) / 0.3));
    backP = backP * backP * (3 - 2 * backP);
    
    group.current.position.z = -backP * 30;
    group.current.position.y = -1.5 + backP * 10;
  });

  let currentZ = 0;
  
  return (
    <group ref={group} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
      {tiers.map((tier, tIdx) => {
        const zOffset = currentZ;
        currentZ += tier.height;
        
        return (
          <TierGroup key={tIdx} tIdx={tIdx} zOffset={zOffset} loadProgress={loadProgress}>
            {Array.from({ length: WEDGES_COUNT }).map((_, wIdx) => (
              <SolidWedge
                key={wIdx}
                index={wIdx}
                radius={tier.radius}
                height={tier.height}
                color={tier.color}
                scrollProgress={scrollProgress}
              />
            ))}
          </TierGroup>
        );
      })}
    </group>
  );
}

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  const smoothProgress = useSpring(scrollYProgress, { damping: 20, stiffness: 100, mass: 0.5 });

  const titleY = useTransform(smoothProgress, [0, 0.3], ['0%', '-100%']);
  const titleOpacity = useTransform(smoothProgress, [0, 0.2], [1, 0]);

  const titleWords = "Artistry In Every Tier.".split(" ");

  return (
    <section 
      ref={containerRef} 
      className="relative h-[300vh] w-full bg-noise"
    >
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden">
        {/* 3D Canvas */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Canvas 
            gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }} 
            dpr={[1, 1.5]} // Limit pixel ratio to save fill rate on mobile retina
            shadows
          >
            <Suspense fallback={null}>
              <PerspectiveCamera makeDefault position={[0, 2, 11]} fov={45} />
              
              {/* Warmer, more cinematic lighting setup */}
              <ambientLight intensity={0.4} />
              <spotLight 
                position={[8, 15, 8]} 
                angle={0.4} 
                penumbra={1} 
                intensity={1.5} 
                castShadow 
                shadow-mapSize={[512, 512]} // Optimized from 1024
                color="#FFFAF0"
              />
            <spotLight 
              position={[-8, 10, -8]} 
              angle={0.6} 
              penumbra={1} 
              intensity={0.8} 
              color="#FFE4E1"
            />
            <pointLight position={[0, -2, 5]} intensity={0.3} color="#FFFFFF" />
            
            <Float speed={2} rotationIntensity={0.15} floatIntensity={0.3}>
              <CakeTiers scrollProgress={smoothProgress} />
            </Float>
            
            {/* Soft bakery/studio environment reflections */}
            <Environment preset="studio" />
            
            {/* Extremely soft, realistic shadow plane under the cake */}
            <ContactShadows 
              position={[0, -1.6, 0]} 
              opacity={0.6} 
              scale={25} 
              blur={2.5} 
              far={5} 
              resolution={256} // Optimized from 512
              frames={1} // Bake the shadow for performance
              color="#4A152B" // tinted shadow for the berry theme
            />
            </Suspense>
          </Canvas>
        </div>

        {/* Text Overlay */}
        <motion.div 
          style={{ y: titleY, opacity: titleOpacity }}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-6 pointer-events-none mt-20"
        >
          <div className="overflow-hidden mb-6">
            <motion.h1 className="text-6xl md:text-8xl lg:text-9xl font-display text-berry leading-[1.1] tracking-tighter flex flex-wrap justify-center gap-x-4 md:gap-x-6">
              {titleWords.map((word, i) => (
                <motion.span
                  key={i}
                  initial={{ y: "120%", opacity: 0, rotate: 5 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  transition={{
                    duration: 1.2,
                    ease: [0.16, 1, 0.3, 1],
                    delay: 0.5 + i * 0.1, // Wait for cake to start stacking
                  }}
                  className={`inline-block ${i === 0 ? 'italic font-light' : 'font-medium'}`}
                >
                  {word}
                </motion.span>
              ))}
            </motion.h1>
          </div>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.5, ease: "easeOut" }}
            className="text-xl md:text-2xl font-body text-berry/80 max-w-2xl mt-8"
          >
            An immersive patisserie experience. Scroll down to pull the universe apart.
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}


