import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import {
  AdditiveBlending,
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  MathUtils,
  PMREMGenerator,
  SplineCurve,
  TubeGeometry,
  Vector2,
  Vector3,
  type AmbientLight,
  type DirectionalLight,
  type Group,
  type MeshStandardMaterial,
  type PointLight,
  type ShaderMaterial,
  type SpriteMaterial,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const colors = {
  coral: '#ff7a66',
  white: '#fbf7fa',
  cord: '#2a122d',
  brass: '#dcab63',
  steel: '#cfcad2',
  warm: '#ffc38a',
}

/** Share of one screen height the visitor scrolls to finish the lamp. */
const scrollToFinish = 0.95

const points = (values: number[][]) => values.map(([x, y]) => new Vector2(x, y))
const smooth = (values: number[][]) => new SplineCurve(points(values)).getPoints(64)

const shadeOutside = smooth([[0.2, 0.52], [0.24, 0.5], [0.3, 0.44], [0.52, 0.34], [0.78, 0.14], [0.96, -0.14], [1.04, -0.42], [1.06, -0.5]])
const shadeInside = smooth([[0.18, 0.49], [0.29, 0.41], [0.5, 0.31], [0.75, 0.12], [0.93, -0.15], [1.01, -0.43], [1.06, -0.5]])
const glassProfile = smooth([[0.15, 0.3], [0.16, 0.2], [0.2, 0.08], [0.31, -0.08], [0.38, -0.24], [0.38, -0.36], [0.33, -0.5], [0.22, -0.6], [0.1, -0.645], [0, -0.65]])
const capProfile = smooth([[0.035, 0.2], [0.05, 0.19], [0.07, 0.12], [0.15, 0.06], [0.2, 0], [0.2, -0.05]])

// Glass is nearly clear face-on and brighter towards its edges.
const glassVertex = `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 position4 = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-position4.xyz);
    gl_Position = projectionMatrix * position4;
  }
`
const glassFragment = `
  uniform float uRoom;
  uniform float uGlow;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec3 normal = normalize(vNormal);
    if (dot(normal, vView) < 0.0) normal = -normal;
    float facing = max(dot(normal, vView), 0.0);
    float edge = pow(1.0 - facing, 2.4);
    vec3 halfway = normalize(normalize(vec3(-0.55, 0.65, 0.75)) + vView);
    float shine = pow(max(dot(normal, halfway), 0.0), 90.0);
    float window = pow(max(dot(normal, normalize(vec3(0.6, 0.1, 0.8))), 0.0), 40.0) * 0.22;
    vec3 tint = mix(vec3(1.0, 0.97, 0.93), vec3(1.0, 0.8, 0.55), uGlow);
    float alpha = (0.05 + edge * 0.75 + window) * uRoom + shine * uRoom + uGlow * (0.35 + 0.45 * facing);
    gl_FragColor = vec4(tint, clamp(alpha, 0.0, 0.95));
    #include <colorspace_fragment>
  }
`

type Vector = [number, number, number]

type PartProps = {
  /** Where the part floats before the lamp is built. */
  from: Vector
  spin: Vector
  /** Where the part belongs in the finished lamp. */
  home?: number
  /** Start and end of this part's move, as a share of the whole scroll. */
  during: [number, number]
  progress: { current: number }
  children: ReactNode
}

function Part({ from, spin, home = 0, during, progress, children }: PartProps) {
  const group = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (!group.current) return
    const apart = 1 - MathUtils.smootherstep(progress.current, during[0], during[1])
    const time = clock.elapsedTime
    const phase = from[0] * 3 + from[1]
    group.current.position.set(
      from[0] * apart,
      home + (from[1] + Math.sin(time * 0.9 + phase) * 0.07) * apart,
      from[2] * apart,
    )
    group.current.rotation.set(
      (spin[0] + Math.sin(time * 0.5 + phase) * 0.16) * apart,
      (spin[1] + time * 0.22) * apart,
      (spin[2] + Math.cos(time * 0.6 + phase) * 0.1) * apart,
    )
  })

  return <group ref={group}>{children}</group>
}

function filamentGeometry() {
  const curve: Vector3[] = [new Vector3(-0.09, 0.2, 0), new Vector3(-0.13, -0.1, 0)]
  for (let i = 0; i <= 60; i++) {
    const t = i / 60
    const angle = t * Math.PI * 14
    curve.push(new Vector3(MathUtils.lerp(-0.15, 0.15, t), -0.2 + Math.sin(t * Math.PI) * 0.07 + Math.sin(angle) * 0.035, Math.cos(angle) * 0.035))
  }
  curve.push(new Vector3(0.13, -0.1, 0), new Vector3(0.09, 0.2, 0))
  return new TubeGeometry(new CatmullRomCurve3(curve), 320, 0.009, 8)
}

