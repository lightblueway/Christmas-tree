export const COLORS = {
  emeraldDark: "#001a10",
  emerald: "#043927",
  emeraldLight: "#0f5c42",
  gold: "#FFD700",
  goldDark: "#AA8800",
  goldLight: "#FFF2CC",
  warmWhite: "#FFF8E7",
  redVelvet: "#590000",
};

export const CONFIG = {
  treeLayers: 6,
  cameraPosition: [0, 2, 12] as [number, number, number],
  bloomThreshold: 0.8,
  bloomIntensity: 1.5,
};

export enum AnimationState {
  IDLE,
  SPINNING,
  ZOOMING
}