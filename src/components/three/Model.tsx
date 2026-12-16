"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { bloom, fascia, lid } from "./surfaces";

type Props = {
  playing: boolean;
  input: RefObject<{ horizontal: number; vertical: number; scroll: number; turn: number }>;
  onLoad: () => void;
};

function ServerStack({ input, onLoad }: Pick<Props, "input" | "onLoad">) {
  const stack = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const parts = useMemo(() => ({
    chassis: new RoundedBoxGeometry(3.76, .54, 3.21, 4, .068),
    cap: new RoundedBoxGeometry(3.8, .095, 3.25, 3, .04),
    stripe: new RoundedBoxGeometry(3.69, .032, 3.15, 2, .015),
    face: new THREE.PlaneGeometry(3.65, .455),
    side: new THREE.PlaneGeometry(3.11, .455),
    lid: new THREE.PlaneGeometry(3.72, 3.17),
    core: new RoundedBoxGeometry(2.65, .26, 2.2, 2, .09),
    frontMap: fascia(), sideMap: fascia(true), lidMap: lid(true), warmMap: lid(false), flare: bloom(),
  }), []);
  useEffect(() => () => { Object.values(parts).forEach(p => p.dispose()); }, [parts]);

  const motion = useRef({ t: 0, angle: 0, pitch: 0, scroll: 0, loaded: false });
  useFrame(({ camera, size }, delta) => {
    const { horizontal, vertical, scroll, turn } = input.current;
    const state = motion.current;
    const dt = Math.min(.05, delta);
    const damp = THREE.MathUtils.damp;
    state.t += dt;
    state.angle = damp(state.angle, turn + horizontal * .32, 6, dt);
    state.pitch = damp(state.pitch, vertical * .135, 4.5, dt);
    state.scroll = damp(state.scroll, scroll, 6, dt);
    const { t } = state;
    camera.zoom = (size.width / 8.05) * (1 + .1 * state.scroll);
    camera.updateProjectionMatrix();
    pivot.current!.rotation.x = .435 + state.pitch;
    pivot.current!.rotation.y = -.62 + .045 * Math.sin(t * .54) + state.angle + .38 * state.scroll;
    pivot.current!.position.y = Math.sin(t * 1.18) * .047;
    key.current!.position.x = -4 + state.angle * .6;
    stack.current!.children.forEach((group, i) => {
      group.position.y = (1 - i) * (1.155 + .028 * Math.sin(t * 1.08) + state.scroll * .52);
    });
    if (!state.loaded) {
      state.loaded = true;
      onLoad();
    }
  });

  return (
    <>
      <ambientLight intensity={1.12} />
      <directionalLight ref={key} position={[-4, 6, 4]} intensity={2.3} />
      <directionalLight position={[4, 3, -5]} intensity={2.5} color="#ff8237" />
      <group ref={pivot}>
        <group ref={stack}>
          {[0, 1, 2].map((index) => (
            <group key={index}>
              <mesh geometry={parts.chassis}>
                <meshPhongMaterial color="#222329" specular="#82858c" shininess={35} />
              </mesh>
              <mesh geometry={parts.cap} position-y={.305}>
                <meshPhongMaterial color="#393a3d" specular="#aeb3bd" shininess={28} />
              </mesh>
              <mesh geometry={parts.lid} position-y={.353} rotation-x={-Math.PI / 2}>
                <meshBasicMaterial map={index === 0 ? parts.lidMap : parts.warmMap} />
              </mesh>
              <mesh geometry={parts.stripe} position-y={-.284}>
                <meshBasicMaterial color="#ff700c" />
              </mesh>
              <mesh geometry={parts.cap} position-y={-.343}>
                <meshPhongMaterial color="#16171b" specular="#66686f" shininess={44} />
              </mesh>
              {index !== 2 && (
                <mesh geometry={parts.core} position-y={-.53}>
                  <meshBasicMaterial color="#ff8418" />
                </mesh>
              )}
              {[1, -1].map(sign => (
                <group key={sign} rotation-y={sign === 1 ? 0 : Math.PI}>
                  <mesh geometry={parts.face} position-z={1.606}>
                    <meshBasicMaterial map={parts.frontMap} />
                  </mesh>
                  <mesh geometry={parts.side} position-x={1.881} rotation-y={Math.PI / 2}>
                    <meshBasicMaterial map={parts.sideMap} />
                  </mesh>
                  <sprite position={[0, -.29, 1.63]} scale={[3.9, .22, 1]}>
                    <spriteMaterial map={parts.flare} blending={THREE.AdditiveBlending} opacity={.5} depthWrite={false} />
                  </sprite>
                  {index !== 2 && (
                    <sprite position={[0, -.57, 1.3]} scale={[4.6, 1.1, 1]}>
                      <spriteMaterial map={parts.flare} blending={THREE.AdditiveBlending} opacity={.85} depthWrite={false} />
                    </sprite>
                  )}
                </group>
              ))}
            </group>
          ))}
        </group>
      </group>
    </>
  );
}

export default function Model({ playing, input, onLoad }: Props) {
  return (
    <Canvas orthographic camera={{ position: [0, 0, 10], near: .1, far: 50 }}
      dpr={[1, 1.75]} frameloop={playing ? "always" : "never"} flat gl={{ alpha: true, antialias: true }}>
      <ServerStack input={input} onLoad={onLoad} />
    </Canvas>
  );
}
