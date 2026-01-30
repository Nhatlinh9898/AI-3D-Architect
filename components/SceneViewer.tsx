
import React, { useRef, useMemo, useEffect, useCallback } from 'react';
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Stars, Grid, Environment, ContactShadows, Gltf, Center, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import { GeneratedScene, SceneObject, ShapeType } from '../types';

interface SceneViewerProps {
  data: GeneratedScene | null;
  isLoading: boolean;
  showGrid: boolean;
  autoRotate: boolean;
  externalModelUrl?: string | null;
  captureScreenshot: boolean;
  onScreenshotCaptured: (url: string) => void;
  transformMode: 'translate' | 'rotate' | 'scale';
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onObjectUpdate: (id: string, updates: Partial<SceneObject>) => void;
}

// Helper to handle screenshot capture logic safely
const ScreenshotHandler = ({ capture, onCaptured }: { capture: boolean, onCaptured: (url: string) => void }) => {
  const { gl, scene, camera } = useThree();
  
  useEffect(() => {
    if (capture) {
        // Force a render to ensure everything is drawn
        gl.render(scene, camera);
        // Get Data URL
        const data = gl.domElement.toDataURL('image/png');
        // Pass back to parent - ensuring we don't pass any DOM nodes or events
        onCaptured(data);
    }
  }, [capture, gl, scene, camera, onCaptured]);
  
  return null;
}

interface ShapeRenderProps {
  obj: SceneObject;
  isSelected: boolean;
  onSelect: (id: string, e: ThreeEvent<MouseEvent>) => void;
  setRef: (id: string, mesh: THREE.Mesh | null) => void;
}

// Individual Shape Component
const ShapeRender: React.FC<ShapeRenderProps> = ({ obj, isSelected, onSelect, setRef }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (meshRef.current) {
        setRef(obj.id, meshRef.current);
    }
    return () => {
        setRef(obj.id, null);
    }
  }, [obj.id, setRef]);

  // Gentle floating animation - disabled when selected or if it's a plane
  useFrame((state) => {
    // Only animate if NOT selected. If selected, let the TransformControls/User handle position.
    if (meshRef.current && !isSelected && obj.type !== ShapeType.PLANE) {
         meshRef.current.position.y = obj.position.y + Math.sin(state.clock.elapsedTime + obj.position.x) * 0.05;
    }
  });

  const geometry = useMemo(() => {
    switch (obj.type) {
      // @ts-ignore - Intrinsic element property resolution fix
      case ShapeType.BOX: return <boxGeometry args={[1, 1, 1]} />;
      // @ts-ignore - Intrinsic element property resolution fix
      case ShapeType.SPHERE: return <sphereGeometry args={[0.5, 32, 32]} />;
      // @ts-ignore - Intrinsic element property resolution fix
      case ShapeType.CYLINDER: return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />;
      // @ts-ignore - Intrinsic element property resolution fix
      case ShapeType.CONE: return <coneGeometry args={[0.5, 1, 32]} />;
      // @ts-ignore - Intrinsic element property resolution fix
      case ShapeType.TORUS: return <torusGeometry args={[0.5, 0.2, 16, 100]} />;
      // @ts-ignore - Intrinsic element property resolution fix
      case ShapeType.ICOSAHEDRON: return <icosahedronGeometry args={[0.5, 0]} />;
      // @ts-ignore - Intrinsic element property resolution fix
      case ShapeType.PLANE: return <planeGeometry args={[1, 1]} />;
      // @ts-ignore - Intrinsic element property resolution fix
      default: return <boxGeometry args={[1, 1, 1]} />;
    }
  }, [obj.type]);

  const rotation: [number, number, number] = [
    obj.rotation?.x || 0,
    obj.rotation?.y || 0,
    obj.rotation?.z || 0
  ];
  
  // Adjust plane rotation typically to be flat on ground if user didn't specify
  if (obj.type === ShapeType.PLANE && rotation[0] === 0) {
     rotation[0] = -Math.PI / 2;
  }

  return (
    // @ts-ignore - Intrinsic element type resolution fix
    <mesh
      ref={meshRef}
      position={[obj.position.x, obj.position.y, obj.position.z]}
      rotation={rotation}
      scale={[obj.scale.x, obj.scale.y, obj.scale.z]}
      castShadow
      receiveShadow
      onClick={(e) => onSelect(obj.id, e)}
    >
      {geometry}
      {/* @ts-ignore - Intrinsic element type resolution fix */}
      <meshStandardMaterial 
        color={obj.color} 
        roughness={obj.roughness ?? 0.5} 
        metalness={obj.metalness ?? 0.1}
        emissive={isSelected ? "#aaaaaa" : "#000000"}
        emissiveIntensity={isSelected ? 0.3 : 0}
      />
    {/* @ts-ignore - Intrinsic element type resolution fix */}
    </mesh>
  );
};

