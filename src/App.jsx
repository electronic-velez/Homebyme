import { useState, useRef, useEffect } from 'react'
import { Stage, Layer, Circle, Rect, Text, Line, Star, RegularPolygon, Group, Transformer } from 'react-konva'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Box, Sphere, Cylinder, Cone, Text3D, Environment, PerspectiveCamera } from '@react-three/drei'
import FirebaseAuth from './components/FirebaseAuth'
import FirebaseData from './components/FirebaseData'
import { useAuth } from './hooks/useFirebase'
import './App.css'

// Animated 3D Box Component
function AnimatedBox({ position, color, speed = 1 }) {
  const meshRef = useRef()
  
  useEffect(() => {
    const animate = () => {
      if (meshRef.current) {
        meshRef.current.rotation.x += 0.01 * speed
        meshRef.current.rotation.y += 0.01 * speed
      }
      requestAnimationFrame(animate)
    }
    animate()
  }, [speed])
  
  return (
    <Box ref={meshRef} position={position} args={[1, 1, 1]}>
      <meshStandardMaterial color={color} />
    </Box>
  )
}

// Animated Sphere Component
function AnimatedSphere({ position, color }) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)
  
  useEffect(() => {
    const animate = () => {
      if (meshRef.current) {
        meshRef.current.position.y = position[1] + Math.sin(Date.now() * 0.002) * 0.5
        meshRef.current.rotation.z += 0.02
      }
      requestAnimationFrame(animate)
    }
    animate()
  }, [position])
  
  return (
    <Sphere 
      ref={meshRef} 
      position={position} 
      args={[0.8, 32, 32]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      scale={hovered ? 1.2 : 1}
    >
      <meshStandardMaterial color={hovered ? '#ff6b6b' : color} />
    </Sphere>
  )
}

