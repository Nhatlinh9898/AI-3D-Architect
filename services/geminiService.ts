
import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedScene, ShapeType } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a 3D Scene Architect. Your goal is to translate natural language descriptions into a JSON structure that renders a 3D scene using primitive shapes.

User requests will describe a scene (e.g., "A snowman standing in a forest" or "A futuristic cyberpunk city").
You must creatively assemble this scene using basic geometric shapes: BOX, SPHERE, CYLINDER, CONE, TORUS, PLANE, ICOSAHEDRON.

Rules:
1. Coordinates (x, y, z): Y is up. Ground is usually at Y=0 or Y=-1.
2. Colors: Use Hex codes.
3. Scale: Default is 1,1,1.
4. Be detailed. A "tree" is not one object; it is a cylinder (trunk) and a cone (leaves). A "car" is boxes and cylinders (wheels).
5. Approximate complex objects with compositions of primitives.
6. Keep object counts reasonable (under 50 objects for performance) but sufficient for detail.
7. Return valid JSON only.
`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    theme: { type: Type.STRING, description: "A short title for the scene theme" },
    backgroundColor: { type: Type.STRING, description: "Background color hex code" },
    description: { type: Type.STRING, description: "Short explanation of how you built the scene" },
    objects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Unique ID" },
          name: { type: Type.STRING, description: "Human readable name (e.g., LeftWheel)" },
          type: { 
            type: Type.STRING, 
            enum: [
              ShapeType.BOX, 
              ShapeType.SPHERE, 
              ShapeType.CYLINDER, 
              ShapeType.CONE, 
              ShapeType.TORUS, 
              ShapeType.PLANE, 
              ShapeType.ICOSAHEDRON
            ] 
          },
          position: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER },
              y: { type: Type.NUMBER },
              z: { type: Type.NUMBER },
            },
            required: ["x", "y", "z"]
          },
          rotation: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER },
              y: { type: Type.NUMBER },
              z: { type: Type.NUMBER },
            },
            required: ["x", "y", "z"]
          },
          scale: {
            type: Type.OBJECT,
            properties: {
              x: { type: Type.NUMBER },
              y: { type: Type.NUMBER },
              z: { type: Type.NUMBER },
            },
            required: ["x", "y", "z"]
          },
          color: { type: Type.STRING, description: "Hex color" },
          roughness: { type: Type.NUMBER, description: "0 to 1" },
          metalness: { type: Type.NUMBER, description: "0 to 1" },
        },
        required: ["id", "type", "position", "rotation", "scale", "color"]
      }
    }
  },
  required: ["theme", "objects", "backgroundColor"]
};

// Use gemini-3-pro-preview for complex spatial reasoning tasks with a thinking budget
export const generateSceneFromPrompt = async (prompt: string): Promise<GeneratedScene> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");
    
    return JSON.parse(text) as GeneratedScene;
  } catch (error) {
    console.error("Gemini 3D Generation Error:", error);
    throw error;
  }
};

// Use gemini-3-pro-preview for advanced scene evolution
export const evolveScene = async (currentScene: GeneratedScene): Promise<GeneratedScene> => {
  try {
    const evolutionPrompt = `
      You are the Co-Evolutionary Engine.
      
      CURRENT SCENE JSON:
      ${JSON.stringify(currentScene)}

      TASK:
      Evolve this scene using "Creative Resonance". Do not simply return the same scene.
      1. Apply a random "Mutation Strategy" (e.g., Neon Fusion, Cybernetic Overgrowth, Crystalline Fracture, or Minimalist Reduction).
      2. Keep the core structure of the main objects but modify their geometry, materials (roughness/metalness), and colors.
      3. Add 3-5 new "mutated" details/objects that fit the new theme.
      4. Update the "theme" and "description" to reflect this evolution (e.g., "House" -> "Neon Cyber-House").
      
      Return the full valid JSON of the evolved scene.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: evolutionPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION, 
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");
    
    return JSON.parse(text) as GeneratedScene;
  } catch (error) {
    console.error("Gemini Evolution Error:", error);
    throw error;
  }
};

