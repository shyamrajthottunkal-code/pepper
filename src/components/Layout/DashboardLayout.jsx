import React, { useState } from 'react';
import { Sparkles, Menu, Mic, X, MessageCircle, Code, CheckSquare, Settings, Zap } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Background from '../Background';
import MatrixRain from '../MatrixRain';
import VoiceVisualizer from '../VoiceVisualizer';
import './DashboardLayout.css';
import './WakeButton.css';

const DashboardLayout = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Chat', icon: MessageCircle },
    { path: '/voice', label: 'Voice', icon: Mic },
    { path: '/integrations', label: 'Apps', icon: Code },
    { path: '/snippets', label: 'Snippets', icon: Code },
    { path: '/todos', label: 'Todos', icon: CheckSquare },
    { path: '/settings', label: 'Settings', icon: Settings }
  ];

  const handleWake = () => {
    let speech = new SpeechSynthesisUtterance();
    speech.text = "Hello Shyamraj, Pepper is online and ready to assist.";
    window.speechSynthesis.speak(speech);
  };

  // Auto-wake scheduler
  React.useEffect(() => {
    const checkTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const seconds = now.getSeconds();

      // Check for 9:00 AM and 10:00 AM
      // We check seconds < 10 to ensure we catch it but don't repeat too much if interval drifts,
      // but simpler is to track last spoken hour.
      if ((hours === 9 || hours === 10) && minutes === 0 && seconds < 5) {
        if (!window.speechSynthesis.speaking) {
          handleWake();
        }
      }
    };

    const interval = setInterval(checkTime, 1000); // Check every second to be precise
    return () => clearInterval(interval);
  }, []);

  const isActive = (path) => location.pathname === path;
  const isCodingPage = location.pathname === '/snippets' || location.pathname === '/integrations';

  return (
    <div className="layout-container">
      {isCodingPage ? <MatrixRain /> : <Background />}

      {/* Header */}
      <header className="app-header glass-panel">
        <div className="brand">
          <Sparkles className="brand-icon" size={24} color="var(--color-primary)" />
          <h1 className="brand-name">PEPPER</h1>
        </div>
        <nav className="nav-menu">
          {navLinks.map(link => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="header-actions">
          <button className="wake-btn" onClick={handleWake}>
            <Zap size={18} />
            <span>Wake</span>
          </button>

          <div className="voice-viz-wrapper">
            <VoiceVisualizer />
          </div>
          <button
            className="icon-btn menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <nav className="mobile-menu glass-panel">
          {navLinks.map(link => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`mobile-nav-link ${isActive(link.path) ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={20} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {/* Main Content Area */}
      <main className="main-content">
        {children}
      </main>

      {/* Footer Branding */}
      <footer className="app-footer glass-panel">
        <div className="footer-info">
          <span className="founder">Founder: SHYAM RAJ</span>
          <span className="separator">|</span>
          <span className="company">SRJ GROUPS</span>
        </div>
      </footer>
    </div>
  );
};

export default DashboardLayout;
