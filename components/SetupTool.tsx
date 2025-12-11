import React, { useState, useRef, useEffect } from 'react';
import { TransformControls, Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Euler, Vector3, MathUtils } from 'three';

export type ShapeType = 'box' | 'cylinder';

export interface Marker {
  id: string;
  label: string;
  type: ShapeType;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

// Updated defaults based on User Configuration
const DEFAULT_MARKERS: Marker[] = [
  {
    "id": "body",
    "label": "Main Car Bounds",
    "type": "box",
    "position": [-1.088, 0.75, 0],
    "rotation": [0, 0, 0],
    "scale": [2.2, 1.2, 4.8]
  },
  {
    "id": "wheel_fl",
    "label": "Front Left Wheel",
    "type": "cylinder",
    "position": [-0.2175, 0.35, 1.43],
    "rotation": [0, 0, 1.5707963267948966],
    "scale": [0.7, 0.4, 0.7]
  },
  {
    "id": "wheel_fr",
    "label": "Front Right Wheel",
    "type": "cylinder",
    "position": [-1.96, 0.37, 1.47],
    "rotation": [0, 0, 1.5707963267948966],
    "scale": [0.7, 0.4, 0.7]
  },
  {
    "id": "wheel_rl",
    "label": "Rear Left Wheel",
    "type": "cylinder",
    "position": [-1.95, 0.38, -1.52],
    "rotation": [0, 0, 1.5707963267948966],
    "scale": [0.75, 0.45, 0.75]
  },
  {
    "id": "wheel_rr",
    "label": "Rear Right Wheel",
    "type": "cylinder",
    "position": [-0.238, 0.38, -1.518],
    "rotation": [0, 0, 1.5707963267948966],
    "scale": [0.75, 0.45, 0.75]
  },
  {
    "id": "feature_wing",
    "label": "Rear Wing",
    "type": "box",
    "position": [-1.116, 1.13, -2.10],
    "rotation": [0, 0, 0],
    "scale": [2, 0.2, 0.8]
  }
];

export const SetupTool = () => {
  const [markers, setMarkers] = useState<Marker[]>(DEFAULT_MARKERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [transformMode, setTransformMode] = useState<'translate' | 'rotate' | 'scale'>('translate');
  const [newLabel, setNewLabel] = useState('');
  
  // Keyboard state
  const keys = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        keys.current[e.key.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
        keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Movement loop
  useFrame((state, delta) => {
      if (!selectedId) return;

      const speed = 2.5 * delta; // Meters per second approx
      const rotationSpeed = 2.0 * delta; // Radians per second

      let dx = 0;
      let dy = 0;
      let dz = 0;
      
      // Movement
      if (transformMode === 'translate') {
          if (keys.current['w']) dz -= speed; // Forward
          if (keys.current['s']) dz += speed; // Backward
          if (keys.current['a']) dx -= speed; // Left
          if (keys.current['d']) dx += speed; // Right
          if (keys.current['e']) dy += speed; // Up
          if (keys.current['q']) dy -= speed; // Down
      }

      if (dx !== 0 || dy !== 0 || dz !== 0) {
          setMarkers(prev => prev.map(m => {
              if (m.id === selectedId) {
                  return {
                      ...m,
                      position: [
                          m.position[0] + dx,
                          m.position[1] + dy,
                          m.position[2] + dz
                      ]
                  };
              }
              return m;
          }));
      }
  });

  const handleTransformChange = (id: string, newObj: any) => {
    setMarkers(prev => prev.map(m => {
        if (m.id !== id) return m;
        return {
            ...m,
            position: [newObj.position.x, newObj.position.y, newObj.position.z],
            rotation: [newObj.rotation.x, newObj.rotation.y, newObj.rotation.z],
            scale: [newObj.scale.x, newObj.scale.y, newObj.scale.z]
        };
    }));
  };

  const handleAddMarker = () => {
      const id = `feature_${Math.random().toString(36).substr(2, 5)}`;
      const newMarker: Marker = {
          id,
          label: newLabel || 'New Feature',
          type: 'box',
          position: [0, 1, 0],
          rotation: [0, 0, 0],
          scale: [0.5, 0.5, 0.5]
      };
      setMarkers([...markers, newMarker]);
      setSelectedId(id);
      setNewLabel('');
  };

  const logConfig = () => {
      const json = JSON.stringify(markers, null, 2);
      console.log(json);
      alert("Configuration logged to console! (Press F12 to view and copy)");
  };

  return (
    <>
      {/* 3D Scene Helpers */}
      {markers.map((marker) => (
          <MarkerMesh 
            key={marker.id} 
            marker={marker} 
            isSelected={selectedId === marker.id}
            mode={transformMode}
            onSelect={() => setSelectedId(marker.id)}
            onChange={(newProps) => handleTransformChange(marker.id, newProps)}
          />
      ))}

      {/* HTML UI Panel */}
      <Html position={[-3, 2, 0]} style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
        <div className="pointer-events-auto bg-black/90 border border-white/20 p-4 rounded-lg w-80 text-xs font-mono text-white shadow-2xl select-none">
            <h3 className="font-bold text-green-500 mb-2 border-b border-white/20 pb-2">SETUP TOOLS</h3>
            
            <div className="bg-white/10 p-2 rounded mb-4 text-[10px] text-gray-300">
                <p><strong>CONTROLS (Select Item First):</strong></p>
                <div className="grid grid-cols-2 gap-1 mt-1">
                    <span>W / S</span> <span className="text-right">Forward / Back</span>
                    <span>A / D</span> <span className="text-right">Left / Right</span>
                    <span>E / Q</span> <span className="text-right">Up / Down</span>
                </div>
                <p className="mt-1 text-yellow-500 italic">Gizmos also active.</p>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-hide mb-4">
                {markers.map(m => (
                    <div 
                        key={m.id} 
                        onClick={() => setSelectedId(m.id)}
                        className={`cursor-pointer p-2 rounded flex justify-between items-center ${selectedId === m.id ? 'bg-green-900/50 border border-green-500' : 'bg-white/5 hover:bg-white/10'}`}
                    >
                        <span>{m.label}</span>
                        <span className="text-[10px] text-gray-500 uppercase">{m.type}</span>
                    </div>
                ))}
            </div>

            <div className="flex gap-2 mb-4">
                <input 
                    className="bg-black border border-white/30 px-2 py-1 flex-1 text-white" 
                    placeholder="New Label..." 
                    value={newLabel}
                    onChange={e => setNewLabel(e.target.value)}
                />
                <button onClick={handleAddMarker} className="bg-white/20 hover:bg-white/40 px-2 py-1 rounded">+</button>
            </div>

            <div className="grid grid-cols-3 gap-1 mb-4">
                {(['translate', 'rotate', 'scale'] as const).map(m => (
                    <button
                        key={m}
                        onClick={() => setTransformMode(m)}
                        className={`py-1 text-[10px] uppercase font-bold border ${transformMode === m ? 'bg-green-500 text-black border-green-500' : 'text-gray-400 border-gray-600'}`}
                    >
                        {m}
                    </button>
                ))}
            </div>

            <div className="space-y-1 text-[10px] text-gray-400 font-mono border-t border-white/10 pt-2 mb-2">
                {selectedId && (() => {
                    const m = markers.find(mark => mark.id === selectedId);
                    if(!m) return null;
                    return (
                        <>
                            <div className="flex justify-between"><span>POS:</span> <span>{m.position.map(n => n.toFixed(2)).join(', ')}</span></div>
                            <div className="flex justify-between"><span>ROT:</span> <span>{m.rotation.map(n => (n * 180 / Math.PI).toFixed(0)).join(', ')}°</span></div>
                            <div className="flex justify-between"><span>SCL:</span> <span>{m.scale.map(n => n.toFixed(2)).join(', ')}</span></div>
                        </>
                    )
                })()}
            </div>

            <button onClick={logConfig} className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 font-bold rounded">
                LOG DATA TO CONSOLE
            </button>
        </div>
      </Html>
    </>
  );
};

const MarkerMesh = ({ marker, isSelected, mode, onSelect, onChange }: any) => {
    const meshRef = useRef<any>(null);

    // If selected, wrap in TransformControls
    if (isSelected) {
        return (
            <TransformControls 
                object={meshRef} 
                mode={mode} 
                onObjectChange={(e: any) => {
                    if (meshRef.current) {
                        onChange({
                            position: meshRef.current.position,
                            rotation: meshRef.current.rotation,
                            scale: meshRef.current.scale
                        })
                    }
                }}
            >
                <mesh 
                    ref={meshRef}
                    position={marker.position} 
                    rotation={marker.rotation} 
                    scale={marker.scale}
                    onClick={(e) => { e.stopPropagation(); onSelect(); }}
                >
                    {marker.type === 'box' ? <boxGeometry /> : <cylinderGeometry args={[1, 1, 1, 32]} />}
                    <meshBasicMaterial color={isSelected ? "yellow" : "green"} wireframe={true} transparent opacity={0.3} />
                </mesh>
            </TransformControls>
        )
    }

    return (
        <mesh 
            position={marker.position} 
            rotation={marker.rotation} 
            scale={marker.scale}
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
        >
            {marker.type === 'box' ? <boxGeometry /> : <cylinderGeometry args={[1, 1, 1, 32]} />}
            <meshBasicMaterial color="green" wireframe={true} transparent opacity={0.1} />
        </mesh>
    );
}
