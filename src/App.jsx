import { useState } from 'react'
import { Stage, Layer, Circle, Rect, Text, Line } from 'react-konva'
import './App.css'

export default function App() {
  const [circles, setCircles] = useState([
    { id: 1, x: 100, y: 100, fill: '#ff0000' },
    { id: 2, x: 200, y: 150, fill: '#00ff00' },
    { id: 3, x: 150, y: 200, fill: '#0000ff' }
  ])

  const handleDragEnd = (e, id) => {
    setCircles(circles.map(circle => 
      circle.id === id 
        ? { ...circle, x: e.target.x(), y: e.target.y() }
        : circle
    ))
  }

  const addRandomCircle = () => {
    const newCircle = {
      id: Date.now(),
      x: Math.random() * 400 + 50,
      y: Math.random() * 300 + 50,
      fill: `hsl(${Math.random() * 360}, 70%, 50%)`
    }
    setCircles([...circles, newCircle])
  }

  return (
    <main style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🎨 Interactive Konva Canvas</h1>
      <p>Drag the circles around! Click the button to add more.</p>
      
      <button 
        onClick={addRandomCircle}
        style={{
          marginBottom: '20px',
          padding: '10px 20px',
          fontSize: '16px',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        Add Random Circle
      </button>

      <div style={{ border: '2px solid #333', display: 'inline-block' }}>
        <Stage width={500} height={400}>
          <Layer>
            {/* Background grid */}
            {Array.from({length: 10}, (_, i) => (
              <Line
                key={`v${i}`}
                points={[i * 50, 0, i * 50, 400]}
                stroke="#f0f0f0"
                strokeWidth={1}
              />
            ))}
            {Array.from({length: 8}, (_, i) => (
              <Line
                key={`h${i}`}
                points={[0, i * 50, 500, i * 50]}
                stroke="#f0f0f0"
                strokeWidth={1}
              />
            ))}

            {/* Interactive circles */}
            {circles.map((circle) => (
              <Circle
                key={circle.id}
                x={circle.x}
                y={circle.y}
                radius={20}
                fill={circle.fill}
                draggable
                onDragEnd={(e) => handleDragEnd(e, circle.id)}
                shadowColor="black"
                shadowBlur={10}
                shadowOpacity={0.3}
              />
            ))}

            {/* Static elements */}
            <Rect
              x={20}
              y={20}
              width={100}
              height={50}
              fill="purple"
              cornerRadius={10}
            />
            
            <Text
              x={30}
              y={35}
              text="Konva + React"
              fontSize={12}
              fill="white"
              fontFamily="Arial"
            />
          </Layer>
        </Stage>
      </div>

      <div style={{ marginTop: '20px' }}>
        <h3>Features demonstrated:</h3>
        <ul>
          <li>✅ Draggable shapes</li>
          <li>✅ Dynamic state updates</li>
          <li>✅ Grid background</li>
          <li>✅ Interactive buttons</li>
          <li>✅ Multiple shape types</li>
          <li>✅ Shadows and styling</li>
        </ul>
      </div>
    </main>
  )
}
