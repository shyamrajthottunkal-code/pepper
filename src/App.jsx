import { Routes, Route } from 'react-router-dom'
import DashboardLayout from './components/Layout/DashboardLayout'
import ChatPage from './pages/ChatPage'
import VoicePage from './pages/VoicePage'
import SnippetsPage from './pages/SnippetsPage'
import IntegrationsPage from './pages/IntegrationsPage'
import TodoPage from './pages/TodoPage'
import SettingsPage from './pages/SettingsPage'

function App() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<ChatPage />} />
        <Route path="/voice" element={<VoicePage />} />
        <Route path="/integrations" element={<IntegrationsPage />} />
        <Route path="/snippets" element={<SnippetsPage />} />
        <Route path="/todos" element={<TodoPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </DashboardLayout>
  )
}

export default App
