import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, PerspectiveCamera, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const WEDGES_COUNT = 8;
const PI2 = Math.PI * 2;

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
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 4,
      curveSegments: 32,
    });
  }, [radius, height, thetaStart, thetaLength]);

  const pearls = useMemo(() => {
    const items = [];
    const count = Math.floor(radius * 2); 
    for (let i = 1; i < count; i++) {
      const angle = thetaStart + (i / count) * thetaLength;
      items.push({
        x: Math.cos(angle) * (radius - 0.15),
        y: Math.sin(angle) * (radius - 0.15),
        z: height
      });
    }
    return items;
  }, [radius, height, thetaStart, thetaLength]);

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
      <mesh geometry={geometry}>
        <meshPhysicalMaterial 
          color={color} 
          roughness={0.25} 
          metalness={0.05}
          clearcoat={0.6}
          clearcoatRoughness={0.2}
        />
      </mesh>
      {pearls.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshPhysicalMaterial 
            color="#FFD700" 
            roughness={0.2} 
            metalness={0.9} 
            clearcoat={1} 
            clearcoatRoughness={0.1}
          />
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
    
    // Fade in roughly simulated by shrinking down from big if we wanted, 
    // but position drop is cinematic enough.
  });
  
  return <group ref={ref}>{children}</group>;
}

function CakeTiers({ scrollProgress }: { scrollProgress: any }) {
  const group = useRef<THREE.Group>(null);
  const loadProgress = useRef(0);
  
  const tiers = [
    { radius: 2.6, height: 1.4, color: '#FFD1C1' }, 
    { radius: 1.9, height: 1.1, color: '#FFFFFF' }, 
    { radius: 1.2, height: 0.9, color: '#C01A4F' }, 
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
          <Canvas gl={{ antialias: true, alpha: true }}>
            <PerspectiveCamera makeDefault position={[0, 2, 10]} fov={45} />
            <ambientLight intensity={0.5} />
            <spotLight position={[10, 15, 10]} angle={0.3} penumbra={1} intensity={1} castShadow />
            <pointLight position={[-10, -10, -10]} intensity={0.5} />
            
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
              <CakeTiers scrollProgress={smoothProgress} />
            </Float>
            
            <Environment preset="city" />
            <ContactShadows position={[0, -2, 0]} opacity={0.4} scale={20} blur={2} far={4.5} />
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

