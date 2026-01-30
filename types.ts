export enum ShapeType {
  BOX = 'box',
  SPHERE = 'sphere',
  CYLINDER = 'cylinder',
  CONE = 'cone',
  TORUS = 'torus',
  PLANE = 'plane',
  ICOSAHEDRON = 'icosahedron'
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface SceneObject {
  id: string;
  name: string;
  type: ShapeType;
  position: Vector3;
  rotation: Vector3;
  scale: Vector3;
  color: string;
  roughness: number;
  metalness: number;
  description?: string;
}

export interface GeneratedScene {
  theme: string;
  backgroundColor: string;
  objects: SceneObject[];
  description: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isError?: boolean;
}