
import { ThreeElements } from '@react-three/fiber';

export interface UploadedImage {
  id: string;
  url: string;
}

export interface TreeConfig {
  particleCount: number;
  treeHeight: number;
  baseRadius: number;
  colorStart: string;
  colorEnd: string;
}

// Global augmentation to ensure React Three Fiber elements are recognized by TypeScript
declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {
      particleShaderMaterial: any;
    }
  }
}