function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128)
  gradient.addColorStop(0, 'rgba(255,214,165,0.95)')
  gradient.addColorStop(0.2, 'rgba(255,184,120,0.42)')
  gradient.addColorStop(0.5, 'rgba(255,150,100,0.12)')
  gradient.addColorStop(1, 'rgba(255,140,100,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  return new CanvasTexture(canvas)
}

function Lamp({ lightsOn, onBuiltChange }: Omit<LampAssemblyProps, 'active'>) {
  const { viewport, gl, scene } = useThree()
  const sway = useRef<Group>(null)
  const progress = useRef(0)
  const wasBuilt = useRef(false)
  const pointer = useRef(0)
  const room = useRef(0)
  const glow = useRef(0)
  const ambient = useRef<AmbientLight>(null)
  const key = useRef<DirectionalLight>(null)
  const bulbLight = useRef<PointLight>(null)
  const filament = useRef<MeshStandardMaterial>(null)
  const glass = useRef<ShaderMaterial>(null)
  const glassUniforms = useMemo(() => ({ uRoom: { value: 0 }, uGlow: { value: 0 } }), [])
  const inside = useRef<MeshStandardMaterial>(null)
  const halo = useRef<SpriteMaterial>(null)
  const wire = useMemo(filamentGeometry, [])
  const haloMap = useMemo(glowTexture, [])

  const wide = viewport.width > viewport.height
  const size = wide ? Math.min(1, viewport.width / 9.6) : 0.62
  const x = wide ? viewport.width * 0.305 : viewport.width * 0.16
  const y = wide ? viewport.height * 0.15 : viewport.height * 0.225
  const cordLength = (viewport.height / 2 - y) / size + 1

  useEffect(() => {
    const generator = new PMREMGenerator(gl)
    const texture = generator.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = texture
    return () => {
      scene.environment = null
      texture.dispose()
      generator.dispose()
    }
  }, [gl, scene])

  useEffect(() => {
    const track = (event: PointerEvent) => {
      pointer.current = (event.clientX / window.innerWidth) * 2 - 1
    }
    window.addEventListener('pointermove', track, { passive: true })
    return () => window.removeEventListener('pointermove', track)
  }, [])

  useEffect(
    () => () => {
      wire.dispose()
      haloMap.dispose()
    },
    [wire, haloMap],
  )

  useFrame(({ clock }, frameTime) => {
    const delta = Math.min(frameTime, 0.1)
    const target = MathUtils.clamp(window.scrollY / (window.innerHeight * scrollToFinish), 0, 1)
    progress.current = MathUtils.damp(progress.current, target, 8, delta)
    const built = progress.current > 0.965
    if (built !== wasBuilt.current) {
      wasBuilt.current = built
      onBuiltChange(built)
    }

    // Before the lights come on, the parts stay just bright enough to follow.
    room.current = MathUtils.damp(room.current, lightsOn ? 1 : 0.42, 5, delta)
    glow.current = MathUtils.damp(glow.current, lightsOn && built ? 1 : 0, 10, delta)
    scene.environmentIntensity = 0.6 * room.current
    if (ambient.current) ambient.current.intensity = 0.15 * room.current
    if (key.current) key.current.intensity = 1.5 * room.current
    if (bulbLight.current) bulbLight.current.intensity = glow.current * 7
    if (filament.current) filament.current.emissiveIntensity = glow.current * 9
    if (glass.current) {
      glass.current.uniforms.uRoom.value = room.current
      glass.current.uniforms.uGlow.value = glow.current
    }
    if (inside.current) inside.current.emissiveIntensity = glow.current * 0.75
    if (halo.current) halo.current.opacity = glow.current * 0.6

    if (sway.current) {
      const swing = MathUtils.smoothstep(progress.current, 0.7, 1)
      const angle = (Math.sin(clock.elapsedTime * 0.9) * 0.018 + pointer.current * 0.05) * swing
      sway.current.rotation.z = MathUtils.damp(sway.current.rotation.z, angle, 3, delta)
    }
  })

  const part = { progress }

  return (
    <>
      <ambientLight ref={ambient} intensity={0} />
      <directionalLight ref={key} position={[-4, 5, 6]} intensity={0} color="#fff0df" />
      <group position={[x, y, 0]} scale={size}>
        <group ref={sway} position={[0, cordLength, 0]}>
          <group position={[0, -cordLength, 0]}>
            <Part {...part} from={[0, 1.15, 0]} spin={[0, 0, 0]} during={[0, 0.3]}>
              <mesh position={[0, 0.86 + cordLength / 2, 0]}>
                <cylinderGeometry args={[0.022, 0.022, cordLength, 10]} />
                <meshStandardMaterial color={colors.cord} roughness={0.7} />
              </mesh>
            </Part>

            <Part {...part} from={[-0.95, 0.35, 0.5]} spin={[0.9, 0.4, -0.7]} home={0.72} during={[0.06, 0.4]}>
              <mesh>
                <latheGeometry args={[capProfile, 48]} />
                <meshStandardMaterial color={colors.brass} metalness={0.95} roughness={0.24} side={DoubleSide} />
              </mesh>
            </Part>

            <Part {...part} from={[1.05, 0.55, 0.3]} spin={[-0.8, 0.5, 0.9]} home={0.44} during={[0.14, 0.5]}>
              <mesh>
                <cylinderGeometry args={[0.18, 0.18, 0.44, 48]} />
                <meshStandardMaterial color={colors.brass} metalness={0.95} roughness={0.22} />
              </mesh>
              {[-0.14, -0.07, 0, 0.07, 0.14].map((level) => (
                <mesh key={level} position={[0, level, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.182, 0.014, 10, 48]} />
                  <meshStandardMaterial color={colors.brass} metalness={0.95} roughness={0.3} />
                </mesh>
              ))}
            </Part>

            <Part {...part} from={[0.3, 0.15, -1.1]} spin={[0.5, 0.2, -0.5]} during={[0.24, 0.66]}>
              <mesh>
                <latheGeometry args={[shadeOutside, 96]} />
                <meshStandardMaterial color="#f2452f" roughness={0.34} side={DoubleSide} />
              </mesh>
              <mesh>
                <latheGeometry args={[shadeInside, 96]} />
                <meshStandardMaterial
                  ref={inside}
                  color={colors.white}
                  emissive={colors.warm}
                  emissiveIntensity={0}
                  roughness={0.5}
                  side={DoubleSide}
                />
              </mesh>
            </Part>

            <Part {...part} from={[-1.2, -0.75, 0.6]} spin={[1.1, 0.3, 0.5]} home={0.2} during={[0.36, 0.76]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.24, 0.045, 20, 64]} />
                <meshStandardMaterial color={colors.white} roughness={0.3} />
              </mesh>
            </Part>

            <Part {...part} from={[1.1, -1.35, 0.5]} spin={[0.8, 0.6, -0.9]} home={0.1} during={[0.44, 0.84]}>
              <mesh>
                <cylinderGeometry args={[0.135, 0.135, 0.28, 40]} />
                <meshStandardMaterial color={colors.steel} metalness={0.95} roughness={0.28} />
              </mesh>
              {[-0.1, -0.05, 0, 0.05, 0.1].map((level) => (
                <mesh key={level} position={[0, level, 0]} rotation={[Math.PI / 2 + 0.07, 0, 0]}>
                  <torusGeometry args={[0.138, 0.017, 10, 40]} />
                  <meshStandardMaterial color={colors.steel} metalness={0.95} roughness={0.24} />
                </mesh>
              ))}
            </Part>

            <Part {...part} from={[0.15, -1.65, 0.9]} spin={[0.3, 0.8, 0.7]} home={-0.1} during={[0.5, 0.9]}>
              <mesh geometry={wire}>
                <meshStandardMaterial
                  ref={filament}
                  color={colors.brass}
                  metalness={0.6}
                  roughness={0.3}
                  emissive={colors.warm}
                  emissiveIntensity={0}
                />
              </mesh>
            </Part>

            <Part {...part} from={[-0.75, -1.75, 0.5]} spin={[-0.6, 0.2, -0.9]} home={-0.1} during={[0.56, 0.96]}>
              <mesh renderOrder={2}>
                <latheGeometry args={[glassProfile, 64]} />
                <shaderMaterial
                  ref={glass}
                  uniforms={glassUniforms}
                  vertexShader={glassVertex}
                  fragmentShader={glassFragment}
                  transparent
                  depthWrite={false}
                  side={DoubleSide}
                />
              </mesh>
            </Part>

            <sprite position={[0, -0.62, 0.6]} scale={5} renderOrder={3}>
              <spriteMaterial ref={halo} map={haloMap} transparent opacity={0} depthTest={false} depthWrite={false} blending={AdditiveBlending} />
            </sprite>
            <pointLight ref={bulbLight} position={[0, -0.5, 0.2]} color={colors.warm} intensity={0} distance={7} />
          </group>
        </group>
      </group>
    </>
  )
}

type LampAssemblyProps = {
  lightsOn: boolean
  /** Called when the last part fits, and again if the visitor scrolls back up. */
  onBuiltChange: (built: boolean) => void
  /** Rendering stops while the header is off screen. */
  active: boolean
}

/** Lamp parts that float in front of the photo and build a working lamp as the visitor scrolls. */
export default function LampAssembly({ lightsOn, active, onBuiltChange }: LampAssemblyProps) {
  return (
    <Canvas
      aria-hidden="true"
      camera={{ position: [0, 0, 12], fov: 30 }}
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true }}
      frameloop={active ? 'always' : 'never'}
    >
      <Lamp lightsOn={lightsOn} onBuiltChange={onBuiltChange} />
    </Canvas>
  )
}
