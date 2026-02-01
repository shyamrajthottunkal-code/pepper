import { Code, Copy, Download } from 'lucide-react'

export default function SnippetsPage() {
  const snippets = [
    {
      id: 1,
      title: "React Hooks Example",
      language: "javascript",
      code: `import { useState } from 'react';\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <button onClick={() => setCount(count + 1)}>\n      Count: {count}\n    </button>\n  );\n}`
    },
    {
      id: 2,
      title: "API Fetch Call",
      language: "javascript",
      code: `const fetchData = async () => {\n  try {\n    const response = await fetch('/api/data');\n    const data = await response.json();\n    console.log(data);\n  } catch (error) {\n    console.error('Error:', error);\n  }\n};`
    },
    {
      id: 3,
      title: "CSS Grid Layout",
      language: "css",
      code: `.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));\n  gap: 20px;\n  padding: 20px;\n}`
    }
  ]

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code)
    alert('Copied to clipboard!')
  }

  return (
    <div className="snippets-container">
      <div className="snippets-header">
        <h2>Code Snippets Library</h2>
        <p>Quick access to useful code snippets</p>
      </div>

      <div className="snippets-grid">
        {snippets.map(snippet => (
          <div key={snippet.id} className="snippet-card glass-panel">
            <div className="snippet-header">
              <div className="snippet-title">
                <Code size={20} color="var(--color-primary)" />
                <h3>{snippet.title}</h3>
              </div>
              <span className="language-badge">{snippet.language}</span>
            </div>

            <pre className="snippet-code">
              <code>{snippet.code}</code>
            </pre>

            <div className="snippet-actions">
              <button 
                className="action-btn"
                onClick={() => copyToClipboard(snippet.code)}
                title="Copy to clipboard"
              >
                <Copy size={18} />
                <span>Copy</span>
              </button>
              <button className="action-btn" title="Download">
                <Download size={18} />
                <span>Download</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .snippets-container {
          padding: 20px;
        }

        .snippets-header {
          margin-bottom: 32px;
        }

        .snippets-header h2 {
          font-size: 2rem;
          color: var(--color-primary);
          margin: 0 0 8px 0;
        }

        .snippets-header p {
          color: var(--color-text-muted);
          margin: 0;
        }

        .snippets-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 24px;
        }

        .snippet-card {
          display: flex;
          flex-direction: column;
          border-radius: var(--radius-md);
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .snippet-card:hover {
          border-color: var(--color-primary);
          box-shadow: 0 8px 32px rgba(0, 240, 255, 0.2);
        }

        .snippet-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 16px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .snippet-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .snippet-title h3 {
          margin: 0;
          font-size: 1.1rem;
        }

        .language-badge {
          background: rgba(0, 240, 255, 0.1);
          color: var(--color-primary);
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .snippet-code {
          flex: 1;
          padding: 16px;
          background: rgba(0,0,0,0.3);
          overflow-x: auto;
          margin: 0;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .snippet-code code {
          font-family: 'Monaco', 'Courier New', monospace;
          color: #e0e0e0;
        }

        .snippet-actions {
          display: flex;
          gap: 12px;
          padding: 12px 16px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }

        .action-btn {
          flex: 1;
          background: rgba(255,255,255,0.05);
          border: 1px solid var(--color-border);
          color: var(--color-text-muted);
          padding: 8px 12px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.2s;
          font-family: var(--font-main);
        }

        .action-btn:hover {
          background: var(--color-bg-card-hover);
          color: var(--color-primary);
          border-color: var(--color-primary);
        }
      `}</style>
    </div>
  )
}