// Use gemini-3-pro-preview for stylistic fusion of two distinct scenes
export const fuseScenes = async (baseScene: GeneratedScene, styleScene: GeneratedScene): Promise<GeneratedScene> => {
  try {
    const fusionPrompt = `
      You are the Symbiotic Innovation Engine.
      
      BASE SCENE (Structure Source):
      Theme: ${baseScene.theme}
      Description: ${baseScene.description}
      Objects JSON: ${JSON.stringify(baseScene.objects)}

      STYLE SCENE (Aesthetic Source):
      Theme: ${styleScene.theme}
      Description: ${styleScene.description}
      Colors/Materials JSON Sample: ${JSON.stringify(styleScene.objects.slice(0, 3))}

      TASK:
      Perform a "Symbiotic Fusion" of these two scenes.
      1. PRIMARY GOAL: Keep the objects and layout of the BASE SCENE, but re-skin them completely to match the STYLE SCENE.
      2. Apply the color palette, materials (metalness/roughness), and aesthetic vibe of the STYLE SCENE to the BASE SCENE objects.
      3. You may slightly alter shapes to fit the style (e.g., if Style is "Low Poly", make spheres into icosahedrons; if Style is "Cyberpunk", add neon rings).
      4. The resulting "theme" should be a creative combination (e.g., "Cozy House" + "Cyberpunk City" -> "Neon Safehouse").
      
      Return the full valid JSON of the fused scene.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: fusionPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");
    
    return JSON.parse(text) as GeneratedScene;
  } catch (error) {
    console.error("Gemini Fusion Error:", error);
    throw error;
  }
};

// Use gemini-3-pro-preview for generating complex mathematical and anatomical geometries
export const generateAlgorithmicScene = async (algorithmName: string): Promise<GeneratedScene> => {
  try {
    const algoPrompt = `
      You are a Generative Geometry Engine.
      
      ALGORITHM: ${algorithmName}

      TASK:
      Generate a 3D scene based STRICTLY on the mathematical principles of the requested algorithm.
      Use primitive shapes to approximate complex mathematical forms.
      
      Examples:
      - "Fibonacci Sphere": Arrange objects (spheres/cones) on the surface of a invisible sphere using the Golden Angle (137.5 deg).
      - "Menger Sponge": Create a fractal cube structure using smaller cubes with gaps.
      - "Voronoi City": Create a cityscape where building heights and placements follow a cellular/random logic.
      - "Sine Wave Surface": Arrange objects in a grid where height (Y) is determined by Math.sin(x) + Math.cos(z).
      - "DNA Helix": Arrange spheres in a double helix structure (two intertwining spirals).
      - "L-System Tree": Create a fractal tree using cylinders for branches, getting smaller as they go up/out.
      - "Sierpinski Pyramid": Create a recursive pyramid structure using small tetrahedrons (or cones/pyramids).
      - "Torus Knot": Arrange spheres in a continuous chain that winds around itself (trefoil knot shape).
      - "Cellular Automata": Create a 3D grid of cubes representing a specific state of "Game of Life" (sparse, clustered).
      - "Crystal Growth": Create a central cluster of angular shapes (icosahedrons) growing outwards randomly.
      - "Lorenz Attractor": Use a stream of small spheres to trace the chaotic "butterfly" trajectory coordinates.
      - "Mobius Strip": Construct a twisted loop using a series of flat planes or boxes rotated 180 degrees along the path.
      - "Hypercube (Tesseract)": Create a 3D projection of a 4D cube (a small cube inside a large cube, with corners connected by cylinders).
      - "Galactic Spiral": Arrange thousands of small spheres/points in logarithmic spiral arms rotating around a dense center.
      - "Superformula": Create an abstract, organic, radially symmetric flower/star shape using spheres based on the superformula equation.
      
      Humanoid/Biological Algorithms:
      - "Geometric Mannequin": Construct a standard proportionate human figure. Use Spheres for joints (knees, elbows, shoulders) and Cylinders/Boxes for limbs (thighs, shins, arms). Ensure correct anatomical position (T-pose or standing).
      - "Voxel Human": Construct a humanoid character using a 3D grid of small Boxes (cubes). Think like Minecraft or 8-bit art. Head is a block of cubes, torso is a larger block, etc.
      - "Abstract Portrait": Arrange geometric primitives (Spheres, Cones, Cylinders) to form an abstract artistic representation of a human face or bust (Cubist style).
      - "Point Cloud Person": Generate a human silhouette using hundreds of small floating spheres suspended in the volume of a human body.
      
      Anatomical Body Parts (Bio-Geometry):
      - "Anatomical Hand": Construct a detailed hand. Use a flattened Box for the palm/metacarpals. Use chains of 3 small Cylinders for each finger (phalanges) and 2 for the thumb. Ensure fingers radiate correctly.
      - "Ribcage Structure": Construct a thoracic cage. Use a vertical Cylinder for the spine. Create 10-12 pairs of curved objects (approximated by Torus segments or rotated Cylinders) wrapping around to form ribs.
      - "Geometric Skull": Construct a skull. Use a large Sphere for the cranium. Use a Box or Cylinder for the mandible (jaw). Use Torus shapes for eye sockets.
      - "Spinal Column": Create a stack of 24 distinct Vertebrae (short Cylinders) separated by Discs (flatter Cylinders). The stack should follow a natural 'S' curve (Cervical, Thoracic, Lumbar curves).
      - "Pelvic Girdle": Construct a pelvis using 2 large flattened Spheres/Boxes for the Ilium/Hips and a central triangular shape (Cone/Pyramid) for the Sacrum.
      - "Muscle Bundle": Create a "muscle belly" using multiple thin Cylinders twisted helically around each other, tapering at both ends (fusiform shape).
      - "Femur Bone": Construct a femur. Long central Cylinder (Diaphysis). Two large Spheres at the proximal end (Head, Greater Trochanter). Two wide Spheres/Cylinders at the distal end (Condyles). White/Bone color.
      - "Foot Structure": Construct a foot skeleton. Box for Calcaneus (heel). Box for Talus. 5 Cylinders radiating forward (Metatarsals). Small boxes/cylinders for Phalanges (toes).
      - "Geometric Heart": Construct a heart. 2 smaller Spheres top (Atria), 2 larger conical shapes bottom (Ventricles). Red/Purple colors.
      - "Lungs": Construct lungs. Two large asymmetrical Cone/Ellipsoid shapes flanking a central space. Pinkish color.
      - "Brain Structure": Construct a brain. Two large ovoid shapes (Hemispheres) made of many small packed spheres to simulate surface texture. Cerebellum below at back. Pink/Grey color.
      - "Eyeball": Construct an eye. Large White Sphere. Colored flattened Cylinder/Torus for Iris. Black small Cylinder for Pupil.
      - "Dental Arch": Construct teeth. Parabolic arrangement of 16 small white Cubes/Cylinders (upper or lower jaw).
      - "Human Ear": Construct an ear. Use multiple Torus segments and curved Cylinders to form the Helix, Antihelix, and Lobe. Beige/Skin color.
      - "Stomach Organ": Construct a stomach. Use a large, bent, capsule-like shape (merged spheres/cylinders) forming a 'J' curve. Pink/Red color.
      - "Liver Organ": Construct a liver. Large triangular/wedge-shaped mass (modified Cone or Box) with a right and left lobe. Dark reddish-brown.
      - "Kidneys": Construct kidneys. Two bean-shaped objects (use bent Ellipsoids/Spheres) placed symmetrically. Dark red.
      - "Intestines": Construct intestines. A chaotic but contained pile of winding tube-like shapes (Torus segments/Cylinders). Central small intestines surrounded by a larger frame of large intestines.
      - "Neuron Cell": Construct a neuron. A central jagged Sphere (Soma). One very long thin Cylinder (Axon). Many small branching Cones/Cylinders radiating from the center (Dendrites).
      - "Red Blood Cell": Construct a red blood cell. A flattened Sphere or Cylinder with a depression in the center (Biconcave disk). Bright red.
      - "Scapula Bone": Construct a shoulder blade. A flat, triangular Plate/Box. Includes a ridge (Spine of scapula). White/Bone color.
      - "Thyroid Gland": Construct a thyroid. Two lobes (Ellipsoids/Cones) connected by a narrow isthmus in the center. Butterfly shape. Pink/Reddish.
      - "Pancreas": Construct a pancreas. Elongated, tapered organ. 'Head' is thicker, 'Tail' is thinner. Yellowish-tan color.
      - "Spleen": Construct a spleen. Fist-sized, ovoid/bean-shaped organ. Purple/Red.
      - "Gallbladder": Construct a gallbladder. Small pear-shaped object. Greenish color.
      - "Urinary Bladder": Construct a bladder. Tetrahedral or Ovoid shape (muscular sac). Pink/Beige.
      - "Humerus Bone": Construct a humerus (upper arm). Long Cylinder shaft. Rounded Head at top. Wide trochlea at bottom.
      - "Radius & Ulna": Construct forearm bones. Two parallel long cylinders. Radius is thicker at wrist, Ulna thicker at elbow.
      - "Tibia & Fibula": Construct lower leg bones. Tibia is a thick shin bone. Fibula is a thin parallel strut.
      - "Single Vertebra": Construct a detailed vertebra. Cylindrical body (Centrum). Arch of bone behind. Spinous process sticking out back. Transverse processes sticking out sides.
      - "Molar Tooth": Construct a molar. Boxy crown with 4 cusps (small cones on top). 2 or 3 conical roots at bottom. White/Ivory.
      - "Pectoralis Major": Construct a pectoral muscle. Large fan-shaped arrangement of flattened Cylinders/Cones radiating from the shoulder to the center of the chest. Red/Pink muscle color.
      - "Biceps Brachii": Construct a biceps muscle. Fusiform shape (spindle-like). Thick central belly (Ellipsoid/Cylinder) tapering to tendons at both ends.
      - "Clavicle": Construct a clavicle (collarbone). A thin, S-shaped Cylinder lying horizontally. White color.
      - "Sternum": Construct a sternum (breastbone). Dagger-shaped structure. Wide top (Manubrium), long body, pointed tip (Xiphoid). Flat boxes/planes.
      - "Trachea": Construct a windpipe. A vertical tube (Cylinder) with evenly spaced horizontal rings (Torus) representing cartilage.
      - "Diaphragm": Construct a diaphragm. A large, dome-shaped sheet (curved Plane or cut Sphere) separating thorax and abdomen.
      - "Aorta": Construct the aorta. Large, candy-cane shaped tube (Cylinder/Torus segments) arching over the heart position. Bright red.
      - "Skin Cross-Section": Construct a skin section. 3 distinct layers. Top thin layer (Epidermis - beige), middle thick layer (Dermis - pink), bottom layer (Subcutaneous - yellow/fatty). Add small cylinders for hair follicles.
      - "Mandible (Jaw)": Construct a lower jaw. U-shaped arch. Vertical rami at back ends. Use multiple boxes/cylinders fused together.
      - "Sacrum & Coccyx": Construct the base of spine. Sacrum is a large inverted triangular wedge (Pyramid/Cone). Coccyx is a tiny tip at the bottom.
      - "Patella": Construct a kneecap. Small, flattened triangular bone (Cone or flattened Sphere).
      - "Deltoid Muscle": Construct shoulder muscle. Large triangular cap covering the shoulder joint. Three heads (anterior, middle, posterior). Red/Pink.
      - "Trapezius": Construct trapezius muscle. Large diamond/kite shaped muscle on the upper back/neck. Flat sheet of cylinders.
      - "Latissimus Dorsi": Construct latissimus muscle. Large flat muscle on the lower back, tapering up to the armpit.
      - "Gluteus Maximus": Construct glutes. Two large hemispherical/ellipsoid masses forming the buttocks.
      - "Quadriceps": Construct thigh muscles. Group of 4 fused Cylinders forming the front of the thigh.
      - "Gastrocnemius": Construct calf muscles. Two distinct bellies (medial and lateral) on the back of the lower leg, tapering into the Achilles tendon.
      - "Bronchial Tree": Construct lung airways. A branching fractal system. Start with Trachea (large cylinder), split into two Bronchi, then smaller Bronchioles.
      - "Esophagus": Construct esophagus. A long muscular tube (Cylinder) running posterior to the trachea. Pinkish.

      Use repetition, symmetry, and mathematical precision. 
      The theme should be abstract and geometric.
      
      Return the full valid JSON of the generated scene.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: algoPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");
    
    return JSON.parse(text) as GeneratedScene;
  } catch (error) {
    console.error("Gemini Algorithmic Error:", error);
    throw error;
  }
};