// Main Canvas Component
const SceneViewer: React.FC<SceneViewerProps> = ({ 
  data, 
  isLoading, 
  showGrid, 
  autoRotate, 
  externalModelUrl, 
  captureScreenshot,
  onScreenshotCaptured,
  transformMode,
  selectedId,
  onSelect,
  onObjectUpdate 
}) => {
  const hasContent = !!data || !!externalModelUrl;
  
  // Store refs to meshes so we can attach TransformControls to them
  const meshRefs = useRef<Record<string, THREE.Mesh | null>>({});
  // Ref for OrbitControls to disable them during transformation
  const orbitControlsRef = useRef<any>(null);

  const setRef = useCallback((id: string, mesh: THREE.Mesh | null) => {
      meshRefs.current[id] = mesh;
  }, []);

  const handleSelect = (id: string, e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(id);
  };

  const handleMissed = () => {
    onSelect(null);
  };

  // Determine the target for TransformControls
  const targetObject = selectedId ? meshRefs.current[selectedId] : null;

  return (
    <div className="w-full h-full relative bg-gray-900 overflow-hidden">
      
      {isLoading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gray-900/80 backdrop-blur-sm pointer-events-none">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-blue-400 font-mono animate-pulse">Constructing Geometry...</p>
        </div>
      )}

      {!hasContent && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-500 pointer-events-none">
          <div className="text-center">
             <p className="mb-2">Describe a scene to generate or upload a 3D model.</p>
             <p className="text-sm opacity-50">.json .glb .gltf supported</p>
          </div>
        </div>
      )}

      <Canvas 
        shadows 
        gl={{ preserveDrawingBuffer: true }} 
        camera={{ position: [8, 5, 8], fov: 50 }}
        onPointerMissed={handleMissed}
      >
        <ScreenshotHandler capture={captureScreenshot} onCaptured={onScreenshotCaptured} />
        {/* @ts-ignore - Intrinsic element property resolution fix */}
        <color attach="background" args={[data?.backgroundColor || '#111827']} />
        
        {/* Lighting */}
        {/* @ts-ignore - Intrinsic element property resolution fix */}
        <ambientLight intensity={0.5} />
        {/* @ts-ignore - Intrinsic element property resolution fix */}
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        {/* @ts-ignore - Intrinsic element property resolution fix */}
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        {/* Environment */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {showGrid && (
          <Grid infiniteGrid fadeDistance={30} sectionColor="#4b5563" cellColor="#374151"/>
        )}
        
        <Environment preset="city" />

        {/* Generated Objects */}
        {data && (
          // @ts-ignore - Intrinsic element type resolution fix
          <group>
            {data.objects.map((obj, index) => (
              <ShapeRender 
                key={obj.id || index} 
                obj={obj} 
                isSelected={selectedId === obj.id}
                onSelect={handleSelect}
                setRef={setRef}
              />
            ))}
          {/* @ts-ignore - Intrinsic element type resolution fix */}
          </group>
        )}

        {/* Centralized Transform Controls */}
        {/* Added key={selectedId} to force remount when selection changes to avoid "Object cannot be cloned" errors */}
        {selectedId && targetObject && (
            <TransformControls
                key={`${selectedId}-${transformMode}`}
                object={targetObject}
                mode={transformMode}
                makeDefault={false}
                onDraggingChanged={(event) => {
                    if (orbitControlsRef.current) {
                        orbitControlsRef.current.enabled = !event.value;
                    }
                }}
                onMouseUp={() => {
                   // Re-fetch mesh from ref to be safe
                   const mesh = meshRefs.current[selectedId];
                   if (mesh) {
                       const { position, rotation, scale } = mesh;
                       // Convert Three.js objects to plain JSON-safe objects before sending up
                       // This is CRITICAL: We must destruct and create a NEW plain object. 
                       // Passing the Vector3/Euler directly can cause "Object cannot be cloned" errors in React dev tools or state.
                       onObjectUpdate(selectedId, {
                           position: { x: position.x, y: position.y, z: position.z },
                           rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
                           scale: { x: scale.x, y: scale.y, z: scale.z }
                       });
                   }
                }}
            />
        )}

        {/* External Imported Model */}
        {externalModelUrl && (
          <Center top>
            <Gltf src={externalModelUrl} castShadow receiveShadow />
          </Center>
        )}

        <ContactShadows position={[0, -0.01, 0]} opacity={0.5} scale={20} blur={2} far={4} />
        
        {/* Orbit Controls - linked to ref for disabling during transform */}
        <OrbitControls ref={orbitControlsRef} makeDefault autoRotate={autoRotate} />
      </Canvas>
    </div>
  );
};

export default SceneViewer;
