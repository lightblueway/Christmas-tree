import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { COLORS } from '../constants';

// --- MATH HELPERS ---

// Random point in sphere
const randomInSphere = (radius: number) => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return new THREE.Vector3(
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  );
};

// Point on Cone surface (Tree)
const randomOnCone = (height: number, maxRadius: number, yOffset: number) => {
  const h = Math.random() * height; // 0 to height
  const rAtH = maxRadius * (1 - h / height);
  const theta = Math.random() * Math.PI * 2;
  // Apply some noise to r to give depth to branches
  const r = rAtH * (0.8 + Math.random() * 0.4); 
  
  const x = r * Math.cos(theta);
  const z = r * Math.sin(theta);
  const y = h + yOffset;
  
  return new THREE.Vector3(x, y, z);
};

// --- SHADERS ---

const foliageVertexShader = `
  uniform float uTime;
  uniform float uMorph; // 0 = scatter, 1 = tree
  
  attribute vec3 aTreePos;
  attribute vec3 aScatterPos;
  attribute float aRandom;
  attribute float aSize;
  
  varying float vRandom;
  varying float vMorph;

  void main() {
    vRandom = aRandom;
    vMorph = uMorph;
    
    // Cubic easing for morph
    float t = uMorph;
    float eased = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;

    vec3 pos = mix(aScatterPos, aTreePos, eased);
    
    // Floating animation
    // When scattered (uMorph near 0): Large floating
    // When tree (uMorph near 1): Subtle breathing
    float floatAmp = mix(2.0, 0.1, uMorph);
    float floatFreq = mix(0.5, 2.0, uMorph);
    
    pos.y += sin(uTime * floatFreq + aRandom * 10.0) * floatAmp * 0.1;
    pos.x += cos(uTime * floatFreq * 0.7 + aRandom * 12.0) * floatAmp * 0.05;
    pos.z += sin(uTime * floatFreq * 0.8 + aRandom * 8.0) * floatAmp * 0.05;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Size attenuation
    gl_PointSize = aSize * (200.0 / -mvPosition.z);
    
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const foliageFragmentShader = `
  uniform vec3 uColorBottom;
  uniform vec3 uColorTop;
  
  varying float vRandom;
  varying float vMorph;

  void main() {
    // Circular particle
    vec2 xy = gl_PointCoord.xy - vec2(0.5);
    float ll = length(xy);
    if(ll > 0.5) discard;

    // Gradient glow
    float glow = 1.0 - (ll * 2.0);
    glow = pow(glow, 1.5);
    
    // Color mix based on randomness (some gold, some green)
    vec3 finalColor = mix(uColorBottom, uColorTop, vRandom);
    
    // Add extra brightness when in tree form for "magical" look
    float brightness = mix(0.8, 1.2, vMorph);

    gl_FragColor = vec4(finalColor * brightness, glow);
  }
