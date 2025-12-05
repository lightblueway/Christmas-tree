import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise, DepthOfField } from '@react-three/postprocessing';
import { ChristmasTree } from './Tree';
import { EnvironmentSettings } from './Environment';
import { CinematicLights } from './Lights';
import { CONFIG } from '../constants';

interface ExperienceProps {
  isTreeForm: boolean;
}

export const Experience: React.FC<ExperienceProps> = ({ isTreeForm }) => {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: false, toneMappingExposure: 1.2 }}
    >
      <PerspectiveCamera makeDefault position={CONFIG.cameraPosition} fov={45} />
      
      <Suspense fallback={null}>
        <color attach="background" args={['#000500']} />
        
        <group position={[0, -1, 0]}>
          <ChristmasTree isTreeForm={isTreeForm} />
          <EnvironmentSettings />
          <CinematicLights />
        </group>

        {/* Post Processing */}
        <EffectComposer disableNormalPass>
           <DepthOfField focusDistance={0} focalLength={0.02} bokehScale={2} height={480} />
           <Bloom 
             luminanceThreshold={CONFIG.bloomThreshold} 
             mipmapBlur 
             intensity={CONFIG.bloomIntensity} 
             radius={0.6}
           />
           <Vignette eskil={false} offset={0.1} darkness={0.7} />
           <Noise opacity={0.03} />
        </EffectComposer>

        <OrbitControls 
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
          minDistance={8}
          maxDistance={20}
          autoRotate={isTreeForm} // Only rotate when tree is formed
          autoRotateSpeed={0.5}
          dampingFactor={0.05}
        />
      </Suspense>
    </Canvas>
  );
};