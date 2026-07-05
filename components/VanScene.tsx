'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, MeshDistortMaterial, Sphere, Box, Cylinder, Torus } from '@react-three/drei';
import * as THREE from 'three';

function VanBody() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* Van main body */}
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[3, 1.4, 1.4]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Van cab */}
      <mesh position={[1.1, 1.1, 0]}>
        <boxGeometry args={[0.85, 0.7, 1.35]} />
        <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Orange stripe */}
      <mesh position={[0, 0.62, 0.71]}>
        <boxGeometry args={[3, 0.12, 0.01]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 0.62, -0.71]}>
        <boxGeometry args={[3, 0.12, 0.01]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.5} />
      </mesh>

      {/* Windshield */}
      <mesh position={[1.45, 1.05, 0]}>
        <boxGeometry args={[0.05, 0.55, 1.1]} />
        <meshStandardMaterial color="#88ccff" transparent opacity={0.3} metalness={1} roughness={0} />
      </mesh>

      {/* Headlights */}
      <mesh position={[1.52, 0.72, 0.45]}>
        <boxGeometry args={[0.04, 0.18, 0.28]} />
        <meshStandardMaterial color="#fffbe0" emissive="#ffdd88" emissiveIntensity={2} />
      </mesh>
      <mesh position={[1.52, 0.72, -0.45]}>
        <boxGeometry args={[0.04, 0.18, 0.28]} />
        <meshStandardMaterial color="#fffbe0" emissive="#ffdd88" emissiveIntensity={2} />
      </mesh>

      {/* Wheels */}
      {[[-0.9, 0], [0.9, 0]].map(([x], i) => (
        <group key={i}>
          <mesh position={[x, -0.15, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.22, 32]} />
            <meshStandardMaterial color="#111" metalness={0.5} roughness={0.8} />
          </mesh>
          <mesh position={[x, -0.15, 0.79]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.05, 8]} />
            <meshStandardMaterial color="#555" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh position={[x, -0.15, -0.78]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.22, 32]} />
            <meshStandardMaterial color="#111" metalness={0.5} roughness={0.8} />
          </mesh>
          <mesh position={[x, -0.15, -0.79]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.05, 8]} />
            <meshStandardMaterial color="#555" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Wrench logo on side */}
      <mesh position={[-0.5, 0.75, 0.72]}>
        <torusGeometry args={[0.12, 0.03, 8, 20, Math.PI * 1.5]} />
        <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

function FloatingWrench({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * 0.5;
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.15;
    }
  });

  return (
    <mesh ref={ref} position={position}>
      <torusGeometry args={[0.18, 0.05, 8, 24, Math.PI * 1.5]} />
      <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.6} metalness={0.8} roughness={0.2} />
    </mesh>
  );
}

function Particles() {
  const count = 60;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
  }

  const ref = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.02} color="#f97316" transparent opacity={0.4} />
    </points>
  );
}

export default function VanScene() {
  return (
    <Canvas
      camera={{ position: [0, 1, 6], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={1} color="#ffffff" />
      <pointLight position={[-3, 2, 2]} intensity={1.5} color="#f97316" />
      <pointLight position={[3, -1, 3]} intensity={0.5} color="#f97316" />
      <Environment preset="night" />

      <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.3}>
        <VanBody />
      </Float>

      <FloatingWrench position={[-3.5, 1.5, 0]} />
      <FloatingWrench position={[3.2, 0.5, -1]} />
      <FloatingWrench position={[-2.5, -1.5, 0.5]} />

      <Particles />
    </Canvas>
  );
}
