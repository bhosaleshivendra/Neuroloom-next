import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { logos } from '../sharedLogos';

const featuredPlugins = [
  { id: 'analytics', name: 'Data Analytics', logo: logos.analytics, desc: 'Answer product and business questions with statistics.', category: 'Featured' },
  { id: 'github',    name: 'GitHub',         logo: logos.github,    desc: 'Triage PRs, issues, CI, and publish flows.', category: 'Featured' },
  { id: 'drive',     name: 'Google Drive',   logo: logos.drive,     desc: 'Work across Drive, Docs, Sheets, and Slides.', category: 'Featured' }
];

const productivityPlugins = [
  { id: 'notion',    name: 'Notion',         logo: logos.notion,    desc: 'Notion workflows for specs, research, docs.', category: 'Productivity' },
  { id: 'linear',    name: 'Linear',         logo: logos.linear,    desc: 'Plan and build products.', category: 'Productivity' },
  { id: 'clickup',   name: 'ClickUp',        logo: logos.clickup,   desc: 'Turn Codex into your ClickUp command center.', category: 'Productivity' },
  { id: 'dropbox',   name: 'Dropbox',        logo: logos.dropbox,   desc: 'Access, save, and share files.', category: 'Productivity' },
  { id: 'asana',     name: 'Asana',          logo: logos.asana,     desc: 'Turn chats into actions.', category: 'Productivity' },
  { id: 'docs',      name: 'Google Docs',    logo: logos.docs,      desc: 'Create, edit, and collaborate on online documents.', category: 'Productivity' },
  { id: 'sheets',    name: 'Google Sheets',  logo: logos.sheets,    desc: 'Create, edit, and collaborate on online spreadsheets.', category: 'Productivity' },
  { id: 'slides',    name: 'Google Slides',  logo: logos.slides,    desc: 'Create, edit, and collaborate on online presentations.', category: 'Productivity' },
  { id: 'pdf',       name: 'PDF Reader',     logo: logos.pdf,       desc: 'Read and edit PDF files online.', category: 'Productivity' }
];

const InstalledIcon = ({ logo }) => (
  <div style={{
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    background: '#ffffff',
    border: '1px solid var(--border-2)',
    boxShadow: 'var(--shadow-sm)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  }}>
    {logo}
  </div>
);

const PluginCard = ({ plugin, enabled, onToggle }) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    background: 'rgba(255,255,255,0.85)',
    border: '1px solid var(--border-2)',
    borderRadius: '16px',
    boxShadow: 'var(--shadow-sm)',
    gap: '16px'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: 0 }}>
      <div style={{ flexShrink: 0 }}>{plugin.logo}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)' }}>{plugin.name}</div>
        <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '4px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{plugin.desc}</div>
      </div>
    </div>
    <button 
      className={enabled ? "btn btn-outline" : "btn btn-primary"}
      onClick={() => onToggle(plugin.id)}
      style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '99px', flexShrink: 0 }}
    >
      {enabled ? 'Uninstall' : 'Install'}
    </button>
  </div>
);

const Plugins = () => {
  const [enabled, setEnabled] = useState(new Set());
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('http://localhost:3000/api/settings/providers')
      .then(res => res.json())
      .then(data => {
        if (data.enabledPlugins) {
          setEnabled(new Set(data.enabledPlugins));
        }
      })
      .catch(console.error);
  }, []);

  const toggle = (id) => {
    setEnabled(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      
      // Sync to backend
      fetch('http://localhost:3000/api/settings/provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabledPlugins: Array.from(next) })
      }).catch(console.error);

      return next;
    });
  };

  const filterList = (list) => list.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.desc.toLowerCase().includes(search.toLowerCase())
  );

  const activeFeatured = filterList(featuredPlugins);
  const activeProductivity = filterList(productivityPlugins);

  return (
    <div style={{ padding: '40px 48px', fontFamily: 'Inter, sans-serif', animation: 'fadeIn 0.3s ease', maxWidth: '1200px', margin: '0 auto', paddingBottom: '100px' }}>
      
      {/* Search Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>Plugins</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-2)', marginTop: '4px' }}>Work with Neuroloom across your favorite tools.</p>
        </div>
        <div style={{ position: 'relative', width: '280px' }}>
          <input 
            className="input-dark" 
            placeholder="Search plugins..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            style={{ width: '100%', borderRadius: '99px', padding: '10px 16px 10px 40px', background: '#FFF', border: '1px solid var(--border-2)' }}
          />
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', fontSize: '14px' }}>🔍</span>
        </div>
      </div>

      {/* Installed Row */}
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Installed</h3>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {Array.from(enabled).map(id => {
            const p = [...featuredPlugins, ...productivityPlugins].find(x => x.id === id);
            return p ? <InstalledIcon key={id} logo={p.logo} /> : null;
          })}
          {enabled.size === 0 && <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>No plugins installed.</span>}
        </div>
      </div>

      {/* Featured Section */}
      {activeFeatured.length > 0 && (
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '20px' }}>Featured</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {activeFeatured.map(p => (
              <PluginCard key={p.id} plugin={p} enabled={enabled.has(p.id)} onToggle={toggle} />
            ))}
          </div>
        </div>
      )}

      {/* Productivity Section */}
      {activeProductivity.length > 0 && (
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '20px' }}>Productivity</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {activeProductivity.map(p => (
              <PluginCard key={p.id} plugin={p} enabled={enabled.has(p.id)} onToggle={toggle} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default Plugins;
