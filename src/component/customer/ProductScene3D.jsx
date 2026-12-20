import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  Float,
  ContactShadows,
  RoundedBox,
} from "@react-three/drei";

/* ---------- Models (apne .glb se replace kar sakte ho) ---------- */

function PowerBank() {
  return (
    <group rotation={[0.25, 0.6, 0]}>
      <RoundedBox args={[1.2, 2.1, 0.38]} radius={0.12} smoothness={6}>
        <meshStandardMaterial color="#17171a" metalness={0.85} roughness={0.22} />
      </RoundedBox>
      <RoundedBox args={[0.72, 0.2, 0.02]} radius={0.04} position={[0, 0.65, 0.195]}>
        <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={1.6} />
      </RoundedBox>
      <RoundedBox args={[0.5, 0.5, 0.01]} radius={0.05} position={[0, -0.15, 0.195]}>
        <meshStandardMaterial color="#2a2a2f" metalness={1} roughness={0.15} />
      </RoundedBox>
    </group>
  );
}

function Adapter() {
  return (
    <group rotation={[0.3, 0.7, 0]}>
      <RoundedBox args={[1.3, 1.3, 1.3]} radius={0.15} smoothness={6}>
        <meshStandardMaterial color="#f4f4f5" roughness={0.35} />
      </RoundedBox>
      <mesh position={[-0.3, 0, 0.85]}>
        <boxGeometry args={[0.1, 0.45, 0.4]} />
        <meshStandardMaterial color="#d4d4d8" metalness={1} roughness={0.2} />
      </mesh>
      <mesh position={[0.3, 0, 0.85]}>
        <boxGeometry args={[0.1, 0.45, 0.4]} />
        <meshStandardMaterial color="#d4d4d8" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}

function EarbudsCase() {
  return (
    <group rotation={[0.3, 0.5, 0]}>
      <RoundedBox args={[1.6, 1.2, 0.7]} radius={0.3} smoothness={8}>
        <meshStandardMaterial color="#fafafa" roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.1, 0.355]}>
        <boxGeometry args={[1.5, 0.02, 0.01]} />
        <meshStandardMaterial color="#a1a1aa" />
      </mesh>
      <mesh position={[0, -0.3, 0.36]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

function Headphones() {
  return (
    <group rotation={[0.1, 0.5, 0]}>
      <mesh position={[0, 0.2, 0]}>
        <torusGeometry args={[1, 0.07, 16, 64, Math.PI]} />
        <meshStandardMaterial color="#9ca3af" metalness={1} roughness={0.2} />
      </mesh>
      {[-1, 1].map((x) => (
        <mesh key={x} position={[x * 1, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.5, 0.5, 0.35, 48]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

const PRODUCTS = [
  { id: "powerbank", name: "Power Bank", Model: PowerBank },
  { id: "adapter", name: "Adapter", Model: Adapter },
  { id: "case", name: "Earbuds", Model: EarbudsCase },
  { id: "headphones", name: "Headphones", Model: Headphones },
];

/* Product change hone par smooth pop-in */
function Pop({ children }) {
  const ref = useRef();
  useFrame((_, d) => {
    if (!ref.current) return;
    const s = ref.current.scale.x;
    ref.current.scale.setScalar(s + (1 - s) * Math.min(d * 6, 1));
  });
  return (
    <group ref={ref} scale={0.01}>
      {children}
    </group>
  );
}

/* ---------- Main ---------- */

export default function ProductScene3D() {
  const [active, setActive] = useState(0);
  const { Model } = PRODUCTS[active];

  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 40 }}
        dpr={[1, 2]}
        gl={{ alpha: true }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[4, 5, 3]} intensity={1.2} />
        <pointLight position={[-4, -2, 2]} intensity={8} color="#7c3aed" />
        <pointLight position={[4, 2, -2]} intensity={8} color="#2563eb" />

        <Suspense fallback={null}>
          <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.6}>
            <Pop key={PRODUCTS[active].id}>
              <Model />
            </Pop>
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

      {/* Hint */}
      <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-black/50 border border-white/10 backdrop-blur-md text-xs text-gray-300 pointer-events-none">
        Drag to rotate
      </span>

      {/* Pagination */}
      <div className="absolute bottom-4 inset-x-0 flex justify-center gap-2 px-3">
        {PRODUCTS.map((p, i) => (
          <button
            key={p.id}
            onClick={() => setActive(i)}
            className={`px-3 py-1.5 rounded-full text-xs border backdrop-blur-md transition-all duration-300 ${
              i === active
                ? "bg-white text-black border-white"
                : "bg-black/50 text-gray-300 border-white/10 hover:bg-white/10"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}