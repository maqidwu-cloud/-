
import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
// Import types to pull in global JSX IntrinsicElements augmentation
import '../types';

interface DecorationProps {
  position: [number, number, number];
  color?: string;
  scale?: number;
  expansion: number;
}

export const Photon: React.FC<DecorationProps> = ({ position, color = '#ff0000', scale = 1, expansion }) => {
  const ref = useRef<THREE.Mesh>(null);
  
  // Calculate dispersion target once
  const { initial, target } = useMemo(() => {
    const init = new THREE.Vector3(...position);
    const dir = init.clone().normalize();
    // Explode outwards by distance of ~12 units
    const tgt = init.clone().add(dir.multiplyScalar(12));
    return { initial: init, target: tgt };
  }, [position]);

  useFrame((state) => {
    if (ref.current) {
      // Pulse effect
      const t = state.clock.getElapsedTime();
      const s = scale * (1 + Math.sin(t * 5 + position[0]) * 0.2);
      ref.current.scale.setScalar(s);
      
      // Synchronized dispersion
      ref.current.position.lerpVectors(initial, target, expansion);
    }
  });

  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshStandardMaterial 
        color={color}
        emissive={color}
        emissiveIntensity={2}
        toneMapped={false}
      />
    </mesh>
  );
};

export const Snowflake: React.FC<DecorationProps> = ({ position, scale = 1, expansion }) => {
  const ref = useRef<THREE.Mesh>(null);

  const { initial, target } = useMemo(() => {
    const init = new THREE.Vector3(...position);
    const dir = init.clone().normalize();
    const tgt = init.clone().add(dir.multiplyScalar(12));
    return { initial: init, target: tgt };
  }, [position]);

  useFrame((state) => {
    if (ref.current) {
      // Slow rotation
      ref.current.rotation.x += 0.01;
      ref.current.rotation.y += 0.01;
      ref.current.rotation.z += 0.005;
      
      // Synchronized dispersion
      ref.current.position.lerpVectors(initial, target, expansion);
    }
  });

  return (
    <mesh ref={ref} position={position} scale={scale}>
      <octahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial 
        color="#ffffff" 
        emissive="#aaddff"
        emissiveIntensity={0.5}
        metalness={0.9}
        roughness={0.1}
      />
    </mesh>
  );
};

interface FloatingCardProps {
    position: [number, number, number];
    expansion: number;
}

export const FloatingCard: React.FC<FloatingCardProps> = ({ position, expansion }) => {
    const ref = React.useRef<THREE.Mesh>(null);
    
    const { initial, target } = useMemo(() => {
        const init = new THREE.Vector3(...position);
        const dir = init.clone().normalize();
        const tgt = init.clone().add(dir.multiplyScalar(15));
        return { initial: init, target: tgt };
    }, [position]);

    useFrame((state) => {
        if(ref.current) {
            ref.current.rotation.y += 0.01;
            ref.current.rotation.z = Math.sin(state.clock.elapsedTime + position[1]) * 0.1;
            
            // Synchronized dispersion
            ref.current.position.lerpVectors(initial, target, expansion);
        }
    });

    return (
        <mesh ref={ref} position={position} rotation={[0, Math.random() * Math.PI, 0]}>
            <boxGeometry args={[0.4, 0.5, 0.02]} />
            <meshStandardMaterial color="#ff3333" metalness={0.1} roughness={0.8} />
        </mesh>
    );
};

export const Star: React.FC<{ position: [number, number, number]; expansion: number }> = ({ position, expansion }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const { initial, target } = useMemo(() => {
    const init = new THREE.Vector3(...position);
    // When dispersed, move up high
    const tgt = init.clone().add(new THREE.Vector3(0, 10, 0));
    return { initial: init, target: tgt };
  }, [position]);

  // Create a classic 5-point star shape
  const starShape = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 1.0;
    const innerRadius = 0.4; 

    for (let i = 0; i < points * 2; i++) {
        const angle = (i / points) * Math.PI;
        const r = i % 2 === 0 ? outerRadius : innerRadius;
        // + Math.PI / 2 to rotate start point to top
        const x = Math.cos(angle + Math.PI / 2) * r;
        const y = Math.sin(angle + Math.PI / 2) * r;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  const extrudeSettings = useMemo(() => ({
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.05,
    bevelSegments: 3
  }), []);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      
      // Continuous rotation
      groupRef.current.rotation.y = t * 0.8;
      
      // Pulse scale
      const pulse = 1 + Math.sin(t * 3) * 0.1;
      groupRef.current.scale.setScalar(pulse);

      // Interpolate position
      groupRef.current.position.lerpVectors(initial, target, expansion);
    }
  });

  return (
    <group ref={groupRef} position={position}>
       {/* Light Source - Warm Golden Light */}
       <pointLight color="#ffeebb" intensity={3} distance={20} decay={2} />
       
       {/* 3D Star Mesh - Centered on Z by offsetting half depth */}
       <mesh ref={meshRef} position={[0, 0, -0.15]}> 
        <extrudeGeometry args={[starShape, extrudeSettings]} />
        <meshStandardMaterial 
            color="#ffdd00"          // Vibrant Yellow
            emissive="#ffaa00"       // Warm Glow
            emissiveIntensity={1.5}
            metalness={0.4}
            roughness={0.2}
            toneMapped={false}       // Helps with bright glow in post-processing
        />
       </mesh>

       {/* Extra Shine/Sparkles - Golden */}
       <Sparkles count={30} scale={3} size={6} speed={0.4} opacity={1} color="#ffffaa" />
    </group>
  );
};
