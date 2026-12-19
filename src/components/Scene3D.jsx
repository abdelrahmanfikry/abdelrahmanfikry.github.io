import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// A stylised cluster: a control-plane core, worker nodes and the links between them.
// It is drawn once, on demand: no render loop, no motion while the visitor reads,
// no input handling, and nothing to run once the hero scrolls out of view.
const NODES = 14;
const INK = '#52525B', LIGHT = '#A1A1AA';

function Cluster({ target }) {
  const group = useRef();
  const { invalidate } = useThree();

  const { nodes, edges } = useMemo(() => {
    const nodes = Array.from({ length: NODES }, (_, i) => {
      const phi = Math.acos(1 - 2 * (i + 0.5) / NODES), theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.1 + (i % 3) * 0.35;
      return new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) * 0.8, r * Math.sin(phi) * Math.sin(theta));
    });
    const edges = [];
    nodes.forEach((n, i) => {
      edges.push([new THREE.Vector3(), n]);
      const j = (i + 1) % NODES;
      if (n.distanceTo(nodes[j]) < 3.2) edges.push([n, nodes[j]]);
    });
    return { nodes, edges };
  }, []);

  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(edges.flatMap(([a, b]) => [...a.toArray(), ...b.toArray()]), 3));
    return g;
  }, [edges]);

  useFrame(() => {
    const g = group.current; if (!g) return;
    const dx = target.current.x - g.rotation.y, dy = target.current.y - g.rotation.x;
    g.rotation.y += dx * 0.2; g.rotation.x += dy * 0.2;
    if (Math.abs(dx) + Math.abs(dy) > 0.0005) invalidate();
  });

  return (
    <group ref={group} rotation={[0.25, -0.5, 0]}>
      <mesh><icosahedronGeometry args={[0.85, 1]} /><meshBasicMaterial color={LIGHT} wireframe transparent opacity={0.55} /></mesh>
      <lineSegments geometry={lineGeo}><lineBasicMaterial color={INK} transparent opacity={0.6} /></lineSegments>
      {nodes.map((n, i) => (
        <mesh key={i} position={n}><boxGeometry args={[0.22, 0.22, 0.22]} /><meshBasicMaterial color={LIGHT} wireframe transparent opacity={0.5} /></mesh>
      ))}
    </group>
  );
}

export default function Scene3D() {
  const target = useRef({ x: -0.5, y: 0.25 });
  return (
    <div className="h-full w-full">
      <Canvas frameloop="demand" camera={{ position: [0, 0, 7.5], fov: 45 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }} style={{ pointerEvents: 'none' }}>
        <Cluster target={target} />
      </Canvas>
    </div>
  );
}
