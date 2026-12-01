import { Suspense, useMemo, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, Environment, Lightformer, ContactShadows, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

/* ─── Lightning bolt (extruded profile) ───────────────────────────────────── */
function Bolt({ ...props }) {
    const geometry = useMemo(() => {
        const s = new THREE.Shape()
        s.moveTo(0.26, 1)
        s.lineTo(-0.44, 0.06)
        s.lineTo(-0.06, 0.06)
        s.lineTo(-0.2, -1)
        s.lineTo(0.48, 0.0)
        s.lineTo(0.08, 0.0)
        s.closePath()
        const g = new THREE.ExtrudeGeometry(s, {
            depth: 0.26,
            bevelEnabled: true,
            bevelSize: 0.035,
            bevelThickness: 0.035,
            bevelSegments: 2,
            curveSegments: 4
        })
        g.center()
        return g
    }, [])

    return (
        <Float speed={1.6} rotationIntensity={0.5} floatIntensity={1.1}>
            <mesh geometry={geometry} castShadow {...props}>
                <meshStandardMaterial
                    color="#ffb020"
                    emissive="#ff7b00"
                    emissiveIntensity={0.85}
                    metalness={0.62}
                    roughness={0.24}
                />
            </mesh>
        </Float>
    )
}

/* ─── Copper inductor coil (helix tube) ───────────────────────────────────── */
function Coil(props) {
    const geometry = useMemo(() => {
        const turns = 7
        const radius = 0.44
        const height = 1.45
        const pts = []
        for (let i = 0; i <= turns * 26; i++) {
            const t = i / (turns * 26)
            const a = t * Math.PI * 2 * turns
            pts.push(new THREE.Vector3(Math.cos(a) * radius, t * height - height / 2, Math.sin(a) * radius))
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 340, 0.036, 8, false)
    }, [])

    return (
        <Float speed={1.1} rotationIntensity={0.35} floatIntensity={0.7}>
            <group {...props}>
                <mesh geometry={geometry} castShadow>
                    <meshStandardMaterial color="#c87f3c" metalness={1} roughness={0.28} />
                </mesh>
                {/* core rod */}
                <mesh>
                    <cylinderGeometry args={[0.11, 0.11, 1.62, 20]} />
                    <meshStandardMaterial color="#39424d" metalness={0.8} roughness={0.35} />
                </mesh>
            </group>
        </Float>
    )
}

/* ─── Electrolytic capacitor ──────────────────────────────────────────────── */
function Capacitor(props) {
    return (
        <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
            <group {...props}>
                <mesh castShadow>
                    <cylinderGeometry args={[0.34, 0.34, 1.05, 32]} />
                    <meshStandardMaterial color="#1b2733" metalness={0.35} roughness={0.42} />
                </mesh>
                {/* polarity stripe */}
                <mesh position={[0, 0, 0.345]}>
                    <boxGeometry args={[0.16, 0.86, 0.02]} />
                    <meshStandardMaterial color="#22e3ff" emissive="#22e3ff" emissiveIntensity={0.9} />
                </mesh>
                {[0.55, -0.55].map((y) => (
                    <mesh key={y} position={[0, y, 0]}>
                        <cylinderGeometry args={[0.35, 0.35, 0.07, 32]} />
                        <meshStandardMaterial color="#c6d0da" metalness={0.95} roughness={0.22} />
                    </mesh>
                ))}
            </group>
        </Float>
    )
}

/* ─── Circuit board with glowing traces ───────────────────────────────────── */
const TRACES = [
    [-1.25, 0.42, 1.5, 0.045, '#ffb020'],
    [-0.2, 0.1, 1.1, 0.045, '#22e3ff'],
    [0.75, -0.38, 1.7, 0.045, '#ffb020'],
    [-0.85, -0.42, 0.9, 0.04, '#22e3ff'],
    [1.05, 0.4, 1.2, 0.04, '#ffb020'],
    [0.2, -0.05, 0.75, 0.035, '#7ef0ff']
]

function Board(props) {
    return (
        <group {...props}>
            <RoundedBox args={[3.5, 0.14, 1.9]} radius={0.07} smoothness={4} castShadow receiveShadow>
                <meshStandardMaterial color="#0d2b22" metalness={0.35} roughness={0.55} />
            </RoundedBox>
            {TRACES.map(([x, z, w, h, color], i) => (
                <mesh key={i} position={[x, 0.085, z]} rotation={[0, i % 2 ? 0.35 : -0.2, 0]}>
                    <boxGeometry args={[w, 0.014, h]} />
                    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} />
                </mesh>
            ))}
            {/* solder pads */}
            {[[-1.3, 0.9], [1.35, -0.85], [0.1, 0.86], [-0.5, -0.86], [1.4, 0.75]].map(([x, z], i) => (
                <mesh key={i} position={[x, 0.09, z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.07, 0.07, 0.02, 16]} />
                    <meshStandardMaterial color="#d9c48a" metalness={0.9} roughness={0.3} emissive="#ffb020" emissiveIntensity={0.35} />
                </mesh>
            ))}
            {/* chips */}
            <mesh position={[-0.55, 0.17, 0.1]} castShadow>
                <boxGeometry args={[0.5, 0.16, 0.34]} />
                <meshStandardMaterial color="#151b22" metalness={0.4} roughness={0.5} />
            </mesh>
            <mesh position={[0.8, 0.15, -0.35]} castShadow>
                <boxGeometry args={[0.34, 0.12, 0.26]} />
                <meshStandardMaterial color="#151b22" metalness={0.4} roughness={0.5} />
            </mesh>
        </group>
    )
}

