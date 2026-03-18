import { useState } from 'react';
import './App.css';
import FormatTab from './components/FormatTab';
import ValidateTab from './components/ValidateTab';
import DiffTab from './components/DiffTab';
import ConvertTab from './components/ConvertTab';
import TypeGenTab from './components/TypeGenTab';

const tabs = [
  { id: 'format', label: 'Format / Minify', icon: '✨' },
  { id: 'validate', label: 'Validate', icon: '✅' },
  { id: 'diff', label: 'Diff', icon: '🔍' },
  { id: 'convert', label: 'Convert', icon: '🔄' },
  { id: 'typegen', label: 'TypeScript Gen', icon: '🏗️' },
] as const;

type TabId = (typeof tabs)[number]['id'];

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('format');

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">JSON Swiss Army Knife 🔧</h1>
        <p className="subtitle">Client-side JSON multi-tool — no data leaves your browser</p>
      </header>
      <nav className="tab-bar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </nav>
      <main className="main">
        {activeTab === 'format' && <FormatTab />}
        {activeTab === 'validate' && <ValidateTab />}
        {activeTab === 'diff' && <DiffTab />}
        {activeTab === 'convert' && <ConvertTab />}
        {activeTab === 'typegen' && <TypeGenTab />}
      </main>
      <footer className="footer">
        Built with React + TypeScript • All processing happens in your browser
      </footer>
    </div>
  );
}

export default App;
