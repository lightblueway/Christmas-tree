export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface OrnamentProps {
  position: [number, number, number];
  color: string;
  scale?: number;
}

export interface LightProps {
  position: [number, number, number];
  color: string;
  intensity?: number;
  blinkSpeed?: number;
}
