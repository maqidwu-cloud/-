
import React, { useMemo, useRef } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { UploadedImage } from '../types';
import { FloatingCard, Photon, Snowflake, Star } from './Decorations';
import { GiftBox } from './GiftBox';
import { Snowman } from './Snowman';

// --- Reusing the Shader for Particles ---
const ParticleShaderMaterial = shaderMaterial(
  {
    uTime: 0,
    uExpansion: 0,
    uColorStart: new THREE.Color('#ff00ff'),
    uColorEnd: new THREE.Color('#00ffff'),
    uPixelRatio: 1
  },
  `
    uniform float uTime;
    uniform float uExpansion;
    uniform float uPixelRatio;
    attribute float aRandom;
    varying float vRandom;
    varying float vElevation;
    void main() {
      vRandom = aRandom;
      vec3 pos = position;
      // Idle movement
      pos.x += sin(uTime * 2.0 + pos.y) * 0.1;
      pos.z += cos(uTime * 1.5 + pos.y) * 0.1;
      
      // Expansion logic (Particles explode further than boxes)
      vec3 direction = normalize(pos) * 2.0; 
      vec3 expandedPos = pos + direction * (8.0 + aRandom * 5.0);
      vec3 finalPos = mix(pos, expandedPos, uExpansion);
      
      vElevation = finalPos.y;
      vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      gl_PointSize = (40.0 * uPixelRatio) / -mvPosition.z;
      gl_PointSize *= (1.0 + uExpansion * 1.5);
    }
  `,
  `
    uniform float uTime;
    uniform vec3 uColorStart;
    uniform vec3 uColorEnd;
    varying float vRandom;
    varying float vElevation;
    void main() {
      float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
      if (distanceToCenter > 0.5) discard;
      float strength = 0.05 / distanceToCenter - 0.1;
      vec3 color = mix(uColorStart, uColorEnd, (vElevation + 5.0) / 10.0);
      color.r += sin(uTime * 3.0 + vRandom * 10.0) * 0.2;
      color.b += cos(uTime * 2.0 + vRandom * 10.0) * 0.2;
      gl_FragColor = vec4(color, 1.0);
      gl_FragColor.rgb *= 2.0; 
    }
  `
);

// Removed failing manual module augmentation as it's now handled globally via ThreeElements in types.ts
extend({ ParticleShaderMaterial });

interface TreeSystemProps {
  images: UploadedImage[];
  expansionLevel: number; // 0 to 1
  rotationVelocity: number; // For physics based rotation
  onImageSelect: (img: UploadedImage) => void;
}

interface PhotonData {
    pos: [number, number, number];
    color: string;
    id: number;
}

