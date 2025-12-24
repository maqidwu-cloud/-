import React, { useState, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Preload, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { X } from 'lucide-react';

import { CosmicBackground } from './components/CosmicBackground';
import { TreeSystem } from './components/TreeSystem';
import { UI } from './components/UI';
import { GestureController } from './components/GestureController';
import { UploadedImage } from './types';

interface SceneContentProps {
    images: UploadedImage[];
    gestureState: { isOpen: boolean; swipeVelocity: number };
    onImageSelect: (img: UploadedImage) => void;
}

// Wrapper for Physics Logic inside Canvas
const SceneContent: React.FC<SceneContentProps> = ({ 
    images, 
    gestureState, 
    onImageSelect 
}) => {
    // Physics State
    const expansionRef = useRef(0);
    const velocityRef = useRef(0.2); // Base idle speed
    
    useFrame((state, delta) => {
        // 1. Handle Expansion (Aggregated vs Dispersed)
        // Lerp towards target based on gesture
        const targetExpansion = gestureState.isOpen ? 1.0 : 0.0;
        expansionRef.current = THREE.MathUtils.lerp(expansionRef.current, targetExpansion, delta * 2);

        // 2. Handle Rotation Physics
        // Friction applied to velocity to return to idle speed
        const idleSpeed = 0.2;
        // Apply gesture impulse directly (instant acceleration)
        if (Math.abs(gestureState.swipeVelocity) > 0.01) {
             // Swipe Left (negative screen delta usually, but gesture controller sends signed delta)
             // We just add velocity.
             velocityRef.current += gestureState.swipeVelocity * 0.05; 
        }

        // Apply friction/decay towards idle
        velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, idleSpeed, delta * 1.0);
    });

    return (
        <group position={[0, -6, 0]}>
             <TreeSystem 
                images={images} 
                expansionLevel={expansionRef.current} 
                rotationVelocity={velocityRef.current}
                onImageSelect={onImageSelect}
             />
        </group>
    );
};

function App() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<UploadedImage | null>(null);
  
  // Gesture & App State
  const [isRunning, setIsRunning] = useState(true);
  const [gestureState, setGestureState] = useState({ isOpen: false, swipeVelocity: 0 });

  const handleUpload = (newImages: UploadedImage[]) => {
    setImages(prev => [...prev, ...newImages]);
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      
      {/* Gesture Input Handler (Invisible/Preview UI) */}
      <GestureController 
        onGestureChange={setGestureState} 
        isRunning={isRunning} 
      />

      {/* 3D Scene */}
      <Canvas
        camera={{ position: [0, 2, 22], fov: 45 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <CosmicBackground />
          
          {/* Main Content with Physics Loop */}
          <SceneContent 
            images={images} 
            gestureState={gestureState} 
            onImageSelect={setSelectedImage}
          />

          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          
          {/* Mouse/Touch Controls */}
          <OrbitControls 
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={10}
            maxDistance={50}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.5}
          />

          <EffectComposer enableNormalPass={false}>
            <Bloom luminanceThreshold={0.4} mipmapBlur intensity={1.8} radius={0.5} />
            <Noise opacity={0.05} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
          </EffectComposer>
          
          <Preload all />
        </Suspense>
      </Canvas>

      {/* Standard UI for Uploads and Controls */}
      <UI 
        onImagesUploaded={handleUpload} 
        imageCount={images.length} 
        isRunning={isRunning}
        onToggleRun={() => setIsRunning(!isRunning)}
      />

      {/* Image Modal Overlay */}
      {selectedImage && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4" onClick={() => setSelectedImage(null)}>
              <div className="relative max-w-4xl max-h-[90vh] p-2 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-2xl border border-white/20 shadow-2xl animate-in fade-in zoom-in duration-300">
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute -top-4 -right-4 bg-white text-black p-2 rounded-full hover:bg-gray-200 transition-colors shadow-lg"
                  >
                      <X size={24} />
                  </button>
                  <img 
                    src={selectedImage.url} 
                    alt="Memory" 
                    className="max-w-full max-h-[80vh] rounded-lg shadow-inner object-contain"
                  />
                  <div className="absolute bottom-4 left-0 right-0 text-center text-white/80 font-mono text-sm">
                    Memory Fragment
                  </div>
              </div>
          </div>
      )}
      
      {/* Gesture Instructions Hint - Only show if running */}
      {isRunning && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none text-white/50 text-xs text-center z-0">
            <p>Gestures: <span className="text-cyan-400">Open Hand</span> to disperse, <span className="text-cyan-400">Swipe</span> to rotate</p>
        </div>
      )}

    </div>
  );
}

export default App;