import { CheckCircle2, Plus, Trash2, Edit2 } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function TodoPage() {
  const defaultTodos = [
    { id: 1, text: 'Review Project Plan', completed: false },
    { id: 2, text: 'Setup Development Environment', completed: true },
    { id: 3, text: 'Implement Core Features', completed: false }
  ]

  const loadTodos = () => {
    try {
      const raw = localStorage.getItem('pepper_todos')
      if (raw) return JSON.parse(raw)
    } catch (e) {
      console.warn('Failed to load todos from storage', e)
    }
    return defaultTodos
  }

  const [todos, setTodos] = useState(loadTodos)
  const [newTodo, setNewTodo] = useState('')

  const addTodo = () => {
    if (newTodo.trim()) {
      setTodos([...todos, { id: Date.now(), text: newTodo, completed: false }])
      setNewTodo('')
    }
  }

  // persist todos to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pepper_todos', JSON.stringify(todos))
    } catch (e) {
      console.warn('Failed to save todos', e)
    }
  }, [todos])

  // listen for voice-created todos
  useEffect(() => {
    const handler = (e) => {
      const text = e?.detail?.text
      if (text) {
        setTodos(prev => [...prev, { id: Date.now(), text, completed: false }])
      }
    }
    window.addEventListener('pepper:add-todo', handler)
    return () => window.removeEventListener('pepper:add-todo', handler)
  }, [])

  const toggleTodo = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id))
  }

  const completedCount = todos.filter(t => t.completed).length

  return (
    <div className="todo-container">
      <div className="todo-header">
        <h2>My Todo List</h2>
        <p className="progress">{completedCount} of {todos.length} completed</p>
      </div>

      <div className="input-section glass-panel">
        <div className="input-group">
          <input 
            type="text"
            placeholder="Add a new task..."
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTodo()}
          />
          <button className="add-btn" onClick={addTodo}>
            <Plus size={20} />
            <span>Add</span>
          </button>
        </div>
      </div>

      <div className="todos-list">
        {todos.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Start by adding a new task!</p>
          </div>
        ) : (
          todos.map(todo => (
            <div key={todo.id} className={`todo-item glass-panel ${todo.completed ? 'completed' : ''}`}>
              <button 
                className="checkbox-btn"
                onClick={() => toggleTodo(todo.id)}
              >
                <CheckCircle2 
                  size={24} 
                  color={todo.completed ? 'var(--color-primary)' : 'var(--color-text-muted)'}
                  fill={todo.completed ? 'var(--color-primary)' : 'none'}
                />
              </button>
              <span className="todo-text">{todo.text}</span>
              <div className="todo-actions">
                <button className="icon-btn-small" title="Edit">
                  <Edit2 size={16} />
                </button>
                <button 
                  className="icon-btn-small delete"
                  onClick={() => deleteTodo(todo.id)}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .todo-container {
          padding: 20px;
          max-width: 600px;
          margin: 0 auto;
        }

        .todo-header {
          margin-bottom: 32px;
        }

        .todo-header h2 {
          font-size: 2rem;
          color: var(--color-primary);
          margin: 0 0 8px 0;
        }

        .progress {
          color: var(--color-text-muted);
          margin: 0;
        }

        .input-section {
          margin-bottom: 24px;
          padding: 16px;
          border-radius: var(--radius-md);
        }

        .input-group {
          display: flex;
          gap: 12px;
        }

        input {
          flex: 1;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          color: white;
          padding: 12px 16px;
          border-radius: 8px;
          font-family: var(--font-main);
          font-size: 1rem;
        }

        input:focus {
          outline: none;
          border-color: var(--color-primary);
          background: rgba(255,255,255,0.08);
        }

        .add-btn {
          background: linear-gradient(135deg, var(--color-secondary), var(--color-primary));
          border: none;
          color: black;
          padding: 12px 24px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .add-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0, 240, 255, 0.3);
        }

        .todos-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: var(--color-text-muted);
        }

        .todo-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          border-radius: var(--radius-md);
          transition: all 0.2s;
        }

        .todo-item:hover {
          border-color: var(--color-primary);
        }

        .todo-item.completed {
          opacity: 0.6;
        }

        .todo-item.completed .todo-text {
          text-decoration: line-through;
          color: var(--color-text-muted);
        }

        .checkbox-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          display: flex;
          align-items: center;
          flex-shrink: 0;
          transition: transform 0.2s;
        }

        .checkbox-btn:hover {
          transform: scale(1.1);
        }

        .todo-text {
          flex: 1;
          font-size: 1rem;
          word-break: break-word;
        }

        .todo-actions {
          display: flex;
          gap: 8px;
        }

        .icon-btn-small {
          background: transparent;
          border: none;
          color: var(--color-text-muted);
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 4px;
          transition: all 0.2s;
          display: flex;
          align-items: center;
        }

        .icon-btn-small:hover {
          color: var(--color-primary);
          background: rgba(255,255,255,0.05);
        }

        .icon-btn-small.delete:hover {
          color: #ff6b6b;
        }
      `}</style>
    </div>
  )
}
