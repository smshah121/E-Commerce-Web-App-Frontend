import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  Float,
  ContactShadows,
  RoundedBox,
} from "@react-three/drei";

function PowerBank() {
  return (
    <group rotation={[0.25, 0.6, 0]}>
      {/* Body */}
      <RoundedBox args={[1.2, 2.1, 0.38]} radius={0.12} smoothness={6}>
        <meshStandardMaterial color="#17171a" metalness={0.85} roughness={0.22} />
      </RoundedBox>

      {/* Display strip */}
      <RoundedBox args={[0.72, 0.2, 0.02]} radius={0.04} position={[0, 0.65, 0.195]}>
        <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={1.6} />
      </RoundedBox>

      {/* Logo plate */}
      <RoundedBox args={[0.5, 0.5, 0.01]} radius={0.05} position={[0, -0.15, 0.195]}>
        <meshStandardMaterial color="#2a2a2f" metalness={1} roughness={0.15} />
      </RoundedBox>

      {/* Port */}
      <RoundedBox args={[0.3, 0.06, 0.1]} radius={0.02} position={[0, -1.05, 0]}>
        <meshStandardMaterial color="#000" />
      </RoundedBox>
    </group>
  );
}

export default function ProductScene3D() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 40 }} dpr={[1, 2]} gl={{ alpha: true }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 5, 3]} intensity={1.2} />
      <pointLight position={[-4, -2, 2]} intensity={8} color="#7c3aed" />
      <pointLight position={[4, 2, -2]} intensity={8} color="#2563eb" />

      <Suspense fallback={null}>
        <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.8}>
          <PowerBank />
        </Float>
        <ContactShadows position={[0, -1.6, 0]} opacity={0.5} scale={6} blur={2.5} />
        <Environment preset="city" />
      </Suspense>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={2}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.7}
      />
    </Canvas>
  );
}