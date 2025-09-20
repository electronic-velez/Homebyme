// src/components/PlanEditor.jsx
import React, { useRef, useState } from 'react';
import { Stage, Layer, Line, Rect } from 'react-konva';

function PlanEditor({ planData, setPlanData }) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentLine, setCurrentLine] = useState(null);
  const stageRef = useRef(null);

  const handleMouseDown = (e) => {
    const stage = stageRef.current;
    const pos = stage.getPointerPosition();
    setIsDrawing(true);
    setCurrentLine({ points: [pos.x, pos.y] });
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    const stage = stageRef.current;
    const pos = stage.getPointerPosition();
    const newPoints = currentLine.points.concat([pos.x, pos.y]);
    setCurrentLine({ ...currentLine, points: newPoints });
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setPlanData([...planData, {
      type: 'wall',
      points: currentLine.points,
      id: Date.now()
    }]);
    setCurrentLine(null);
  };

  return (
    <div className="plan-editor-container">
      <div className="tools">
        <button>Dibujar Pared</button>
      </div>
      <Stage
        width={window.innerWidth - 300}
        height={window.innerHeight - 100}
        onMouseDown={handleMouseDown}
        onMousemove={handleMouseMove}
        onMouseUp={handleMouseUp}
        ref={stageRef}
        style={{ border: '1px solid #ccc' }}
      >
        <Layer>
          {planData.filter(item => item.type === 'wall').map((wall, i) => (
            <Line
              key={i}
              points={wall.points}
              stroke="black"
              strokeWidth={5}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
            />
          ))}
          {currentLine && (
            <Line
              points={currentLine.points}
              stroke="gray"
              strokeWidth={5}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
              dash={[10, 5]}
            />
          )}
        </Layer>
      </Stage>
    </div>
  );
}

export default PlanEditor;