/* ─── Animated high-voltage arc between two electrodes ────────────────────── */
function Arc({ from, to, seed = 0, color = '#8ef2ff' }) {
    const COUNT = 18
    const geometry = useMemo(() => {
        const g = new THREE.BufferGeometry()
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3))
        return g
    }, [])
    const material = useMemo(
        () => new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
        [color]
    )
    const line = useMemo(() => new THREE.Line(geometry, material), [geometry, material])

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime() + seed
        const arr = geometry.attributes.position.array
        for (let i = 0; i < COUNT; i++) {
            const k = i / (COUNT - 1)
            const bend = Math.sin(k * Math.PI)
            arr[i * 3] = THREE.MathUtils.lerp(from[0], to[0], k)
            arr[i * 3 + 1] = THREE.MathUtils.lerp(from[1], to[1], k) + Math.sin(i * 12.9 + t * 19) * 0.14 * bend
            arr[i * 3 + 2] = THREE.MathUtils.lerp(from[2], to[2], k) + Math.cos(i * 7.7 + t * 15) * 0.1 * bend
        }
        geometry.attributes.position.needsUpdate = true
        material.opacity = 0.35 + Math.abs(Math.sin(t * 6.5)) * 0.6
    })

    return <primitive object={line} />
}

function Electrode(props) {
    return (
        <group {...props}>
            <mesh castShadow>
                <cylinderGeometry args={[0.055, 0.075, 0.36, 16]} />
                <meshStandardMaterial color="#c6d0da" metalness={0.95} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
                <sphereGeometry args={[0.09, 20, 20]} />
                <meshStandardMaterial color="#ffb020" emissive="#ff9d00" emissiveIntensity={2.4} />
            </mesh>
        </group>
    )
}

/* ─── Sparks ─────────────────────────────────────────────────────────────── */
function Sparks({ count = 90 }) {
    const geometry = useMemo(() => {
        const g = new THREE.BufferGeometry()
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
        return g
    }, [count])

    const particles = useMemo(
        () =>
            Array.from({ length: count }, () => ({
                p: new THREE.Vector3((Math.random() - 0.5) * 3.4, Math.random() * 1.4 - 0.9, (Math.random() - 0.5) * 1.8),
                v: new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.2 + Math.random() * 0.45, (Math.random() - 0.5) * 0.25),
                life: Math.random()
            })),
        [count]
    )

    useFrame((_, delta) => {
        const arr = geometry.attributes.position.array
        particles.forEach((s, i) => {
            s.p.addScaledVector(s.v, delta)
            s.life += delta * 0.45
            if (s.life > 1) {
                s.p.set((Math.random() - 0.5) * 3.4, -0.95, (Math.random() - 0.5) * 1.5)
                s.life = 0
            }
            arr[i * 3] = s.p.x
            arr[i * 3 + 1] = s.p.y
            arr[i * 3 + 2] = s.p.z
        })
        geometry.attributes.position.needsUpdate = true
    })

    return (
        <points geometry={geometry}>
            <pointsMaterial
                color="#ffd27a"
                size={0.045}
                sizeAttenuation
                transparent
                opacity={0.9}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
            />
        </points>
    )
}

