
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
// Import types to pull in global JSX IntrinsicElements augmentation
import '../types';

interface SnowmanProps {
  position: [number, number, number];
  expansion: number;
}

export const Snowman: React.FC<SnowmanProps> = ({ position, expansion }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Define parts: Body (bottom), Head (top)
  // Adjusted for a thinner, taller proportions
  const parts = useMemo(() => ({
    body: new THREE.Vector3(0, 1.5, 0),
    head: new THREE.Vector3(0, 4.0, 0),
  }), []);

  return (
    <group ref={groupRef} position={position}>
       
       {/* 1. Body - Bottom Layer (Thinner) */}
       <SnowPart 
         position={parts.body} 
         radius={2.2} // Reduced from 3.2
         expansion={expansion} 
         direction={new THREE.Vector3(0, -0.5, 0)} 
         squash={[1.05, 1.0, 1.05]} // Less squashed, more round
       >
           {/* Red Scarf - Neck Ring */}
           <group position={[0, 1.9, 0]}>
               <mesh rotation={[Math.PI/2, 0, 0]}>
                   <torusGeometry args={[1.2, 0.35, 16, 32]} />
                   <meshStandardMaterial color="#d00000" roughness={0.8} />
               </mesh>
               {/* Scarf Tail - Hanging down */}
               <mesh position={[0.8, -0.8, 0.6]} rotation={[0, 0, -0.2]}>
                   <boxGeometry args={[0.4, 1.8, 0.15]} />
                   <meshStandardMaterial color="#d00000" roughness={0.8} />
               </mesh>
           </group>

           {/* Coal Buttons */}
           <mesh position={[0, 0.8, 2.0]} castShadow>
              <dodecahedronGeometry args={[0.15, 0]} />
              <meshStandardMaterial color="#1a1a1a" roughness={1} />
           </mesh>
           <mesh position={[0, -0.4, 2.1]} castShadow>
              <dodecahedronGeometry args={[0.15, 0]} />
              <meshStandardMaterial color="#1a1a1a" roughness={1} />
           </mesh>
           
           {/* Arms - Wooden Sticks (Repositioned for thinner body) */}
           <mesh position={[1.8, 1.0, 0]} rotation={[0, 0, -0.8]} castShadow>
               <cylinderGeometry args={[0.08, 0.12, 3.0, 8]} />
               <meshStandardMaterial color="#5d4037" roughness={0.9} />
           </mesh>
            <mesh position={[-1.8, 1.0, 0]} rotation={[0, 0, 0.8]} castShadow>
               <cylinderGeometry args={[0.08, 0.12, 3.0, 8]} />
               <meshStandardMaterial color="#5d4037" roughness={0.9} />
           </mesh>
       </SnowPart>

       {/* 2. Head - Top Layer (Thinner) */}
       <SnowPart 
         position={parts.head} 
         radius={1.5} // Reduced from 2.0
         expansion={expansion} 
         direction={new THREE.Vector3(0, 1, 0)} 
         squash={[1.0, 1.0, 1.0]}
       >
          {/* Eyes - Black Stones */}
          <mesh position={[-0.5, 0.3, 1.3]} castShadow>
             <dodecahedronGeometry args={[0.12, 0]} />
             <meshStandardMaterial color="#000000" roughness={0.5} />
          </mesh>
          <mesh position={[0.5, 0.3, 1.3]} castShadow>
             <dodecahedronGeometry args={[0.12, 0]} />
             <meshStandardMaterial color="#000000" roughness={0.5} />
          </mesh>
          
          {/* Nose - Stick (Wood) */}
          <mesh position={[0, -0.1, 1.6]} rotation={[Math.PI/2, 0, 0]} castShadow>
             <cylinderGeometry args={[0.04, 0.08, 1.5, 8]} />
             <meshStandardMaterial color="#5d4037" roughness={1} />
          </mesh>

          {/* Red Hat - Natural Beanie Style */}
          <group position={[0, 0.6, 0]} rotation={[-0.2, 0, 0]}>
               {/* Beanie Body - Hemisphere */}
               <mesh position={[0, 0.1, 0]}>
                   <sphereGeometry args={[1.52, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
                   <meshStandardMaterial color="#d00000" roughness={0.9} side={THREE.DoubleSide} />
               </mesh>
               {/* Beanie Rim (Thick Knit) */}
               <mesh position={[0, 0.1, 0]} rotation={[Math.PI/2, 0, 0]}>
                    <torusGeometry args={[1.5, 0.25, 16, 32]} />
                    <meshStandardMaterial color="#d00000" roughness={0.9} />
               </mesh>
               {/* Pom Pom */}
               <mesh position={[0, 1.6, 0]}>
                   <sphereGeometry args={[0.35, 16, 16]} />
                   <meshStandardMaterial color="#ffffff" roughness={1} emissive="#eee" emissiveIntensity={0.2} />
               </mesh>
          </group>

       </SnowPart>

    </group>
  );
};

// Reusable Snow Part Component
const SnowPart = ({ 
    position, 
    radius, 
    expansion, 
    direction, 
    children, 
    customGeometry = false, 
    squash = [1, 1, 1]
}: any) => {
    const meshRef = useRef<THREE.Group>(null);
    const initialPos = useMemo(() => new THREE.Vector3(...position), []);
    
    // Random offsets for organic movement
    const noiseOffset = useMemo(() => Math.random() * 100, []);

    useFrame((state, delta) => {
        if(meshRef.current) {
            const time = state.clock.getElapsedTime();

            // 1. Dispersion Logic (Explosion)
            // Move outwards based on expansion
            const targetPos = initialPos.clone().add(direction.clone().multiplyScalar(expansion * 8));
            meshRef.current.position.lerp(targetPos, delta * 2);
            
            // 2. Animation Logic (State Dependent)
            if (expansion > 0.1) {
                // Flying apart: Rotate based on direction
                meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, direction.x * 0.5, delta);
                meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, direction.z * 0.5, delta);
            } else {
                // Aggregated (Whole): Gentle Breathing
                const breathe = Math.sin(time * 1.5 + noiseOffset) * 0.03;
                meshRef.current.position.y = initialPos.y + breathe;
                meshRef.current.rotation.set(0, 0, 0);
            }
        }
    });

    return (
        <group ref={meshRef} position={initialPos}>
            {!customGeometry && (
                <mesh castShadow receiveShadow scale={squash}>
                    <sphereGeometry args={[radius, 64, 64]} />
                    {/* Realistic Snow Material */}
                    <meshStandardMaterial 
                        color="#ffffff" 
                        roughness={0.9} // Very rough like packed snow
                        metalness={0.1}
                        emissive="#eef4ff"
                        emissiveIntensity={0.1} // Slight icy glow
                        bumpScale={0.05}
                    />
                </mesh>
            )}
            {children}
        </group>
    )
}
