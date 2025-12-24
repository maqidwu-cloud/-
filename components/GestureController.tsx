import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface GestureControllerProps {
  onGestureChange: (state: { isOpen: boolean; swipeVelocity: number }) => void;
  isRunning: boolean;
}

export const GestureController: React.FC<GestureControllerProps> = ({ onGestureChange, isRunning }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastVideoTime = useRef(-1);
  const handLandmarker = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const [modelLoaded, setModelLoaded] = useState(false);
  
  // Gesture State Tracking
  const [cameraActive, setCameraActive] = useState(false);
  const previousHandX = useRef<number | null>(null);
  
  // Persist the open/closed state to prevent flickering or resetting when hand is lost/ambiguous
  const isExpandedRef = useRef(false);

  // 1. Initialize Model
  useEffect(() => {
    const initMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        handLandmarker.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setModelLoaded(true);
      } catch (error) {
        console.error("Error initializing MediaPipe:", error);
      }
    };

    initMediaPipe();

    return () => {
      stopCamera();
    };
  }, []);

  // 2. Handle Running State
  useEffect(() => {
    if (isRunning && modelLoaded) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [isRunning, modelLoaded]);

  const startCamera = async () => {
    if (!videoRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
      videoRef.current.addEventListener('loadeddata', predictWebcam);
      setCameraActive(true);
    } catch (err) {
      console.error("Camera access denied:", err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
    }
    // Reset state
    previousHandX.current = null;
    isExpandedRef.current = false;
    onGestureChange({ isOpen: false, swipeVelocity: 0 });
  };

  const predictWebcam = () => {
    if (!handLandmarker.current || !videoRef.current || !videoRef.current.srcObject) return;

    const video = videoRef.current;
    if (video.currentTime !== lastVideoTime.current) {
      lastVideoTime.current = video.currentTime;
      const results = handLandmarker.current.detectForVideo(video, performance.now());
      processResults(results);
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  const processResults = (results: any) => {
    let swipeVel = 0;
    
    // Default to maintaining the current state
    let newIsOpenState = isExpandedRef.current;

    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];
      
      // 1. Detect Open Palm vs Closed Fist
      const wrist = landmarks[0];
      const tips = [8, 12, 16, 20]; // Index, Middle, Ring, Pinky
      let extendedFingers = 0;

      const getDist = (a: any, b: any) => Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));

      tips.forEach((tipIdx) => {
          const pipIdx = tipIdx - 2;
          const distTip = getDist(landmarks[tipIdx], wrist);
          const distPip = getDist(landmarks[pipIdx], wrist);
          // If tip is significantly further than knuckle, it's extended
          if (distTip > distPip * 1.2) extendedFingers++;
      });

      // State Logic:
      // >= 3 fingers extended -> OPEN (Disperse)
      // <= 1 finger extended -> CLOSED (Aggregate)
      // Otherwise (2 fingers) -> Maintain previous state (Ambiguous)
      if (extendedFingers >= 3) {
          newIsOpenState = true;
      } else if (extendedFingers <= 1) {
          newIsOpenState = false;
      }

      // 2. Detect Swipe (Horizontal Movement of Wrist/Centroid)
      const currentX = wrist.x;
      if (previousHandX.current !== null) {
        // MediaPipe coords: 0 is left, 1 is right.
        const delta = currentX - previousHandX.current;
        
        // Threshold to avoid noise
        if (Math.abs(delta) > 0.002) {
            // Scale velocity
            swipeVel = delta * 50; 
        }
      }
      previousHandX.current = currentX;
    } else {
        // No hand detected
        previousHandX.current = null;
        // Maintain last known `newIsOpenState` (which is already set to isExpandedRef.current)
    }

    // Update ref and notify parent
    isExpandedRef.current = newIsOpenState;
    onGestureChange({ isOpen: newIsOpenState, swipeVelocity: swipeVel });
  };

  return (
    <>
      <video 
        id="gesture-video"
        ref={videoRef} 
        autoPlay 
        playsInline
        muted
        style={{ display: cameraActive ? 'block' : 'none' }}
      />
      {isRunning && !cameraActive && (
          <div className="absolute bottom-5 right-5 text-white/50 text-xs">
              Waiting for camera...
          </div>
      )}
    </>
  );
};