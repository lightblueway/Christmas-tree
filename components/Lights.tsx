import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { SpotLight, PointLight } from 'three';
import { COLORS } from '../constants';

export const CinematicLights: React.FC = () => {
  const spotLightRef = useRef<SpotLight>(null);
  
  useFrame(({ clock }) => {
    if (spotLightRef.current) {
      // Subtle movement of the spotlight to create "alive" shadows
      spotLightRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.2) * 5;
    }
  });

  return (
    <>
      {/* Ambient base */}
      <ambientLight intensity={0.2} color={COLORS.emeraldDark} />

      {/* Main dramatic spotlight (Key Light) */}
      <spotLight
        ref={spotLightRef}
        position={[5, 15, 10]}
        angle={0.3}
        penumbra={0.5}
        intensity={200}
        color={COLORS.warmWhite}
        castShadow
        shadow-bias={-0.0001}
      />

      {/* Rim light for that golden edge */}
      <spotLight
        position={[-10, 5, -5]}
        angle={0.5}
        penumbra={1}
        intensity={100}
        color={COLORS.gold}
      />

      {/* Fill light from bottom to illuminate lower branches */}
      <pointLight position={[0, -2, 5]} intensity={20} color={COLORS.emeraldLight} distance={10} />
      
      {/* Volumetric-like glow in center */}
      <pointLight position={[0, 5, 0]} intensity={10} color={COLORS.goldLight} distance={8} decay={2} />
    </>
  );
};