/* ─── Responsive rig with pointer parallax ────────────────────────────────── */
function Rig({ mouse }) {
    const group = useRef()
    const aspect = useThree((s) => s.viewport.aspect)
    const narrow = aspect < 1.05

    useFrame((_, delta) => {
        if (!group.current) return
        const k = 1 - Math.pow(0.001, delta)
        group.current.rotation.y += (mouse.x * 0.16 - group.current.rotation.y) * k
        group.current.rotation.x += (-mouse.y * 0.1 - group.current.rotation.x) * k
    })

    return (
        <group ref={group} scale={narrow ? 0.72 : 0.98} position={[0, narrow ? 0.15 : 0.05, 0]}>
            <Bolt position={[-1.42, 0.55, 0]} scale={1.02} />
            <Coil position={[1.42, 0.15, -0.15]} rotation={[0, 0, 0.16]} />
            <Capacitor position={[1.28, -0.92, 0.62]} rotation={[0, 0, 0.08]} scale={0.92} />

            <Board position={[0.1, -1.5, -0.15]} rotation={[0.48, 0.1, 0]} />

            <Electrode position={[-1.55, 1.42, -0.25]} />
            <Electrode position={[1.55, 1.42, -0.25]} />
            <Arc from={[-1.55, 1.62, -0.25]} to={[1.55, 1.62, -0.25]} seed={0} />
            <Arc from={[-1.55, 1.6, -0.25]} to={[1.55, 1.6, -0.25]} seed={2.3} color="#ffe6a8" />
            <pointLight position={[0, 1.62, -0.25]} color="#8ef2ff" intensity={9} distance={5.5} />

            <Sparks />
        </group>
    )
}

export default function ElectricalScene() {
    const [mouse, setMouse] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const onMove = (e) => {
            const x = (e.clientX / window.innerWidth) * 2 - 1
            const y = -((e.clientY / window.innerHeight) * 2 - 1)
            setMouse({ x, y })
        }
        window.addEventListener('pointermove', onMove)
        return () => window.removeEventListener('pointermove', onMove)
    }, [])

    return (
        <Canvas
            dpr={[1, 1.8]}
            camera={{ position: [0, 0.35, 6.3], fov: 42 }}
            gl={{ antialias: true, alpha: true }}
            style={{ width: '100%', height: '100%' }}
        >
            <fog attach="fog" args={['#07090c', 8, 14.5]} />
            <ambientLight intensity={0.55} />
            <hemisphereLight args={['#9fd8ff', '#0a0f14', 0.9]} />
            <directionalLight position={[4, 6, 4]} intensity={2.1} castShadow />
            <directionalLight position={[-5, 2, -3]} intensity={0.9} color="#22e3ff" />

            <Suspense fallback={null}>
                <Environment resolution={256}>
                    <Lightformer form="rect" intensity={5.5} position={[0, 4, -5]} scale={[9, 5, 1]} color="#ffffff" />
                    <Lightformer form="rect" intensity={3.6} position={[-5, 1, 2]} scale={[4, 6, 1]} color="#ffb020" />
                    <Lightformer form="rect" intensity={3.2} position={[5, 0, 2]} scale={[4, 6, 1]} color="#22e3ff" />
                    <Lightformer form="ring" intensity={2} position={[0, -4, 2]} scale={4} color="#0b1220" />
                </Environment>

                <Rig mouse={mouse} />

                <ContactShadows position={[0, -2.05, 0]} opacity={0.5} scale={9} blur={2.8} far={3.4} color="#000000" />
            </Suspense>
        </Canvas>
    )
}
