// Firebase Firestore Data Component
import { useState, useEffect } from 'react'
import { useFirestore } from '../hooks/useFirebase'

export default function FirebaseData({ shapes, lines }) {
  const { data: savedItems, loading, addDocument, deleteDocument } = useFirestore('canvasItems')
  const [itemName, setItemName] = useState('')
  const [saving, setSaving] = useState(false)

  const saveCurrentCanvas = async () => {
    if (!itemName.trim()) {
      alert('Please enter a name for your canvas')
      return
    }

    setSaving(true)
    try {
      await addDocument({
        name: itemName,
        shapes: shapes,
        lines: lines,
        type: 'canvas',
        shapeCount: shapes.length,
        lineCount: lines.length
      })
      setItemName('')
      alert('Canvas saved successfully!')
    } catch (error) {
      alert('Error saving canvas: ' + error.message)
    }
    setSaving(false)
  }

  const deleteItem = async (id) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteDocument(id)
      } catch (error) {
        alert('Error deleting item: ' + error.message)
      }
    }
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown'
    return new Date(timestamp.seconds * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div style={{ 
      background: '#f8f9fa',
      padding: '20px',
      borderRadius: '10px',
      marginTop: '20px',
      border: '1px solid #e9ecef'
    }}>
      <h3 style={{ marginBottom: '20px', color: '#333' }}>
        🗄️ Firebase Firestore Database
      </h3>

      {/* Save Current Canvas */}
      <div style={{ 
        background: 'white',
        padding: '15px',
        borderRadius: '8px',
        marginBottom: '20px',
        border: '1px solid #ddd'
      }}>
        <h4 style={{ marginBottom: '15px', color: '#495057' }}>
          💾 Save Current Canvas
        </h4>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Enter canvas name..."
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '5px',
              fontSize: '14px'
            }}
          />
          <button
            onClick={saveCurrentCanvas}
            disabled={saving || !itemName.trim()}
            style={{
              padding: '10px 20px',
              backgroundColor: saving ? '#6c757d' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: saving ? 'not-allowed' : 'pointer',
              fontSize: '14px'
            }}
          >
            {saving ? '⏳ Saving...' : '💾 Save'}
          </button>
        </div>
        <div style={{ 
          marginTop: '10px', 
          fontSize: '12px', 
          color: '#6c757d'
        }}>
          Current canvas: {shapes.length} shapes, {lines.length} lines
        </div>
      </div>

      {/* Saved Items List */}
      <div style={{ 
        background: 'white',
        padding: '15px',
        borderRadius: '8px',
        border: '1px solid #ddd'
      }}>
        <h4 style={{ marginBottom: '15px', color: '#495057' }}>
          📋 Saved Canvas Items ({savedItems.length})
        </h4>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#6c757d' }}>
            🔄 Loading saved items...
          </div>
        ) : savedItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#6c757d' }}>
            📝 No saved items yet. Save your first canvas above!
          </div>
        ) : (
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {savedItems.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  border: '1px solid #e9ecef',
                  borderRadius: '5px',
                  marginBottom: '10px',
                  backgroundColor: '#f8f9fa'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', color: '#495057' }}>
                    🎨 {item.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '2px' }}>
                    📊 {item.shapeCount || 0} shapes, {item.lineCount || 0} lines
                  </div>
                  <div style={{ fontSize: '11px', color: '#868e96', marginTop: '2px' }}>
                    📅 {formatDate(item.createdAt)}
                  </div>
                </div>
                <button
                  onClick={() => deleteItem(item.id)}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  🗑️ Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Firebase Status */}
      <div style={{ 
        marginTop: '15px', 
        padding: '10px', 
        backgroundColor: '#d4edda',
        color: '#155724',
        borderRadius: '5px',
        fontSize: '14px',
        textAlign: 'center'
      }}>
        🔥 Real-time sync enabled with Firebase Firestore
      </div>
    </div>
  )
}