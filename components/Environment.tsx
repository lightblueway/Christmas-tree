import React from 'react';
import { MeshReflectorMaterial, Environment as DreiEnvironment } from '@react-three/drei';
import { COLORS } from '../constants';

export const EnvironmentSettings: React.FC = () => {
  return (
    <>
      <DreiEnvironment preset="city" />
      
      {/* Reflective Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.75, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <MeshReflectorMaterial
          mirror={1}
          blur={[300, 100]}
          resolution={1024}
          mixBlur={1}
          mixStrength={40} // Strength of the reflections
          roughness={1}
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#050505"
          metalness={0.5}
        />
      </mesh>

      {/* Backdrop fog for depth */}
      <fog attach="fog" args={[COLORS.emeraldDark, 8, 25]} />
    </>
  );
};