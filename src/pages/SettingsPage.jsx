import { Settings, Bell, Lock, Palette, Volume2, Zap } from 'lucide-react'
import { useState } from 'react'


// eslint-disable-next-line no-unused-vars
const SettingToggle = ({ icon: IconComp, label, description, setting, onChange }) => {
  return (
    <div className="setting-item glass-panel">
      <div className="setting-info">
        <div className="setting-header">
          <IconComp size={20} color="var(--color-primary)" />
          <h3>{label}</h3>
        </div>
        <p className="setting-desc">{description}</p>
      </div>
      <label className="toggle-switch">
        <input 
          type="checkbox" 
          checked={setting}
          onChange={onChange}
        />
        <span className="toggle-slider"></span>
      </label>
    </div>
  )
}
export default function SettingsPage() {
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: true,
    autoVoice: true,
    soundEnabled: true
  })

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h2>Settings</h2>
        <p>Customize your PEPPER experience</p>
      </div>

      <div className="settings-section">
        <h3 className="section-title">Notifications</h3>
        <SettingToggle 
          icon={Bell}
          label="Push Notifications"
          description="Receive alerts and updates"
          setting={settings.notifications}
          onChange={() => toggleSetting('notifications')}
        />
      </div>

      <div className="settings-section">
        <h3 className="section-title">Audio</h3>
        <SettingToggle 
          icon={Volume2}
          label="Voice Response"
          description="AI responds with voice synthesis"
          setting={settings.autoVoice}
          onChange={() => toggleSetting('autoVoice')}
        />
        <SettingToggle 
          icon={Zap}
          label="Sound Effects"
          description="Enable UI sound effects"
          setting={settings.soundEnabled}
          onChange={() => toggleSetting('soundEnabled')}
        />
      </div>

      <div className="settings-section">
        <h3 className="section-title">Display</h3>
        <SettingToggle 
          icon={Palette}
          label="Dark Mode"
          description="Use dark theme (always enabled)"
          setting={settings.darkMode}
          onChange={() => toggleSetting('darkMode')}
        />
      </div>

      <div className="settings-section">
        <h3 className="section-title">Security</h3>
        <SettingToggle 
          icon={Lock}
          label="Privacy Mode"
          description="Don't store conversation history"
          setting={false}
          onChange={() => alert('This feature coming soon!')}
        />
      </div>

      <div className="settings-actions">
        <button className="reset-btn">Reset to Defaults</button>
        <button className="save-btn">Save Settings</button>
      </div>

      <style>{`
        .settings-container {
          padding: 20px;
          max-width: 700px;
          margin: 0 auto;
        }

        .settings-header {
          margin-bottom: 32px;
        }

        .settings-header h2 {
          font-size: 2rem;
          color: var(--color-primary);
          margin: 0 0 8px 0;
        }

        .settings-header p {
          color: var(--color-text-muted);
          margin: 0;
        }

        .settings-section {
          margin-bottom: 28px;
        }

        .section-title {
          color: var(--color-primary);
          font-size: 0.95rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin: 0 0 16px 0;
          padding-bottom: 12px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .setting-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 16px;
          border-radius: var(--radius-md);
          margin-bottom: 12px;
          gap: 16px;
          transition: all 0.2s;
        }

        .setting-item:hover {
          border-color: var(--color-primary);
        }

        .setting-info {
          flex: 1;
        }

        .setting-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .setting-header h3 {
          margin: 0;
          font-size: 1rem;
        }

        .setting-desc {
          color: var(--color-text-muted);
          font-size: 0.85rem;
          margin: 0;
        }

        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 50px;
          height: 28px;
          flex-shrink: 0;
        }

        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .toggle-slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(255,255,255,0.1);
          transition: 0.3s;
          border-radius: 28px;
          border: 1px solid rgba(255,255,255,0.2);
        }

        .toggle-slider:before {
          position: absolute;
          content: "";
          height: 22px;
          width: 22px;
          left: 2px;
          bottom: 2px;
          background-color: white;
          transition: 0.3s;
          border-radius: 50%;
        }

        input:checked + .toggle-slider {
          background-color: var(--color-primary);
          border-color: var(--color-primary);
        }

        input:checked + .toggle-slider:before {
          transform: translateX(22px);
        }

        .settings-actions {
          display: flex;
          gap: 12px;
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }

        .reset-btn, .save-btn {
          flex: 1;
          padding: 12px 24px;
          border-radius: 8px;
          border: none;
          font-size: 1rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          font-family: var(--font-main);
        }

        .reset-btn {
          background: rgba(255,255,255,0.05);
          color: var(--color-text-main);
          border: 1px solid var(--color-border);
        }

        .reset-btn:hover {
          background: rgba(255,255,255,0.1);
          border-color: var(--color-primary);
        }

        .save-btn {
          background: linear-gradient(135deg, var(--color-secondary), var(--color-primary));
          color: black;
        }

        .save-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(0, 240, 255, 0.3);
        }
      `}</style>
    </div>
  )
}
