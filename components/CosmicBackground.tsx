
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Trail } from '@react-three/drei';
import * as THREE from 'three';
// Import types to pull in global JSX IntrinsicElements augmentation
import '../types';

const ShootingStar = () => {
  const ref = useRef<THREE.Mesh>(null);
  // Random start position
  const startPos = useMemo(() => new THREE.Vector3(
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 50 + 30,
    (Math.random() - 0.5) * 50 - 20
  ), []);
  
  const speed = useMemo(() => Math.random() * 0.5 + 0.2, []);
  
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.x -= speed;
      ref.current.position.y -= speed * 0.5;
      
      // Reset if out of view
      if (ref.current.position.y < -30 || ref.current.position.x < -60) {
         ref.current.position.copy(startPos);
         // slightly randomize reset
         ref.current.position.x += (Math.random() - 0.5) * 10;
      }
    }
  });

  return (
    <Trail width={2} length={8} color={new THREE.Color(0.2, 0.8, 1)} attenuation={(t) => t * t}>
      <mesh ref={ref} position={startPos}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color={[2, 2, 5]} toneMapped={false} />
      </mesh>
    </Trail>
  );
};

export const CosmicBackground: React.FC = () => {
  return (
    <group>
      {/* Deep Space Background Color (Dark Purple/Blue) */}
      <color attach="background" args={['#050210']} />
      
      {/* Dense Starfield */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* Dynamic Shooting Stars */}
      {Array.from({ length: 5 }).map((_, i) => (
        <ShootingStar key={i} />
      ))}
      
      {/* Ambient Fog for Depth */}
      <fog attach="fog" args={['#050210', 10, 90]} />
    </group>
  );
};
