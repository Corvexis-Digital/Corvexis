import React, { useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';

const SKIN_STYLES = {
    default: { body: '#2e9e63', emissive: '#0c3a24' },
    dragon: { body: '#d8a51e', emissive: '#4a2c00' },
    reptile: { body: '#26b39d', emissive: '#063e38' },
};

const BODY_Y = 0.30; // 让蛇腹贴着地面

// 生成鳞片凹凸贴图
const makeScaleBump = () => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#7a7a7a';
    ctx.fillRect(0, 0, size, size);

    const cell = 32;
    for (let row = 0; row < size / cell + 1; row++) {
        for (let col = 0; col < size / cell + 1; col++) {
            const x = col * cell + (row % 2 ? cell / 2 : 0);
            const y = row * cell;
            const grad = ctx.createRadialGradient(x, y - 4, 1, x, y, cell * 0.55);
            grad.addColorStop(0, '#e8e8e8');
            grad.addColorStop(0.65, '#9a9a9a');
            grad.addColorStop(1, '#4a4a4a');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(x, y, cell * 0.48, cell * 0.38, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 12);
    return tex;
};

const scaleBump = makeScaleBump();

// 沿路径生成带尾部收细的管状蛇身
const buildTaperedTube = (points) => {
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
    const tubularSegments = Math.max(32, points.length * 8);
    const radialSegments = 14;
    const frames = curve.computeFrenetFrames(tubularSegments, false);

    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= tubularSegments; i++) {
        const t = i / tubularSegments;
        const p = curve.getPointAt(t);
        const radius = 0.045 + 0.27 * Math.pow(1 - t, 1.35);

        const N = frames.normals[i];
        const B = frames.binormals[i];

        for (let j = 0; j <= radialSegments; j++) {
            const v = (j / radialSegments) * Math.PI * 2;
            const sin = Math.sin(v);
            const cos = -Math.cos(v);

            const nx = cos * N.x + sin * B.x;
            const ny = cos * N.y + sin * B.y;
            const nz = cos * N.z + sin * B.z;

            positions.push(p.x + radius * nx, p.y + radius * ny, p.z + radius * nz);
            normals.push(nx, ny, nz);
            uvs.push(j / radialSegments, t);
        }
    }

    for (let i = 0; i < tubularSegments; i++) {
        for (let j = 0; j < radialSegments; j++) {
            const a = i * (radialSegments + 1) + j;
            const b = a + radialSegments + 1;
            const c = b + 1;
            const d = a + 1;
            indices.push(a, b, d, b, c, d);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    return geometry;
};

const Snake = () => {
    const snake = useGameStore(state => state.snake);
    const skin = useGameStore(state => state.skin);
    const style = SKIN_STYLES[skin] || SKIN_STYLES.default;

    const { scene: headSource } = useGLTF('/models/snake_head.glb');
    const head = useMemo(() => headSource.clone(true), [headSource]);

    // 蛇头需要覆盖其他物体渲染，避免被高台遮住
    useEffect(() => {
        head.traverse(obj => {
            if (!obj.isMesh) return;
            obj.renderOrder = 1000;
            const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
            materials.forEach(mat => {
                mat.depthTest = false;
                mat.depthWrite = false;
            });
        });
    }, [head]);

    const geometry = useMemo(() => {
        if (snake.length < 2) return null;
        const points = snake.map(p => new THREE.Vector3(p.x, p.y + BODY_Y, p.z));
        return buildTaperedTube(points);
    }, [snake]);

    useEffect(() => () => { geometry?.dispose(); }, [geometry]);

    const headTransform = useMemo(() => {
        const h = snake[0];
        const neck = snake[1] || h;
        let dx = h.x - neck.x;
        let dz = h.z - neck.z;
        if (dx === 0 && dz === 0) dx = 1;
        return {
            position: [h.x, h.y + BODY_Y, h.z],
            yaw: Math.atan2(-dz, dx),
        };
    }, [snake]);

    if (!snake.length) return null;

    return (
        <group>
            {geometry && (
                <mesh geometry={geometry} renderOrder={999} castShadow>
                    <meshStandardMaterial
                        color={style.body}
                        emissive={style.emissive}
                        emissiveIntensity={0.45}
                        roughness={0.42}
                        metalness={0.2}
                        bumpMap={scaleBump}
                        bumpScale={0.018}
                        depthTest={false}
                        depthWrite={false}
                    />
                </mesh>
            )}

            <group
                position={headTransform.position}
                rotation={[0, headTransform.yaw, 0]}
                scale={0.8}
            >
                <primitive object={head} />
            </group>
        </group>
    );
};

export default Snake;
