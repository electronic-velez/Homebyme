import { useState, useRef, useEffect } from 'react'
import { Stage, Layer, Circle, Rect, Text, Line, Star, RegularPolygon, Group, Transformer } from 'react-konva'
import './App.css'

export default function App() {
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
      <h1>🎨 Advanced React-Konva Demo</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>🛠️ Tools</h3>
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

      <div style={{ border: '2px solid #333', display: 'inline-block', backgroundColor: '#f9f9f9' }}>
        <Stage 
          width={600} 
          height={450}
          ref={stageRef}
          onMouseDown={handleMouseDown}
          onMousemove={handleMouseMove}
          onMouseup={handleMouseUp}
          onClick={handleStageClick}
        >
          <Layer>
            {/* Background grid */}
            {Array.from({length: 13}, (_, i) => (
              <Line
                key={`v${i}`}
                points={[i * 50, 0, i * 50, 450]}
                stroke="#e0e0e0"
                strokeWidth={1}
              />
            ))}
            {Array.from({length: 10}, (_, i) => (
              <Line
                key={`h${i}`}
                points={[0, i * 50, 600, i * 50]}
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
                  // Limit resize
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
              text="React-Konva Advanced Features Demo"
              fontSize={16}
              fill="#333"
              fontStyle="bold"
            />
          </Layer>
        </Stage>
      </div>

      <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <h3>✨ Features Demonstrated</h3>
          <ul style={{ lineHeight: '1.6' }}>
            <li>🎯 <strong>Shape Selection & Transformation</strong> - Click and transform shapes</li>
            <li>🎨 <strong>Multiple Shape Types</strong> - Circles, stars, polygons, rectangles</li>
            <li>✏️ <strong>Free Drawing</strong> - Draw smooth lines with mouse/touch</li>
            <li>🔧 <strong>Tool System</strong> - Switch between different interaction modes</li>
            <li>🎲 <strong>Dynamic Creation</strong> - Add random shapes and colors</li>
            <li>💫 <strong>Visual Effects</strong> - Shadows, smooth curves, grid background</li>
            <li>📱 <strong>React Integration</strong> - Full state management with hooks</li>
          </ul>
        </div>
        
        <div>
          <h3>🎮 How to Use</h3>
          <ul style={{ lineHeight: '1.6' }}>
            <li><strong>Select Tool:</strong> Click shapes to select, drag to move, resize with handles</li>
            <li><strong>Add Tool:</strong> Click anywhere to add a circle</li>
            <li><strong>Draw Tool:</strong> Click and drag to draw freehand lines</li>
            <li><strong>Delete Tool:</strong> Click shapes to remove them</li>
            <li><strong>Random Shape:</strong> Adds various shape types randomly</li>
            <li><strong>Clear All:</strong> Removes everything from canvas</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
