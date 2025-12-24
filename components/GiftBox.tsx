import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UploadedImage } from '../types';

interface GiftBoxProps {
  position: [number, number, number];
  image: UploadedImage;
  expansion: number;
  onSelect: (img: UploadedImage) => void;
  randomOffset: number;
}

export const GiftBox: React.FC<GiftBoxProps> = ({ position, image, expansion, onSelect, randomOffset }) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHover] = useState(false);
  
  // Colors for gift boxes (Red, Green, Gold, Blue)
  const boxColor = useMemo(() => {
    const colors = ['#e63946', '#2a9d8f', '#ffb703', '#4361ee'];
    return colors[Math.floor(randomOffset * colors.length)];
  }, [randomOffset]);

  const initialPos = useMemo(() => new THREE.Vector3(...position), [position]);
  
  // Calculate dispersed position
  const dispersedPos = useMemo(() => {
    const vec = new THREE.Vector3(...position);
    // Explode outwards
    vec.multiplyScalar(2.0 + randomOffset * 1.5);
    // Add vertical spread
    vec.y += (randomOffset - 0.5) * 5;
    return vec;
  }, [position, randomOffset]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Movement Logic
    // Directly interpolate based on expansion state to sync with particles
    meshRef.current.position.lerpVectors(initialPos, dispersedPos, expansion);

    // Rotation Logic
    meshRef.current.rotation.x += delta * 0.5;
    meshRef.current.rotation.y += delta * 0.3;

    // Scale effect on hover (only when dispersed enough)
    const isInteractable = expansion > 0.8;
    const targetScale = (isInteractable && hovered) ? 1.5 : 1.0;
    
    const currentScale = meshRef.current.scale.x;
    const newScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.1);
    meshRef.current.scale.setScalar(newScale);
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    if (expansion > 0.5) {
      onSelect(image);
    }
  };

  return (
    <group 
        ref={meshRef} 
        position={initialPos}
        onClick={handleClick}
        onPointerOver={() => expansion > 0.5 && setHover(true)}
        onPointerOut={() => setHover(false)}
    >
      {/* Box Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial 
            color={boxColor} 
            metalness={0.6} 
            roughness={0.3} 
        />
      </mesh>
      
      {/* Ribbon (Cross) */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.82, 0.82, 0.1]} />
        <meshStandardMaterial color="#ffffff" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[0, Math.PI/2, 0]}>
        <boxGeometry args={[0.82, 0.82, 0.1]} />
        <meshStandardMaterial color="#ffffff" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
};