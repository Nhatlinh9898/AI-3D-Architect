import React, { useState, useEffect, useRef, useCallback } from 'react';
import SceneViewer from './components/SceneViewer';
import PromptInput from './components/PromptInput';
import PropertiesPanel from './components/PropertiesPanel';
import { generateSceneFromPrompt, evolveScene, fuseScenes, generateAlgorithmicScene } from './services/geminiService';
import { GeneratedScene, ShapeType, SceneObject } from './types';
import { Layout, AlertCircle, Download, Trash2, Grid3X3, RotateCw, Save, BookOpen, Sparkles, Box, Upload, Dna, Camera, GitMerge, Settings, Sliders, Layers, Move, Scaling, MousePointer2, Calculator, Hexagon, Network, Triangle, Activity, Grid, Snowflake, Wind, Infinity, BoxSelect, Orbit, Aperture, User, Smile, Hand, Skull, CircleDot, LayoutList, Heart, Eye, Cloud, Footprints, Ear, Droplet, Zap } from 'lucide-react';

const TEMPLATES: GeneratedScene[] = [
  {
    theme: "Cozy House",
    backgroundColor: "#87CEEB",
    description: "A simple house with a red roof and a door.",
    objects: [
      { id: "house-base", name: "Base", type: ShapeType.BOX, position: {x:0, y:1, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:2, y:2, z:2}, color: "#F5F5DC", roughness: 0.5, metalness: 0 },
      { id: "house-roof", name: "Roof", type: ShapeType.CONE, position: {x:0, y:2.5, z:0}, rotation: {x:0, y:Math.PI/4, z:0}, scale: {x:2.8, y:1.5, z:2.8}, color: "#8B0000", roughness: 0.5, metalness: 0 },
      { id: "house-door", name: "Door", type: ShapeType.BOX, position: {x:0, y:0.75, z:1.05}, rotation: {x:0, y:0, z:0}, scale: {x:0.6, y:1.5, z:0.1}, color: "#4A3728", roughness: 0.5, metalness: 0 },
      { id: "ground", name: "Lawn", type: ShapeType.CYLINDER, position: {x:0, y:-0.1, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:8, y:0.2, z:8}, color: "#4CAF50", roughness: 1, metalness: 0 }
    ]
  },
  {
    theme: "Green Tree",
    backgroundColor: "#E0F7FA",
    description: "A vibrant green tree with detailed foliage.",
    objects: [
      { id: "tree-trunk", name: "Trunk", type: ShapeType.CYLINDER, position: {x:0, y:0.75, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:0.4, y:1.5, z:0.4}, color: "#5D4037", roughness: 0.9, metalness: 0 },
      { id: "tree-foliage-1", name: "Foliage Bottom", type: ShapeType.CONE, position: {x:0, y:1.75, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:1.8, y:1.5, z:1.8}, color: "#2E7D32", roughness: 0.8, metalness: 0 },
      { id: "tree-foliage-2", name: "Foliage Top", type: ShapeType.CONE, position: {x:0, y:2.5, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:1.4, y:1.5, z:1.4}, color: "#388E3C", roughness: 0.8, metalness: 0 }
    ]
  },
  {
    theme: "Sport Car",
    backgroundColor: "#111827",
    description: "A sleek red sports car.",
    objects: [
       { id: "car-body", name: "Body", type: ShapeType.BOX, position: {x:0, y:0.5, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:2, y:0.5, z:4}, color: "#D32F2F", roughness: 0.3, metalness: 0.6 },
       { id: "car-top", name: "Cabin", type: ShapeType.BOX, position: {x:0, y:1.0, z:-0.5}, rotation: {x:0, y:0, z:0}, scale: {x:1.8, y:0.6, z:2}, color: "#212121", roughness: 0.1, metalness: 0.8 },
       { id: "wheel-fl", name: "Wheel FL", type: ShapeType.CYLINDER, position: {x:-1.1, y:0.25, z:1.2}, rotation: {x:0, y:0, z:Math.PI/2}, scale: {x:0.6, y:0.2, z:0.6}, color: "#212121", roughness: 0.8, metalness: 0 },
       { id: "wheel-fr", name: "Wheel FR", type: ShapeType.CYLINDER, position: {x:1.1, y:0.25, z:1.2}, rotation: {x:0, y:0, z:Math.PI/2}, scale: {x:0.6, y:0.2, z:0.6}, color: "#212121", roughness: 0.8, metalness: 0 },
       { id: "wheel-bl", name: "Wheel BL", type: ShapeType.CYLINDER, position: {x:-1.1, y:0.25, z:-1.2}, rotation: {x:0, y:0, z:Math.PI/2}, scale: {x:0.6, y:0.2, z:0.6}, color: "#212121", roughness: 0.8, metalness: 0 },
       { id: "wheel-br", name: "Wheel BR", type: ShapeType.CYLINDER, position: {x:1.1, y:0.25, z:-1.2}, rotation: {x:0, y:0, z:Math.PI/2}, scale: {x:0.6, y:0.2, z:0.6}, color: "#212121", roughness: 0.8, metalness: 0 }
    ]
  },
  {
      theme: "Robot Pal",
      backgroundColor: "#263238",
      description: "A friendly humanoid robot.",
      objects: [
        { id: "robo-head", name: "Head", type: ShapeType.SPHERE, position: {x:0, y:3, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:0.6, y:0.6, z:0.6}, color: "#CFD8DC", roughness: 0.2, metalness: 0.8 },
        { id: "robo-body", name: "Torso", type: ShapeType.BOX, position: {x:0, y:1.8, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:1, y:1.5, z:0.6}, color: "#607D8B", roughness: 0.3, metalness: 0.7 },
        { id: "robo-arm-l", name: "Arm L", type: ShapeType.CYLINDER, position: {x:-0.8, y:1.8, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:0.2, y:1.2, z:0.2}, color: "#90A4AE", roughness: 0.4, metalness: 0.6 },
        { id: "robo-arm-r", name: "Arm R", type: ShapeType.CYLINDER, position: {x:0.8, y:1.8, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:0.2, y:1.2, z:0.2}, color: "#90A4AE", roughness: 0.4, metalness: 0.6 },
        { id: "robo-leg-l", name: "Leg L", type: ShapeType.CYLINDER, position: {x:-0.3, y:0.5, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:0.25, y:1.2, z:0.25}, color: "#455A64", roughness: 0.4, metalness: 0.6 },
        { id: "robo-leg-r", name: "Leg R", type: ShapeType.CYLINDER, position: {x:0.3, y:0.5, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:0.25, y:1.2, z:0.25}, color: "#455A64", roughness: 0.4, metalness: 0.6 }
      ]
  },
  {
      theme: "Dog",
      backgroundColor: "#FFF3E0",
      description: "A cute low-poly style dog.",
      objects: [
          { id: "dog-body", name: "Body", type: ShapeType.BOX, position: {x:0, y:0.6, z:0}, rotation: {x:0, y:0, z:0}, scale: {x:0.6, y:0.6, z:1.2}, color: "#D84315", roughness: 0.6, metalness: 0 },
          { id: "dog-head", name: "Head", type: ShapeType.BOX, position: {x:0, y:1.1, z:0.7}, rotation: {x:0, y:0, z:0}, scale: {x:0.5, y:0.5, z:0.5}, color: "#D84315", roughness: 0.6, metalness: 0 },
          { id: "dog-leg-fl", name: "Leg FL", type: ShapeType.BOX, position: {x:-0.2, y:0.15, z:0.5}, rotation: {x:0, y:0, z:0}, scale: {x:0.15, y:0.3, z:0.15}, color: "#BF360C", roughness: 0.6, metalness: 0 },
          { id: "dog-leg-fr", name: "Leg FR", type: ShapeType.BOX, position: {x:0.2, y:0.15, z:0.5}, rotation: {x:0, y:0, z:0}, scale: {x:0.15, y:0.3, z:0.15}, color: "#BF360C", roughness: 0.6, metalness: 0 },
          { id: "dog-leg-bl", name: "Leg BL", type: ShapeType.BOX, position: {x:-0.2, y:0.15, z:-0.5}, rotation: {x:0, y:0, z:0}, scale: {x:0.15, y:0.3, z:0.15}, color: "#BF360C", roughness: 0.6, metalness: 0 },
          { id: "dog-leg-br", name: "Leg BR", type: ShapeType.BOX, position: {x:0.2, y:0.15, z:-0.5}, rotation: {x:0, y:0, z:0}, scale: {x:0.15, y:0.3, z:0.15}, color: "#BF360C", roughness: 0.6, metalness: 0 },
          { id: "dog-tail", name: "Tail", type: ShapeType.BOX, position: {x:0, y:0.8, z:-0.6}, rotation: {x:0.5, y:0, z:0}, scale: {x:0.1, y:0.4, z:0.1}, color: "#BF360C", roughness: 0.6, metalness: 0 }
      ]
  }
];

