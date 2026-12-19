import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// A stylised Kubernetes-like cluster: a control-plane core, worker nodes on orbits,
// edges between them and data packets travelling along the edges.
const NODES = 14;

function useAccent() {
  return useMemo(() => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#4ade80'), []);
}

function Cluster({ reduced }) {
  const group = useRef();
  const core = useRef();
  const packets = useRef();
  const accent = useAccent();

  const { nodes, edges } = useMemo(() => {
    const nodes = Array.from({ length: NODES }, (_, i) => {
      const phi = Math.acos(1 - 2 * (i + 0.5) / NODES), theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.1 + (i % 3) * 0.35;
      return new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) * 0.8, r * Math.sin(phi) * Math.sin(theta));
    });
    const edges = [];
    nodes.forEach((n, i) => {
      edges.push([new THREE.Vector3(), n]);
      const j = (i + 1) % NODES, k = (i + 5) % NODES;
      if (n.distanceTo(nodes[j]) < 3.2) edges.push([n, nodes[j]]);
      if (i % 2 === 0 && n.distanceTo(nodes[k]) < 3.4) edges.push([n, nodes[k]]);
    });
    return { nodes, edges };
  }, []);

  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(edges.flatMap(([a, b]) => [...a.toArray(), ...b.toArray()]), 3));
    return g;
  }, [edges]);

  const packetData = useMemo(() => edges.map((_, i) => ({ edge: i, t: Math.random(), speed: 0.15 + Math.random() * 0.35 })).filter((_, i) => i % 2 === 0), [edges]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      const px = state.pointer.x, py = state.pointer.y;
      group.current.rotation.y += reduced ? 0 : dt * 0.08;
      group.current.rotation.x += ((py * 0.25) - group.current.rotation.x) * 0.04;
      group.current.rotation.z += ((-px * 0.12) - group.current.rotation.z) * 0.04;
    }
    if (core.current && !reduced) { core.current.rotation.x = t * 0.3; core.current.rotation.y = t * 0.2; core.current.scale.setScalar(1 + Math.sin(t * 2) * 0.03); }
    if (packets.current) {
      packetData.forEach((p, i) => {
        if (!reduced) p.t = (p.t + dt * p.speed) % 1;
        const [a, b] = edges[p.edge];
        dummy.position.lerpVectors(a, b, p.t);
        dummy.scale.setScalar(0.6 + Math.sin(p.t * Math.PI) * 0.6);
        dummy.updateMatrix();
        packets.current.setMatrixAt(i, dummy.matrix);
      });
      packets.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.9} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.55, 0]} />
        <meshBasicMaterial color={accent} transparent opacity={0.18} />
      </mesh>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#8b93a7" transparent opacity={0.18} />
      </lineSegments>
      {nodes.map((n, i) => (
        <group key={i} position={n}>
          <mesh>
            <boxGeometry args={[0.22, 0.22, 0.22]} />
            <meshBasicMaterial color={i % 4 === 0 ? accent : '#e4e4e7'} wireframe={i % 4 !== 0} transparent opacity={i % 4 === 0 ? 0.95 : 0.55} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={packets} args={[null, null, packetData.length]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color={accent} />
      </instancedMesh>
    </group>
  );
}

function Stars() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(); const n = 600; const a = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) a[i] = (Math.random() - 0.5) * 30;
    g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g;
  }, []);
  return <points geometry={geo}><pointsMaterial size={0.02} color="#71717a" transparent opacity={0.7} /></points>;
}

export default function Scene3D() {
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas camera={{ position: [0, 0, 7.5], fov: 45 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} frameloop={reduced ? 'demand' : 'always'}>
      <Cluster reduced={reduced} />
      <Stars />
    </Canvas>
  );
}