export const TreeSystem: React.FC<TreeSystemProps> = ({ images, expansionLevel, rotationVelocity, onImageSelect }) => {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<any>(null);
  
  // Configuration
  const treeParticleCount = 2500;
  
  const treeHeight = 16;
  const baseRadius = 6;
  
  // Helper for cone volume distribution (Tree)
  const getRandomConePosition = () => {
      const t = Math.random(); 
      const y = t * treeHeight - treeHeight / 2;
      const maxRadiusAtHeight = (1 - t) * baseRadius;
      
      const r = maxRadiusAtHeight * Math.sqrt(Math.random()); 
      
      const angle = Math.random() * Math.PI * 2;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      return { x, y, z };
  };

  // Generate Particle Data (Tree Only)
  const { positions, randoms } = useMemo(() => {
    const pos = new Float32Array(treeParticleCount * 3);
    const rnd = new Float32Array(treeParticleCount);
    
    for (let i = 0; i < treeParticleCount; i++) {
      const { x, y, z } = getRandomConePosition();
      const spread = 0.2;
      pos[i * 3] = x + (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = y + (Math.random() - 0.5) * spread;
      pos[i * 3 + 2] = z + (Math.random() - 0.5) * spread;
      rnd[i] = Math.random();
    }

    return { positions: pos, randoms: rnd };
  }, []);

  // Generate Photons (Tree Orbs Only)
  const photons = useMemo(() => {
      const items: PhotonData[] = [];
      
      const count = 120;
      for (let i = 0; i < count; i++) {
          const { x, y, z } = getRandomConePosition();
          const color = Math.random() > 0.5 ? '#ffaa00' : '#ff0044';
          const p: [number, number, number] = [x, y, z];
          items.push({ pos: p, color, id: i });
      }

      return items;
  }, []);

  // Generate Snowflakes
  const snowflakes = useMemo(() => {
      const items = [];
      const count = 80;
      for (let i = 0; i < count; i++) {
          const { x, y, z } = getRandomConePosition();
          const p: [number, number, number] = [x, y, z];
          items.push({ pos: p, id: i });
      }
      return items;
  }, []);

  // Generate Positions for Gift Boxes
  const giftBoxPositions = useMemo(() => {
      const itemsToDisplay = images.length > 0 ? images : []; 
      return itemsToDisplay.map((img, i) => {
          const t = Math.random() * 0.9; 
          const y = t * treeHeight - treeHeight / 2;
          const maxRadiusAtHeight = (1 - t) * baseRadius;
          const r = maxRadiusAtHeight * Math.sqrt(Math.random()); 
          const angle = Math.random() * Math.PI * 2;
          const x = Math.cos(angle) * r;
          const z = Math.sin(angle) * r;
          
          const p: [number, number, number] = [x * 1.2, y, z * 1.2];
          return {
              position: p,
              image: img,
              randomOffset: Math.random()
          };
      });
  }, [images]);

  // Generate Decoration Cards
  const cardPositions = useMemo(() => {
      const arr: [number, number, number][] = [];
      for(let i=0; i<15; i++) {
          const { x, y, z } = getRandomConePosition();
          arr.push([x * 1.1, y, z * 1.1]);
      }
      return arr;
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    
    // Apply Physics Rotation
    if (groupRef.current) {
        groupRef.current.rotation.y += rotationVelocity * delta;
    }
    
    // Update Shader
    if (materialRef.current) {
      materialRef.current.uTime = time;
      materialRef.current.uExpansion = expansionLevel;
    }
  });

  return (
    <group ref={groupRef}>
      
      {/* 1. Main Magic Particles (Tree) */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={treeParticleCount} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-aRandom" count={treeParticleCount} array={randoms} itemSize={1} />
        </bufferGeometry>
        <particleShaderMaterial
          ref={materialRef}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uColorStart={new THREE.Color('#ff0055')} // More festive red/pink
          uColorEnd={new THREE.Color('#00ffaa')}   // Magic green
          uPixelRatio={typeof window !== 'undefined' ? window.devicePixelRatio : 2}
        />
      </points>

      {/* 2. Photons (Tree Orbs) */}
      <group>
        {photons.map((p) => (
            <Photon key={`p-${p.id}`} position={p.pos} color={p.color} expansion={expansionLevel} />
        ))}
      </group>

      {/* 3. Snowflakes */}
      <group>
         {snowflakes.map((s) => (
             <Snowflake key={`s-${s.id}`} position={s.pos} expansion={expansionLevel} />
         ))}
      </group>
      
      {/* 4. The Star at the Top */}
      <Star position={[0, treeHeight / 2 - 0.5, 0]} expansion={expansionLevel} />

      {/* 5. Gift Boxes containing Images */}
      {giftBoxPositions.map((item, idx) => (
        <GiftBox
            key={item.image.id}
            position={item.position}
            image={item.image}
            expansion={expansionLevel}
            randomOffset={item.randomOffset}
            onSelect={onImageSelect}
        />
      ))}

      {/* 6. Decorative Cards */}
      {cardPositions.map((pos, idx) => (
          <FloatingCard key={`c-${idx}`} position={pos} expansion={expansionLevel} />
      ))}

      {/* 7. The Snowman */}
      <Snowman position={[10, -treeHeight/2 + 0.5, 0]} expansion={expansionLevel} />

    </group>
  );
};