export default function App() {
  const { user } = useAuth()
  const [shapes, setShapes] = useState([
    { type: 'circle', id: 1, x: 100, y: 100, fill: '#ff4757', radius: 25 },
    { type: 'star', id: 2, x: 200, y: 150, fill: '#ffa502', innerRadius: 15, outerRadius: 25, numPoints: 5 },
    { type: 'polygon', id: 3, x: 300, y: 200, fill: '#2ed573', sides: 6, radius: 25 },
    { type: 'rect', id: 4, x: 150, y: 250, fill: '#3742fa', width: 60, height: 40 }
  ])
  
  const [selectedId, setSelectedId] = useState(null)
  const [tool, setTool] = useState('select')
  const [isDrawing, setIsDrawing] = useState(false)
  const [lines, setLines] = useState([])
  const [currentLine, setCurrentLine] = useState([])
  const [view, setView] = useState('both') // 'konva', 'three', 'both', 'firebase'
  
  const stageRef = useRef()
  const transformerRef = useRef()

  // Handle transformer for selected shapes
  useEffect(() => {
    if (selectedId && transformerRef.current) {
      const stage = stageRef.current
      const selectedNode = stage.findOne(`#shape-${selectedId}`)
      if (selectedNode) {
        transformerRef.current.nodes([selectedNode])
        transformerRef.current.getLayer().batchDraw()
      }
    }
  }, [selectedId])

  const handleShapeClick = (id) => {
    if (tool === 'select') {
      setSelectedId(id)
    } else if (tool === 'delete') {
      setShapes(shapes.filter(shape => shape.id !== id))
      setSelectedId(null)
    }
  }

  const handleStageClick = (e) => {
    if (e.target === e.target.getStage()) {
      setSelectedId(null)
    }
    
    if (tool === 'add') {
      const pos = e.target.getStage().getPointerPosition()
      const newShape = {
        type: 'circle',
        id: Date.now(),
        x: pos.x,
        y: pos.y,
        fill: `hsl(${Math.random() * 360}, 70%, 60%)`,
        radius: 20 + Math.random() * 15
      }
      setShapes([...shapes, newShape])
    }
  }

  const handleMouseDown = (e) => {
    if (tool === 'draw') {
      setIsDrawing(true)
      const pos = e.target.getStage().getPointerPosition()
      setCurrentLine([pos.x, pos.y])
    }
  }

  const handleMouseMove = (e) => {
    if (!isDrawing || tool !== 'draw') return
    
    const stage = e.target.getStage()
    const point = stage.getPointerPosition()
    setCurrentLine(prev => [...prev, point.x, point.y])
  }

  const handleMouseUp = () => {
    if (isDrawing && tool === 'draw') {
      setLines(prev => [...prev, { id: Date.now(), points: currentLine, color: `hsl(${Math.random() * 360}, 70%, 50%)` }])
      setCurrentLine([])
      setIsDrawing(false)
    }
  }

  const handleDragEnd = (e, id) => {
    setShapes(shapes.map(shape => 
      shape.id === id 
        ? { ...shape, x: e.target.x(), y: e.target.y() }
        : shape
    ))
  }

  const renderShape = (shape) => {
    const commonProps = {
      key: shape.id,
      id: `shape-${shape.id}`,
      x: shape.x,
      y: shape.y,
      fill: shape.fill,
      draggable: tool === 'select',
      onClick: () => handleShapeClick(shape.id),
      onDragEnd: (e) => handleDragEnd(e, shape.id),
      shadowColor: 'rgba(0,0,0,0.3)',
      shadowBlur: 5,
      shadowOffset: { x: 2, y: 2 }
    }

    switch (shape.type) {
      case 'circle':
        return <Circle {...commonProps} radius={shape.radius} />
      case 'star':
        return (
          <Star 
            {...commonProps} 
            innerRadius={shape.innerRadius} 
            outerRadius={shape.outerRadius} 
            numPoints={shape.numPoints} 
          />
        )
      case 'polygon':
        return <RegularPolygon {...commonProps} sides={shape.sides} radius={shape.radius} />
      case 'rect':
        return <Rect {...commonProps} width={shape.width} height={shape.height} cornerRadius={5} />
      default:
        return null
    }
  }

  const addRandomShape = () => {
    const types = ['circle', 'star', 'polygon', 'rect']
    const type = types[Math.floor(Math.random() * types.length)]
    
    const baseProps = {
      id: Date.now(),
      x: Math.random() * 400 + 50,
      y: Math.random() * 300 + 50,
      fill: `hsl(${Math.random() * 360}, 70%, 60%)`
    }

    let newShape
    switch (type) {
      case 'circle':
        newShape = { ...baseProps, type, radius: 15 + Math.random() * 20 }
        break
      case 'star':
        newShape = { ...baseProps, type, innerRadius: 10, outerRadius: 20, numPoints: 5 }
        break
      case 'polygon':
        newShape = { ...baseProps, type, sides: 3 + Math.floor(Math.random() * 5), radius: 20 }
        break
      case 'rect':
        newShape = { ...baseProps, type, width: 30 + Math.random() * 40, height: 20 + Math.random() * 30 }
        break
    }
    
    setShapes([...shapes, newShape])
  }

  const clearCanvas = () => {
    setShapes([])
    setLines([])
    setSelectedId(null)
  }

  const buttonStyle = (isActive = false) => ({
    margin: '5px',
    padding: '8px 15px',
    fontSize: '14px',
    backgroundColor: isActive ? '#2c5282' : '#4a90e2',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    minWidth: '80px'
  })

  return (
    <main style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🎨 React-Konva + Three.js + Firebase Demo</h1>
      
      {/* Firebase Authentication */}
      <FirebaseAuth />
      
      <div style={{ marginBottom: '20px' }}>
        <h3>📺 View Controls</h3>
        <button 
          style={buttonStyle(view === 'konva')}
          onClick={() => setView('konva')}
        >
          🖼️ 2D Canvas
        </button>
        <button 
          style={buttonStyle(view === 'three')}
          onClick={() => setView('three')}
        >
          🌐 3D Scene
        </button>
        <button 
          style={buttonStyle(view === 'both')}
          onClick={() => setView('both')}
        >
          🔄 Both
        </button>
        <button 
          style={buttonStyle(view === 'firebase')}
          onClick={() => setView('firebase')}
        >
          🔥 Firebase
        </button>
      </div>

      {(view === 'konva' || view === 'both') && (
        <div style={{ marginBottom: '20px' }}>
          <h3>🛠️ 2D Tools</h3>
          <button 
            style={buttonStyle(tool === 'select')}
            onClick={() => setTool('select')}
          >
            🎯 Select
          </button>
          <button 
            style={buttonStyle(tool === 'add')}
            onClick={() => setTool('add')}
          >
            ➕ Add Circle
          </button>
          <button 
            style={buttonStyle(tool === 'draw')}
            onClick={() => setTool('draw')}
          >
            ✏️ Draw
          </button>
          <button 
            style={buttonStyle(tool === 'delete')}
            onClick={() => setTool('delete')}
          >
            🗑️ Delete
          </button>
          
          <div style={{ marginTop: '10px' }}>
            <button 
              style={buttonStyle()}
              onClick={addRandomShape}
            >
              🎲 Random Shape
            </button>
            <button 
              style={buttonStyle()}
              onClick={clearCanvas}
            >
              🧹 Clear All
            </button>
          </div>
          
          <p style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
            Current tool: <strong>{tool}</strong> | 
            Selected: {selectedId ? `Shape ${selectedId}` : 'None'} | 
            Shapes: {shapes.length} | 
            Lines: {lines.length}
          </p>
        </div>
      )}

      <div style={{ 
        display: 'flex', 
        gap: '20px', 
        flexWrap: 'wrap',
        justifyContent: view === 'both' ? 'space-between' : 'center'
      }}>
        {(view === 'konva' || view === 'both') && (
          <div style={{ border: '2px solid #333', backgroundColor: '#f9f9f9' }}>
            <div style={{ padding: '10px', backgroundColor: '#333', color: 'white', textAlign: 'center' }}>
              <strong>📐 2D Canvas (Konva)</strong>
            </div>
            <Stage 
              width={view === 'both' ? 450 : 600} 
              height={400}
              ref={stageRef}
              onMouseDown={handleMouseDown}
              onMousemove={handleMouseMove}
              onMouseup={handleMouseUp}
              onClick={handleStageClick}
            >
              <Layer>
                {/* Background grid */}
                {Array.from({length: view === 'both' ? 10 : 13}, (_, i) => (
                  <Line
                    key={`v${i}`}
                    points={[i * 50, 0, i * 50, 400]}
                    stroke="#e0e0e0"
                    strokeWidth={1}
                  />
                ))}
                {Array.from({length: 9}, (_, i) => (
                  <Line
                    key={`h${i}`}
                    points={[0, i * 50, view === 'both' ? 450 : 600, i * 50]}
                    stroke="#e0e0e0"
                    strokeWidth={1}
                  />
                ))}

                {/* Drawn lines */}
                {lines.map((line) => (
                  <Line
                    key={line.id}
                    points={line.points}
                    stroke={line.color}
                    strokeWidth={3}
                    tension={0.5}
                    lineCap="round"
                    lineJoin="round"
                  />
                ))}
                
                {/* Current drawing line */}
                {currentLine.length > 0 && (
                  <Line
                    points={currentLine}
                    stroke="#ff6b6b"
                    strokeWidth={3}
                    tension={0.5}
                    lineCap="round"
                    lineJoin="round"
                  />
                )}

                {/* All shapes */}
                {shapes.map(renderShape)}

                {/* Transformer for selected shapes */}
                {selectedId && tool === 'select' && (
                  <Transformer
                    ref={transformerRef}
                    boundBoxFunc={(oldBox, newBox) => {
                      if (newBox.width < 5 || newBox.height < 5) {
                        return oldBox
                      }
                      return newBox
                    }}
                  />
                )}

                {/* Instructions text */}
                <Text
                  x={20}
                  y={20}
                  text="Interactive 2D Canvas"
                  fontSize={14}
                  fill="#333"
                  fontStyle="bold"
                />
              </Layer>
            </Stage>
          </div>
        )}

        {(view === 'three' || view === 'both') && (
          <div style={{ border: '2px solid #333', backgroundColor: '#000' }}>
            <div style={{ padding: '10px', backgroundColor: '#333', color: 'white', textAlign: 'center' }}>
              <strong>🌐 3D Scene (Three.js)</strong>
            </div>
            <Canvas 
              style={{ 
                width: view === 'both' ? '450px' : '600px', 
                height: '400px',
                display: 'block'
              }}
              camera={{ position: [0, 0, 8], fov: 50 }}
            >
              <ambientLight intensity={0.6} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <directionalLight position={[-10, -10, -5]} intensity={0.5} />
              
              {/* Animated 3D objects */}
              <AnimatedBox position={[-2, 2, 0]} color="#ff4757" speed={1} />
              <AnimatedBox position={[2, 2, 0]} color="#2ed573" speed={1.5} />
              <AnimatedBox position={[0, -2, 0]} color="#3742fa" speed={0.8} />
              
              <AnimatedSphere position={[-2, -2, 0]} color="#ffa502" />
              <AnimatedSphere position={[2, -2, 0]} color="#ff6348" />
              
              <Cylinder position={[0, 2, 0]} args={[0.5, 0.5, 1.5, 8]}>
                <meshStandardMaterial color="#a55eea" />
              </Cylinder>
              
              <Cone position={[0, 0, -2]} args={[0.8, 1.5, 8]}>
                <meshStandardMaterial color="#26de81" />
              </Cone>
              
              {/* Wireframe sphere in background */}
              <Sphere position={[0, 0, -4]} args={[3, 16, 16]}>
                <meshBasicMaterial color="#555" wireframe />
              </Sphere>
              
              <OrbitControls 
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
                autoRotate={true}
                autoRotateSpeed={2}
              />
            </Canvas>
          </div>
        )}
      </div>

      {view === 'firebase' && (
        <div>
          <FirebaseData shapes={shapes} lines={lines} />
        </div>
      )}

      <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: view === 'both' ? '1fr 1fr' : '1fr', gap: '20px' }}>
        {(view === 'konva' || view === 'both') && (
          <div>
            <h3>🎨 2D Canvas Features</h3>
            <ul style={{ lineHeight: '1.6' }}>
              <li>🎯 <strong>Shape Selection & Transformation</strong></li>
              <li>🎨 <strong>Multiple Shape Types</strong></li>
              <li>✏️ <strong>Free Drawing</strong></li>
              <li>🔧 <strong>Tool System</strong></li>
              <li>🎲 <strong>Dynamic Creation</strong></li>
              <li>💫 <strong>Visual Effects</strong></li>
            </ul>
          </div>
        )}
        
        {(view === 'three' || view === 'both') && (
          <div>
            <h3>🌐 3D Scene Features</h3>
            <ul style={{ lineHeight: '1.6' }}>
              <li>🔄 <strong>Auto-Rotating Camera</strong></li>
              <li>🎮 <strong>Orbit Controls</strong> - Click and drag to rotate</li>
              <li>📦 <strong>Animated Geometries</strong> - Boxes, spheres, cylinders</li>
              <li>💡 <strong>Advanced Lighting</strong> - Multiple light sources</li>
              <li>🖱️ <strong>Interactive Objects</strong> - Hover effects</li>
              <li>🔍 <strong>Zoom & Pan</strong> - Mouse wheel and controls</li>
            </ul>
          </div>
        )}
        
        {view === 'firebase' && (
          <div>
            <h3>🔥 Firebase Features</h3>
            <ul style={{ lineHeight: '1.6' }}>
              <li>🔐 <strong>Authentication</strong> - Google & Email login</li>
              <li>🗄️ <strong>Firestore Database</strong> - Real-time data sync</li>
              <li>💾 <strong>Canvas Saving</strong> - Persistent storage</li>
              <li>📊 <strong>Data Management</strong> - CRUD operations</li>
              <li>🔄 <strong>Real-time Updates</strong> - Live sync across devices</li>
              <li>🛡️ <strong>Secure Access</strong> - User-specific data</li>
            </ul>
          </div>
        )}
      </div>

      {/* Firebase Data Component for authenticated users */}
      {user && view !== 'firebase' && (
        <FirebaseData shapes={shapes} lines={lines} />
      )}
    </main>
  )
}