// Custom Icons for specialized biological parts
const AccessibilityIcon = (props: any) => (
  <svg 
    {...props} 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="5" r="1" />
    <path d="m9 20 3-6 3 6" />
    <path d="m6 8 6 2 6-2" />
    <path d="M12 10v4" />
  </svg>
);

const BoneIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z" />
  </svg>
);

const UmbrellaIcon = (props: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none" 
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 12a10.06 10.06 1 0 0-1-20 0Z" />
    <path d="M12 12v8" />
    <path d="m12 20 5-5" />
  </svg>
);

const ALGORITHMS = [
  { name: "Geometric Mannequin", icon: User, desc: "Anatomical figure with joints" },
  { name: "Voxel Human", icon: BoxSelect, desc: "8-bit style character grid" },
  { name: "Abstract Portrait", icon: Smile, desc: "Cubist face composition" },
  { name: "Point Cloud Person", icon: Activity, desc: "Silhouette of floating spheres" },
  
  // Musculoskeletal
  { name: "Pectoralis Major", icon: Activity, desc: "Fan-shaped chest muscle" },
  { name: "Deltoid Muscle", icon: Activity, desc: "Triangular shoulder muscle" },
  { name: "Trapezius", icon: Activity, desc: "Diamond-shaped back muscle" },
  { name: "Latissimus Dorsi", icon: Activity, desc: "Large lower back muscle" },
  { name: "Gluteus Maximus", icon: Activity, desc: "Large buttock muscle" },
  { name: "Biceps Brachii", icon: Activity, desc: "Upper arm fusiform muscle" },
  { name: "Quadriceps", icon: Activity, desc: "Front thigh muscle group" },
  { name: "Gastrocnemius", icon: Activity, desc: "Calf muscle" },
  { name: "Muscle Bundle", icon: Activity, desc: "Helical fiber strands" },
  
  // Skeleton
  { name: "Clavicle", icon: BoneIcon, desc: "S-shaped collar bone" },
  { name: "Sternum", icon: BoneIcon, desc: "Dagger-shaped breastbone" },
  { name: "Ribcage Structure", icon: CircleDot, desc: "Thoracic cage and spine" },
  { name: "Spinal Column", icon: LayoutList, desc: "Vertebrae stack with S-curve" },
  { name: "Single Vertebra", icon: BoneIcon, desc: "Detailed bone segment" },
  { name: "Scapula Bone", icon: Triangle, desc: "Shoulder blade plate" },
  { name: "Pelvic Girdle", icon: AccessibilityIcon, desc: "Ilium and Sacrum structure" },
  { name: "Mandible (Jaw)", icon: BoneIcon, desc: "Lower jaw bone" },
  { name: "Sacrum & Coccyx", icon: BoneIcon, desc: "Base of spine" },
  
  // Limbs (Skeletal)
  { name: "Anatomical Hand", icon: Hand, desc: "Palm and segmented fingers" },
  { name: "Foot Structure", icon: Footprints, desc: "Tarsals and toes" },
  { name: "Humerus Bone", icon: BoneIcon, desc: "Upper arm bone" },
  { name: "Radius & Ulna", icon: BoneIcon, desc: "Forearm bones" },
  { name: "Femur Bone", icon: BoneIcon, desc: "Thigh bone with joints" },
  { name: "Tibia & Fibula", icon: BoneIcon, desc: "Lower leg bones" },
  { name: "Patella", icon: CircleDot, desc: "Kneecap bone" },
  
  // Organs & Internal
  { name: "Geometric Heart", icon: Heart, desc: "4-chamber organic structure" },
  { name: "Brain Structure", icon: Cloud, desc: "Two hemispheres & cerebellum" },
  { name: "Lungs", icon: Wind, desc: "Respiratory lobes" },
  { name: "Bronchial Tree", icon: Network, desc: "Branching airways" },
  { name: "Trachea", icon: LayoutList, desc: "Windpipe with cartilage rings" },
  { name: "Esophagus", icon: LayoutList, desc: "Food pipe tube" },
  { name: "Stomach Organ", icon: CircleDot, desc: "J-shaped digestive sac" },
  { name: "Liver Organ", icon: Triangle, desc: "Wedge-shaped gland" },
  { name: "Pancreas", icon: Activity, desc: "Tapered glandular organ" },
  { name: "Kidneys", icon: Activity, desc: "Bean-shaped renal pair" },
  { name: "Spleen", icon: CircleDot, desc: "Ovoid lymphatic organ" },
  { name: "Gallbladder", icon: Droplet, desc: "Pear-shaped sac" },
  { name: "Urinary Bladder", icon: CircleDot, desc: "Muscular sac" },
  { name: "Intestines", icon: Infinity, desc: "Winding digestive tract" },
  { name: "Thyroid Gland", icon: Activity, desc: "Butterfly-shaped gland" },
  { name: "Diaphragm", icon: UmbrellaIcon, desc: "Dome-shaped breathing muscle" },
  { name: "Aorta", icon: Zap, desc: "Main artery arch" },

  // Micro & Sensory
  { name: "Geometric Skull", icon: Skull, desc: "Cranium and mandible" },
  { name: "Eyeball", icon: Eye, desc: "Iris, pupil and sclera" },
  { name: "Human Ear", icon: Ear, desc: "Helix and lobe structure" },
  { name: "Neuron Cell", icon: Network, desc: "Soma, axon and dendrites" },
  { name: "Red Blood Cell", icon: Droplet, desc: "Biconcave disc" },
  { name: "Molar Tooth", icon: Box, desc: "Crown and roots" },
  { name: "Dental Arch", icon: Smile, desc: "Parabolic teeth arrangement" },
  { name: "Skin Cross-Section", icon: Layers, desc: "Epidermis and dermis layers" },
  
  // Math Models
  { name: "Fibonacci Sphere", icon: Hexagon, desc: "Golden angle distribution" },
  { name: "Menger Sponge", icon: Grid3X3, desc: "Recursive fractal cube" },
  { name: "Voronoi City", icon: Box, desc: "Cellular random cityscape" },
  { name: "Sine Wave Surface", icon: Sparkles, desc: "Mathematical wave patterns" },
  { name: "DNA Helix", icon: Dna, desc: "Double helix structure" },
  { name: "L-System Tree", icon: Network, desc: "Fractal branching" },
  { name: "Sierpinski Pyramid", icon: Triangle, desc: "Recursive tetrahedron" },
  { name: "Torus Knot", icon: Activity, desc: "Intertwined loop geometry" },
  { name: "Cellular Automata", icon: Grid, desc: "3D Game of Life" },
  { name: "Crystal Growth", icon: Snowflake, desc: "Geometric cluster" },
  { name: "Lorenz Attractor", icon: Wind, desc: "Chaotic trajectory" },
  { name: "Mobius Strip", icon: Infinity, desc: "Twisted loop" },
  { name: "Hypercube (Tesseract)", icon: BoxSelect, desc: "4D Cube projection" },
  { name: "Galactic Spiral", icon: Orbit, desc: "Logarithmic spiral arms" },
  { name: "Superformula", icon: Aperture, desc: "Organic radial symmetry" }
];

