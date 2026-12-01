import React, { useEffect, useRef, useMemo, useLayoutEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, PerspectiveCamera, useGLTF } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import Snake from './Snake';
import Food from './Food';
import TetrisBlocks from './TetrisBlocks';
import VisualEffects from './VisualEffects';

// Neon Terrain with height-based tiles
const TILE_COLORS = [
    { color: '#0a1628', border: '#1a3a6a' },
    { color: '#0f2a4a', border: '#3a7abd' },
    { color: '#1a3a6a', border: '#5a9ae8' },
    { color: '#20446f', border: '#7ab8f5' },
    { color: '#27507f', border: '#9ad0ff' },
];

const TerrainLayer = ({ height, cells }) => {
    const solidRef = useRef();
    const wireRef = useRef();
    const theme = TILE_COLORS[height] || TILE_COLORS[TILE_COLORS.length - 1];

    useLayoutEffect(() => {
        const dummy = new THREE.Object3D();

        cells.forEach(([x, z], i) => {
            // Solid tile
            dummy.position.set(x, height / 2 - 0.05, z);
            dummy.rotation.set(0, 0, 0);
            dummy.updateMatrix();
            solidRef.current.setMatrixAt(i, dummy.matrix);

            // Neon wireframe on top
            dummy.position.set(x, height + 0.01, z);
            dummy.rotation.set(-Math.PI / 2, 0, 0);
            dummy.updateMatrix();
            wireRef.current.setMatrixAt(i, dummy.matrix);
        });

        solidRef.current.instanceMatrix.needsUpdate = true;
        wireRef.current.instanceMatrix.needsUpdate = true;
    }, [cells, height]);

    return (
        <group>
            <instancedMesh ref={solidRef} args={[undefined, undefined, cells.length]}>
                <boxGeometry args={[0.95, height + 0.1, 0.95]} />
                <meshStandardMaterial color={theme.color} roughness={0.2} metalness={0.8} />
            </instancedMesh>
            <instancedMesh ref={wireRef} args={[undefined, undefined, cells.length]}>
                <planeGeometry args={[0.95, 0.95]} />
                <meshStandardMaterial
                    color={theme.border}
                    emissive={theme.border}
                    emissiveIntensity={2}
                    wireframe
                />
            </instancedMesh>
        </group>
    );
};

const Terrain = () => {
    const levelMap = useGameStore(state => state.levelMap);

    const layers = useMemo(() => {
        const rows = levelMap.length;
        const cols = levelMap[0].length;
        const groups = new Map();

        levelMap.forEach((row, z) => {
            row.forEach((height, x) => {
                if (!groups.has(height)) groups.set(height, []);
                groups.get(height).push([x - cols / 2 + 0.5, z - rows / 2 + 0.5]);
            });
        });

        return [...groups.entries()]
            .sort((a, b) => a[0] - b[0])
            .map(([height, cells]) => ({ height, cells }));
    }, [levelMap]);

    return (
        <group>
            {layers.map(layer => (
                <TerrainLayer key={layer.height} height={layer.height} cells={layer.cells} />
            ))}
        </group>
    );
};

// Blender 导出的实体舞台
const Platform = () => {
    const { scene } = useGLTF('/models/platform.glb');
    return <primitive object={scene} position={[0, -0.12, 0]} />;
};

// Smoothly follow the snake head from a 3/4 top-down angle
const FollowCamera = () => {
    const head = useGameStore(state => state.snake[0]);
    const direction = useGameStore(state => state.direction);
    const lookTarget = useRef(new THREE.Vector3(0, 0.5, 0));
    const desiredPos = useRef(new THREE.Vector3(6, 13, 13));

    useFrame((state, delta) => {
        if (!head) return;

        // Frame-rate independent smoothing
        const k = 1 - Math.exp(-6 * delta);

        // 相机在蛇头后方，并沿行进方向略微前移，提前看到前方路况
        desiredPos.current.set(
            head.x + 6 - direction.x * 2,
            head.y + 13,
            head.z + 13 - direction.z * 2
        );
        state.camera.position.lerp(desiredPos.current, k);

        lookTarget.current.lerp(
            new THREE.Vector3(
                head.x + direction.x * 1.2,
                head.y + 0.6,
                head.z + direction.z * 1.2
            ),
            k
        );
        state.camera.lookAt(lookTarget.current);
    });

    return null;
};

const GameLoop = () => {
    const moveSnake = useGameStore(state => state.moveSnake);
    const status = useGameStore(state => state.status);
    const lastUpdate = useRef(0);
    const TICK_RATE = 0.18;

    useFrame((state) => {
        if (status === 'PLAYING') {
            if (state.clock.elapsedTime - lastUpdate.current > TICK_RATE) {
                moveSnake();
                lastUpdate.current = state.clock.elapsedTime;
            }
        }
    });
    return null;
};

const Scene = () => {
    const setDirection = useGameStore(state => state.setDirection);
    const startGame = useGameStore(state => state.startGame);
    const status = useGameStore(state => state.status);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
            if (status === 'IDLE' || status === 'GAMEOVER') {
                if (e.code === 'Space') startGame();
                return;
            }
            switch (e.key) {
                case 'w': case 'W': case 'ArrowUp': setDirection({ x: 0, y: 0, z: -1 }); break;
                case 's': case 'S': case 'ArrowDown': setDirection({ x: 0, y: 0, z: 1 }); break;
                case 'a': case 'A': case 'ArrowLeft': setDirection({ x: -1, y: 0, z: 0 }); break;
                case 'd': case 'D': case 'ArrowRight': setDirection({ x: 1, y: 0, z: 0 }); break;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [status, setDirection, startGame]);

    return (
        <Canvas
            shadows
            style={{ height: '100vh', width: '100vw' }}
            gl={{ antialias: false, stencil: false, depth: true }}
        >
            <color attach="background" args={['#020408']} />
            <fog attach="fog" args={['#020408', 26, 60]} />

            <PerspectiveCamera makeDefault position={[6, 13, 13]} fov={50} />
            <FollowCamera />

            <ambientLight intensity={0.1} />
            <directionalLight position={[5, 10, 5]} intensity={0.5} castShadow />
            <pointLight position={[0, 5, 0]} intensity={1} color="#4488ff" />

            <Stars radius={100} depth={50} count={5000} factor={4} saturation={1} fade speed={1} />

            <Suspense fallback={null}>
                <Platform />
                <Snake />
            </Suspense>
            <Terrain />
            <Food />
            <TetrisBlocks />
            <VisualEffects />

            <GameLoop />

            {/* Post-processing: BLOOM is key for Neon */}
            <EffectComposer disableNormalPass>
                <Bloom
                    intensity={1.5}
                    luminanceThreshold={0.2}
                    luminanceSmoothing={0.9}
                    mipmapBlur
                />
                <ChromaticAberration offset={[0.001, 0.001]} />
                <Vignette eskil={false} offset={0.1} darkness={1.1} />
            </EffectComposer>
        </Canvas>
    );
};

export default Scene;