`;

// --- COMPONENTS ---

const FoliageParticles: React.FC<{ isTreeForm: boolean }> = ({ isTreeForm }) => {
  const count = 15000;
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const morphValue = useRef(0); // 0 = scatter, 1 = tree

  const { positions, treePositions, scatterPositions, randoms, sizes } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const treePos = new Float32Array(count * 3);
    const scatterPos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    const sz = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Tree Shape: Cone
      // Height 7, base radius 2.5, starts at y=-3.5
      const tp = randomOnCone(7, 2.8, -3.5);
      treePos[i * 3] = tp.x;
      treePos[i * 3 + 1] = tp.y;
      treePos[i * 3 + 2] = tp.z;

      // Scatter Shape: Sphere
      const sp = randomInSphere(12);
      scatterPos[i * 3] = sp.x;
      scatterPos[i * 3 + 1] = sp.y;
      scatterPos[i * 3 + 2] = sp.z;

      // Initial buffer geometry position (doesn't matter much as shader overrides)
      pos[i * 3] = sp.x;
      pos[i * 3 + 1] = sp.y;
      pos[i * 3 + 2] = sp.z;

      rnd[i] = Math.random();
      sz[i] = Math.random() * 0.5 + 0.3; // Size variation
    }

    return {
      positions: pos,
      treePositions: treePos,
      scatterPositions: scatterPos,
      randoms: rnd,
      sizes: sz
    };
  }, []);

  useFrame(({ clock }) => {
    if (materialRef.current) {
      // Animate morph value
      const target = isTreeForm ? 1 : 0;
      morphValue.current = THREE.MathUtils.lerp(morphValue.current, target, 0.03);
      
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime();
      materialRef.current.uniforms.uMorph.value = morphValue.current;
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aTreePos" count={count} array={treePositions} itemSize={3} />
        <bufferAttribute attach="attributes-aScatterPos" count={count} array={scatterPositions} itemSize={3} />
        <bufferAttribute attach="attributes-aRandom" count={count} array={randoms} itemSize={1} />
        <bufferAttribute attach="attributes-aSize" count={count} array={sizes} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uColorBottom: { value: new THREE.Color(COLORS.emerald) },
          uColorTop: { value: new THREE.Color(COLORS.gold).multiplyScalar(1.2) }, // Boost gold brightness
        }}
        vertexShader={foliageVertexShader}
        fragmentShader={foliageFragmentShader}
      />
    </points>
  );
};

// Generic Instanced Component for Ornaments (Gifts, Baubles)
const MorphingInstances: React.FC<{
  isTreeForm: boolean;
  count: number;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  type: 'heavy' | 'light'; // Controls scatter physics feeling
  colorFn: (i: number) => THREE.Color;
  scaleFn: (i: number) => number;
}> = ({ isTreeForm, count, geometry, material, type, colorFn, scaleFn }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Store target positions
  const targets = useMemo(() => {
    const t: { tree: THREE.Vector3, scatter: THREE.Vector3, scale: number }[] = [];
    for(let i=0; i<count; i++) {
        // Spiral placement for Tree form
        const ratio = i / count;
        const angle = ratio * Math.PI * 20; // Multiple spirals
        const h = ratio * 6 - 3; // -3 to 3 height
        const normalizedH = (h + 3.5) / 7;
        const rCone = 2.6 * (1 - normalizedH) + 0.2; // slightly outside foliage
        
        // Add some random noise to placement so it's not a perfect line
        const r = rCone + (Math.random() - 0.5) * 0.5;
        
        const treePos = new THREE.Vector3(
            Math.cos(angle) * r,
            h,
            Math.sin(angle) * r
        );

        // Scatter form
        const scatterPos = randomInSphere(10);
        
        t.push({
            tree: treePos,
            scatter: scatterPos,
            scale: scaleFn(i)
        });
    }
    return t;
  }, [count]);

  useLayoutEffect(() => {
      // Set initial colors
      if(meshRef.current) {
          for(let i=0; i<count; i++) {
              meshRef.current.setColorAt(i, colorFn(i));
          }
          meshRef.current.instanceColor!.needsUpdate = true;
      }
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const time = clock.getElapsedTime();
    const lerpFactor = 0.05; // Smoothing speed

    for (let i = 0; i < count; i++) {
        // Retrieve current transform
        meshRef.current.getMatrixAt(i, dummy.matrix);
        dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
        
        const data = targets[i];
        
        // Determine target position
        const targetPos = isTreeForm ? data.tree : data.scatter;

        // Apply "Physics" based on type
        // Heavy items (gifts) float slower, Light items (baubles) float faster
        if (!isTreeForm) {
           const floatSpeed = type === 'heavy' ? 0.2 : 0.5;
           const floatAmp = type === 'heavy' ? 0.2 : 0.5;
           targetPos.y += Math.sin(time * floatSpeed + i) * 0.01 * floatAmp;
           
           // Rotate slowly while floating
           dummy.rotation.x += 0.01;
           dummy.rotation.z += 0.005;
        } else {
           // In tree form, stabilize rotation
           dummy.rotation.set(0, 0, 0); 
           // Maybe slight pendulum for baubles?
           if(type === 'light') {
               dummy.rotation.z = Math.sin(time * 2 + i) * 0.1;
           }
        }

        // Interpolate position
        dummy.position.lerp(targetPos, lerpFactor);
        
        // Scale transition (maybe shrink slightly when scattered?)
        const targetScale = data.scale * (isTreeForm ? 1 : 0.8);
        dummy.scale.setScalar(THREE.MathUtils.lerp(dummy.scale.x, targetScale, 0.1));

        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, count]} castShadow receiveShadow />
  );
};

// --- MAIN COMPONENT ---

interface TreeProps {
  isTreeForm: boolean;
}

export const ChristmasTree: React.FC<TreeProps> = ({ isTreeForm }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Materials
  const goldMaterial = useMemo(() => new THREE.MeshStandardMaterial({
      color: COLORS.gold,
      roughness: 0.1,
      metalness: 0.9,
      emissive: COLORS.goldDark,
      emissiveIntensity: 0.2
  }), []);

  const redVelvetMaterial = useMemo(() => new THREE.MeshStandardMaterial({
      color: COLORS.redVelvet,
      roughness: 0.4,
      metalness: 0.3,
  }), []);
  
  const giftMaterial = useMemo(() => new THREE.MeshStandardMaterial({
      color: COLORS.emeraldLight,
      roughness: 0.2,
      metalness: 0.1,
  }), []);

  // Geometries
  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 32, 32), []);
  const boxGeo = useMemo(() => {
      // Rounded box hack or just box
      return new THREE.BoxGeometry(1, 1, 1);
  }, []);

  return (
    <group ref={groupRef}>
      {/* 1. The Particle Foliage */}
      <FoliageParticles isTreeForm={isTreeForm} />

      {/* 2. Baubles (Spheres) - Light Physics */}
      <MorphingInstances
        isTreeForm={isTreeForm}
        count={80}
        geometry={sphereGeo}
        material={goldMaterial} // Material is overridden by setColorAt but base props used
        type="light"
        scaleFn={() => Math.random() * 0.2 + 0.15}
        colorFn={(i) => {
             const r = Math.random();
             if(r > 0.6) return new THREE.Color(COLORS.gold);
             if(r > 0.3) return new THREE.Color(COLORS.redVelvet);
             return new THREE.Color(COLORS.warmWhite);
        }}
      />

      {/* 3. Gifts (Boxes) - Heavy Physics */}
      <MorphingInstances
         isTreeForm={isTreeForm}
         count={30}
         geometry={boxGeo}
         material={giftMaterial}
         type="heavy"
         scaleFn={() => Math.random() * 0.3 + 0.25}
         colorFn={(i) => {
             return i % 2 === 0 ? new THREE.Color(COLORS.goldDark) : new THREE.Color(COLORS.emeraldDark);
         }}
      />
      
      {/* 4. Magic Dust (Always present but reacts) */}
      <Sparkles 
         count={200} 
         scale={isTreeForm ? 8 : 15} // Spread out when scattered
         size={isTreeForm ? 4 : 8} 
         speed={0.4} 
         opacity={0.6} 
         color={COLORS.goldLight} 
      />

      {/* 5. The Star Topper */}
      <StarTopper isTreeForm={isTreeForm} />

    </group>
  );
};

const StarTopper: React.FC<{isTreeForm: boolean}> = ({ isTreeForm }) => {
    const ref = useRef<THREE.Group>(null);
    useFrame(({clock}) => {
        if(ref.current) {
            // Lerp to position
            const targetY = isTreeForm ? 3.8 : 8; // Fly up when scattered
            const targetScale = isTreeForm ? 1 : 0;
            
            ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetY, 0.05);
            ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, targetScale, 0.05));
            ref.current.rotation.y += 0.01;
        }
    })

    return (
        <group ref={ref} position={[0, 8, 0]} scale={[0,0,0]}>
             <mesh>
                 <octahedronGeometry args={[0.5, 0]} />
                 <meshStandardMaterial
                    color={COLORS.gold}
                    emissive={COLORS.gold}
                    emissiveIntensity={2}
                    toneMapped={false}
                 />
             </mesh>
             <pointLight color={COLORS.gold} intensity={10} distance={5} />
        </group>
    )
}