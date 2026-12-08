import React, {useLayoutEffect} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {cameraFov, overlay, smokePose} from './pose';
import {readRenderer, rendererMarker} from '../../components/three/renderer-info';

const Camera = ({position}: {position: [number, number, number]}) => {
  const camera = useThree(state => state.camera);
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
  }, [camera, position]);
  return null;
};

const ContextReport = () => {
  const gl = useThree(state => state.gl);
  useLayoutEffect(() => {
    console.log(rendererMarker + encodeURIComponent(JSON.stringify(readRenderer(gl.getContext()))));
  }, [gl]);
  return null;
};

// Declarative R3F ownership: no external primitive, loader, texture or renderer.
const Rotor = ({angle}: {angle: number}) => (
  <group rotation={[0, 0, angle]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.42, 0.42, 0.34, 32]}/>
      <meshStandardMaterial color="#dbe8f2" metalness={0.45} roughness={0.4}/>
    </mesh>
    {Array.from({length: 5}, (_, i) => (
      <group key={i} rotation={[0, 0, i * Math.PI * 2 / 5]}>
        <mesh position={[0.94, 0, 0]} rotation={[0.25, 0, 0.32]}>
          <boxGeometry args={[1.18, 0.46, 0.18]}/>
          <meshStandardMaterial color={i === 0 ? '#ffc979' : '#68dce5'} roughness={0.45}/>
        </mesh>
      </group>
    ))}
  </group>
);

export const PesThreeSmoke: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const pose = smokePose(frame, fps);
  return (
    <AbsoluteFill style={{backgroundColor: '#142532', fontFamily: 'sans-serif', color: '#f5faff'}}>
      <ThreeCanvas width={width} height={height} dpr={1} camera={{fov: cameraFov, near: 0.1, far: 30}}>
        <color attach="background" args={['#142532']}/>
        <Camera position={pose.camera}/>
        <ContextReport/>
        <ambientLight intensity={0.7}/>
        <directionalLight position={[3, 5, 6]} intensity={2.2}/>
        <directionalLight position={[-3, 1, -3]} intensity={1.2}/>
        <mesh position={[0, 0, -0.22]}>
          <torusGeometry args={[1.8, 0.12, 12, 64]}/>
          <meshStandardMaterial color="#8197a8" metalness={0.3} roughness={0.6}/>
        </mesh>
        <Rotor angle={pose.angle}/>
      </ThreeCanvas>
      <div style={{position: 'absolute', top: overlay.top, left: overlay.left, right: overlay.right, fontSize: 44, fontWeight: 700}}>
        Three.js · diagnostischer Render
      </div>
      <div style={{position: 'absolute', left: overlay.left, bottom: overlay.footer, fontSize: 34}}>
        {pose.label}
      </div>
      <div style={{position: 'absolute', right: overlay.right, bottom: overlay.footer, fontSize: 30}}>
        Geometrischer Rotor · keine Simulation
      </div>
    </AbsoluteFill>
  );
};