const App: React.FC = () => {
  const [sceneData, setSceneData] = useState<GeneratedScene | null>(null);
  const [externalModelUrl, setExternalModelUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Toolbar states
  const [showGrid, setShowGrid] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [activeTab, setActiveTab] = useState<'tools' | 'library' | 'algorithms'>('tools');
  const [transformMode, setTransformMode] = useState<'translate' | 'rotate' | 'scale'>('translate');
  
  // Selection State (Hoisted from SceneViewer)
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);

  // Screenshot state
  const [triggerScreenshot, setTriggerScreenshot] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Library state
  const [library, setLibrary] = useState<GeneratedScene[]>(() => {
    try {
      const saved = localStorage.getItem('scene_library');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load library", e);
      return [];
    }
  });

  // Persist library
  useEffect(() => {
    localStorage.setItem('scene_library', JSON.stringify(library));
  }, [library]);

  const handleGenerate = async (prompt: string) => {
    setIsLoading(true);
    setError(null);
    setAutoRotate(false); 
    setSelectedObjectId(null);
    
    try {
      const data = await generateSceneFromPrompt(prompt);
      setSceneData(data);
    } catch (err) {
      setError("Failed to generate scene. Please try again with a simpler description.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAlgorithmicGenerate = async (algoName: string) => {
    setIsLoading(true);
    setError(null);
    setAutoRotate(true);
    setSelectedObjectId(null);

    try {
      const data = await generateAlgorithmicScene(algoName);
      setSceneData(data);
    } catch (err) {
      setError("Failed to execute algorithm.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEvolve = async () => {
    if (!sceneData) return;
    setIsLoading(true);
    setError(null);
    setAutoRotate(true); 

    try {
      const evolvedData = await evolveScene(sceneData);
      setSceneData(evolvedData);
    } catch (err) {
      setError("Failed to evolve scene. AI might be tired.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFuse = async (e: React.MouseEvent, styleScene: GeneratedScene) => {
    e.stopPropagation(); 
    if (!sceneData) return;
    
    setIsLoading(true);
    setError(null);
    setAutoRotate(true);

    try {
        const fusedData = await fuseScenes(sceneData, styleScene);
        setSceneData(fusedData);
    } catch (err) {
        setError("Fusion failed. Try again.");
    } finally {
        setIsLoading(false);
    }
  };

  // Callback to update object data without dependencies to prevent re-renders of the callback itself
  // Using functional update ensures we don't need sceneData as a dependency
  const handleObjectUpdate = useCallback((id: string, updates: Partial<SceneObject>) => {
    setSceneData(prev => {
        if (!prev) return null;
        return {
            ...prev,
            objects: prev.objects.map(obj => obj.id === id ? { ...obj, ...updates } : obj)
        };
    });
  }, []);

  const handleObjectDelete = (id: string) => {
    if (!sceneData) return;
    if (window.confirm("Delete selected object?")) {
      setSceneData(prev => {
        if (!prev) return null;
        return {
          ...prev,
          objects: prev.objects.filter(obj => obj.id !== id)
        };
      });
      setSelectedObjectId(null);
    }
  };

  const handleScreenshot = () => {
      setTriggerScreenshot(true);
  };

  const handleScreenshotCaptured = (dataUrl: string) => {
      setTriggerScreenshot(false);
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `snapshot-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleDownload = () => {
    if (!sceneData) return;
    const jsonString = JSON.stringify(sceneData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `scene-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear the scene?")) {
      setSceneData(null);
      setExternalModelUrl(null);
      setError(null);
      setSelectedObjectId(null);
    }
  };

  const handleSaveToLibrary = () => {
    if (!sceneData) return;
    
    const exists = library.some(item => 
      item.theme === sceneData.theme && 
      item.description === sceneData.description
    );

    if (exists) {
      alert("This scene is already in your library!");
      return;
    }

    setLibrary([sceneData, ...library]);
    setActiveTab('library');
  };

  const handleDeleteFromLibrary = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    if (window.confirm("Delete this scene from library?")) {
      const newLib = [...library];
      newLib.splice(index, 1);
      setLibrary(newLib);
    }
  };

  const handleLoadFromLibrary = (scene: GeneratedScene) => {
    setSceneData(scene);
    setAutoRotate(false);
    setExternalModelUrl(null); 
    setSelectedObjectId(null);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parsed = JSON.parse(content);
          setSceneData(parsed);
          setExternalModelUrl(null); 
          setError(null);
        } catch (err) {
            setError("Invalid JSON file.");
        }
      };
      reader.readAsText(file);
    } else if (fileName.endsWith('.glb') || fileName.endsWith('.gltf')) {
        const url = URL.createObjectURL(file);
        setExternalModelUrl(url);
        setError(null);
    } else {
        setError("Unsupported file format. Please use .json, .glb, or .gltf");
    }
    
    event.target.value = '';
  };

  const hasActiveScene = !!sceneData || !!externalModelUrl;
  
  // Find currently selected object data
  const selectedObjectData = sceneData?.objects.find(obj => obj.id === selectedObjectId) || null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-950 text-white font-sans selection:bg-blue-500/30">
      
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept=".json,.glb,.gltf" 
      />

      {/* Sidebar */}
      <aside className="w-80 flex-shrink-0 flex flex-col border-r border-gray-800 bg-gray-900 z-20 shadow-2xl">
        {/* App Header */}
        <div className="p-5 border-b border-gray-800 bg-gray-900">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-md flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Layout className="text-white" size={18} />
                </div>
                <div>
                  <h1 className="text-lg font-bold tracking-tight text-white leading-none">AI Architect</h1>
                  <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider font-semibold">Studio Edition</p>
                </div>
            </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-800 bg-gray-900/50">
            <button 
              onClick={() => setActiveTab('tools')} 
              className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${activeTab === 'tools' ? 'text-blue-400 border-b-2 border-blue-400 bg-gray-800/50' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30'}`}
              title="Tools"
            >
                <Sliders size={14} />
            </button>
            <button 
              onClick={() => setActiveTab('library')} 
              className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${activeTab === 'library' ? 'text-blue-400 border-b-2 border-blue-400 bg-gray-800/50' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30'}`}
              title="Library"
            >
                <BookOpen size={14} />
            </button>
            <button 
              onClick={() => setActiveTab('algorithms')} 
              className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${activeTab === 'algorithms' ? 'text-blue-400 border-b-2 border-blue-400 bg-gray-800/50' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30'}`}
              title="Algorithms"
            >
                <Calculator size={14} />
            </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
            
            {/* TOOLS TAB */}
            {activeTab === 'tools' && (
                <>
                    {/* View Settings */}
                    <div className="space-y-3">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                            <Settings size={12} /> Viewport
                        </h3>
                        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-800 space-y-3">
                             <div className="flex items-center justify-between">
                                 <span className="text-sm text-gray-300 flex items-center gap-2"><Grid3X3 size={14} className="text-gray-500"/> Grid</span>
                                 <button onClick={() => setShowGrid(!showGrid)} className={`w-10 h-5 rounded-full relative transition-colors ${showGrid ? 'bg-blue-600' : 'bg-gray-700'}`}>
                                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${showGrid ? 'translate-x-5' : ''}`}></div>
                                 </button>
                             </div>
                             <div className="h-px bg-gray-700/50"></div>
                             <div className="flex items-center justify-between">
                                 <span className="text-sm text-gray-300 flex items-center gap-2"><RotateCw size={14} className="text-gray-500"/> Auto Rotate</span>
                                 <button onClick={() => setAutoRotate(!autoRotate)} className={`w-10 h-5 rounded-full relative transition-colors ${autoRotate ? 'bg-blue-600' : 'bg-gray-700'}`}>
                                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${autoRotate ? 'translate-x-5' : ''}`}></div>
                                 </button>
                             </div>
                        </div>
                    </div>

                    {/* Transform Controls */}
                    {hasActiveScene && (
                        <div className="space-y-3">
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <MousePointer2 size={12} /> Manipulation
                            </h3>
                            <div className="grid grid-cols-3 gap-2 bg-gray-800/50 p-2 rounded-lg border border-gray-800">
                                <button 
                                    onClick={() => setTransformMode('translate')}
                                    className={`flex flex-col items-center justify-center p-2 rounded transition-all ${transformMode === 'translate' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-700 text-gray-400'}`}
                                    title="Move (Translate)"
                                >
                                    <Move size={16} />
                                    <span className="text-[10px] mt-1 font-medium">Move</span>
                                </button>
                                <button 
                                    onClick={() => setTransformMode('rotate')}
                                    className={`flex flex-col items-center justify-center p-2 rounded transition-all ${transformMode === 'rotate' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-700 text-gray-400'}`}
                                    title="Rotate"
                                >
                                    <RotateCw size={16} />
                                    <span className="text-[10px] mt-1 font-medium">Rotate</span>
                                </button>
                                <button 
                                    onClick={() => setTransformMode('scale')}
                                    className={`flex flex-col items-center justify-center p-2 rounded transition-all ${transformMode === 'scale' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-700 text-gray-400'}`}
                                    title="Scale"
                                >
                                    <Scaling size={16} />
                                    <span className="text-[10px] mt-1 font-medium">Scale</span>
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-500 px-1">Click an object in the scene to inspect.</p>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="space-y-3">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                             <Layers size={12} /> Actions
                        </h3>
                        
                        <div className="grid grid-cols-2 gap-2">
                             <button 
                                onClick={handleUploadClick}
                                className="flex flex-col items-center justify-center p-3 rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700 hover:border-gray-600 transition-all text-gray-300 gap-2"
                             >
                                 <Upload size={18} />
                                 <span className="text-xs font-medium">Import</span>
                             </button>
                             <button 
                                onClick={handleScreenshot}
                                disabled={!hasActiveScene}
                                className="flex flex-col items-center justify-center p-3 rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700 hover:border-gray-600 transition-all text-gray-300 gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                             >
                                 <Camera size={18} />
                                 <span className="text-xs font-medium">Snap</span>
                             </button>
                        </div>
                        
                        {sceneData && (
                            <button
                                onClick={handleEvolve}
                                disabled={isLoading}
                                className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 border border-purple-500 text-white hover:from-purple-500 hover:to-pink-500 transition-all shadow-lg shadow-purple-900/20 flex items-center justify-center gap-2 font-semibold text-sm group"
                            >
                                <Dna size={18} className={`group-hover:animate-spin-slow ${isLoading ? 'animate-pulse' : ''}`} />
                                Evolve Scene
                            </button>
                        )}
                    </div>

                     {/* Project Management */}
                     {hasActiveScene && (
                        <div className="space-y-3 pt-2">
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Project</h3>
                            <div className="space-y-2">
                                {sceneData && (
                                    <>
                                        <button onClick={handleSaveToLibrary} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-800 text-gray-300 transition-colors text-sm">
                                            <Save size={16} /> Save to Library
                                        </button>
                                        <button onClick={handleDownload} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-800 text-gray-300 transition-colors text-sm">
                                            <Download size={16} /> Download JSON
                                        </button>
                                    </>
                                )}
                                <button onClick={handleClear} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-900/30 text-red-400 hover:text-red-300 transition-colors text-sm">
                                    <Trash2 size={16} /> Clear Scene
                                </button>
                            </div>
                        </div>
                     )}
                </>
            )}

            {/* LIBRARY TAB */}
            {activeTab === 'library' && (
                <>
                    {/* Templates */}
                    <div className="space-y-2">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                            <Sparkles size={12} className="text-purple-400"/> Templates
                        </h3>
                        {TEMPLATES.map((scene, idx) => (
                            <div 
                                key={`tpl-${idx}`} 
                                className={`p-3 rounded-lg border cursor-pointer transition-all group relative ${
                                    sceneData === scene ? 'bg-purple-900/20 border-purple-500/50' : 'bg-gray-800/30 border-gray-700 hover:bg-gray-800 hover:border-gray-600'
                                }`}
                                onClick={() => handleLoadFromLibrary(scene)}
                            >
                                <h4 className="text-sm font-semibold text-gray-200 mb-1">{scene.theme}</h4>
                                <p className="text-[10px] text-gray-500 line-clamp-2">{scene.description}</p>
                                
                                {sceneData && (
                                    <button 
                                        onClick={(e) => handleFuse(e, scene)}
                                        className="absolute top-2 right-2 p-1.5 rounded bg-gray-700 hover:bg-purple-600 text-gray-300 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                                        title="Fuse Style"
                                    >
                                        <GitMerge size={14} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Saved */}
                    <div className="space-y-2 pt-4">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                            <Box size={12} className="text-blue-400"/> Your Scenes
                        </h3>
                        {library.length === 0 ? (
                            <div className="text-center py-6 border border-dashed border-gray-800 rounded-lg">
                                <p className="text-xs text-gray-500">No saved scenes.</p>
                            </div>
                        ) : (
                            library.map((scene, idx) => (
                                <div 
                                    key={`lib-${idx}`} 
                                    className={`p-3 rounded-lg border cursor-pointer transition-all group relative ${
                                        sceneData === scene ? 'bg-blue-900/20 border-blue-500/50' : 'bg-gray-800/50 border-gray-700 hover:bg-gray-800 hover:border-gray-600'
                                    }`}
                                    onClick={() => handleLoadFromLibrary(scene)}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-200 mb-1">{scene.theme}</h4>
                                            <p className="text-[10px] text-gray-500 line-clamp-2">{scene.description}</p>
                                        </div>
                                        <button 
                                            onClick={(e) => handleDeleteFromLibrary(e, idx)}
                                            className="text-gray-600 hover:text-red-400 p-1"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                    
                                    {sceneData && (
                                        <button 
                                            onClick={(e) => handleFuse(e, scene)}
                                            className="absolute bottom-2 right-2 p-1.5 rounded bg-gray-700 hover:bg-purple-600 text-gray-300 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                                            title="Fuse Style"
                                        >
                                            <GitMerge size={14} />
                                        </button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </>
            )}

            {/* ALGORITHMS TAB */}
            {activeTab === 'algorithms' && (
                <div className="space-y-3">
                     <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                        <Calculator size={12} className="text-green-400"/> Generators
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                        {ALGORITHMS.map((algo, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleAlgorithmicGenerate(algo.name)}
                                className="flex items-center gap-3 p-2 rounded-lg bg-gray-800/50 hover:bg-gray-800 border border-gray-700 hover:border-gray-600 transition-all text-left group"
                            >
                                <div className="w-8 h-8 rounded bg-gray-700 flex items-center justify-center text-gray-400 group-hover:text-white group-hover:bg-blue-600 transition-colors">
                                    <algo.icon size={16} />
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-200">{algo.name}</h4>
                                    <p className="text-[10px] text-gray-500">{algo.desc}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative bg-gray-950 flex flex-col h-full overflow-hidden">
        
        {/* Error Toast */}
        {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-red-900/90 border border-red-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-xl animate-bounce-in">
                <AlertCircle size={18} />
                <span className="text-sm font-medium">{error}</span>
                <button onClick={() => setError(null)} className="ml-2 hover:bg-red-800 rounded p-1"><Trash2 size={12}/></button>
            </div>
        )}

        {/* 3D Scene Viewer */}
        <div className="flex-1 relative w-full h-full">
            <SceneViewer 
                data={sceneData}
                isLoading={isLoading}
                showGrid={showGrid}
                autoRotate={autoRotate}
                externalModelUrl={externalModelUrl}
                captureScreenshot={triggerScreenshot}
                onScreenshotCaptured={handleScreenshotCaptured}
                transformMode={transformMode}
                selectedId={selectedObjectId}
                onSelect={setSelectedObjectId}
                onObjectUpdate={handleObjectUpdate}
            />

            {/* Prompt Input Overlay */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-10 pointer-events-none">
                <div className="pointer-events-auto">
                    <PromptInput onGenerate={handleGenerate} isLoading={isLoading} />
                </div>
            </div>
        </div>
        
        {/* Properties Panel (Right Side) */}
        {selectedObjectData && (
             <div className="absolute top-0 right-0 h-full z-20 shadow-xl border-l border-gray-800 animate-slide-in-right">
                <PropertiesPanel 
                    selectedObject={selectedObjectData}
                    onUpdate={handleObjectUpdate}
                    onDelete={handleObjectDelete}
                    onClose={() => setSelectedObjectId(null)}
                />
             </div>
        )}
      </main>
    </div>
  );
};

export default App;
