import React, { Suspense, useRef } from 'react';
import { ScrollControls, Environment, Sparkles, OrbitControls, Html } from '@react-three/drei';
import { useThree, useFrame } from '@react-three/fiber';
import { CarModel } from './CarModel';
import { CameraRig } from './CameraRig';
import { SetupTool } from './SetupTool';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { Group } from 'three';

interface ExperienceProps {
  setStep: (idx: number) => void;
  freeRoam: boolean;
}

// HUD Overlay for coordinate tracking
const DebugHUD = ({ controlsRef }: { controlsRef: React.RefObject<any> }) => {
  const { camera } = useThree();
  const hudRef = useRef<HTMLDivElement>(null);

  useFrame(() => {
    if (hudRef.current) {
      const { x, y, z } = camera.position;
      let tx = 0, ty = 0, tz = 0;
      
      // Attempt to get OrbitControls target
      if (controlsRef.current?.target) {
        tx = controlsRef.current.target.x;
        ty = controlsRef.current.target.y;
        tz = controlsRef.current.target.z;
      }

      hudRef.current.innerHTML = `
        <div style="margin-bottom:8px; border-bottom:1px solid #555; padding-bottom:4px; color:#0f0; font-weight:bold;">CAMERA DEBUG</div>
        <div style="display:flex; justify-content:space-between;"><span>POS X:</span> <span style="color:#fff">${x.toFixed(2)}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>POS Y:</span> <span style="color:#fff">${y.toFixed(2)}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>POS Z:</span> <span style="color:#fff">${z.toFixed(2)}</span></div>
        <div style="margin-top:8px; border-top:1px solid #333; paddingTop:4px; color:#aaa;">TARGET (LOOKAT)</div>
        <div style="display:flex; justify-content:space-between;"><span>TGT X:</span> <span>${tx.toFixed(2)}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>TGT Y:</span> <span>${ty.toFixed(2)}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>TGT Z:</span> <span>${tz.toFixed(2)}</span></div>
      `;
    }
  });

  return (
    <Html position={[0, 0, 0]} fullscreen style={{ pointerEvents: 'none', zIndex: 1000 }}>
      <div 
        ref={hudRef} 
        style={{ 
          position: 'absolute', 
          top: 20, 
          left: 20, 
          width: '200px',
          fontFamily: 'monospace', 
          fontSize: '12px', 
          backgroundColor: 'rgba(0,0,0,0.85)', 
          padding: '15px',
          border: '1px solid #333',
          borderRadius: '4px',
          color: '#888',
          pointerEvents: 'auto',
          userSelect: 'text'
        }} 
      />
    </Html>
  );
};

export const Experience: React.FC<ExperienceProps> = ({ setStep, freeRoam }) => {
  const controlsRef = useRef<any>(null);
  const carGroupRef = useRef<Group>(null);

  // Auto-rotate the car when not in debug mode
  useFrame((state, delta) => {
    if (!freeRoam && carGroupRef.current) {
      // Slow, cinematic spin
      carGroupRef.current.rotation.y += delta * 0.1;
    } else if (freeRoam && carGroupRef.current) {
      // Reset rotation in debug mode for easier editing
      carGroupRef.current.rotation.y = 0;
    }
  });

  const SceneContent = () => (
    <>
      <Suspense fallback={null}>
          <CarModel ref={carGroupRef} debug={freeRoam} />
      </Suspense>
      <Sparkles count={50} scale={8} size={2} speed={0.4} opacity={0.5} color="#fff" />
      
      {/* DEBUG HELPERS */}
      {freeRoam && (
        <>
            <axesHelper args={[10]} position={[0, 0.01, 0]} /> 
            <gridHelper args={[500, 500, 0xff0000, 0x222222]} position={[0, 0, 0]} />
            <DebugHUD controlsRef={controlsRef} />
            <SetupTool />
        </>
      )}
    </>
  );

  return (
    <>
      <ambientLight intensity={0.5} color="#444" />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} castShadow shadow-bias={-0.0001} />
      <spotLight position={[-10, -5, -10]} angle={0.5} intensity={2} color="#204060" />

      <Environment preset="city" background={false} />

      <EffectComposer enableNormalPass={false}>
        <Bloom luminanceThreshold={1} mipmapBlur intensity={1.5} radius={0.6} />
        <Noise opacity={0.05} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>

      {freeRoam ? (
        <>
          <OrbitControls ref={controlsRef} enableZoom={true} enablePan={true} dampingFactor={0.05} />
          <SceneContent />
        </>
      ) : (
        <ScrollControls pages={5} damping={0.2}>
          {/* Pass the car ref so camera can sync with rotation */}
          <CameraRig setStep={setStep} carRef={carGroupRef} />
          <SceneContent />
        </ScrollControls>
      )}
    </>
  );
};
