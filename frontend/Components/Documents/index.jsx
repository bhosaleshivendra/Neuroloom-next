import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const fileTypes = {
  pdf:    { label: 'PDF',  color: 'var(--red)',   bg: 'rgba(239,68,68,0.08)',    border: 'rgba(239,68,68,0.15)',   icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
  pptx:   { label: 'PPT',  color: '#d97706',      bg: 'rgba(245,158,11,0.08)',   border: 'rgba(245,158,11,0.15)',  icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg> },
  docx:   { label: 'Word', color: 'var(--blue)',  bg: 'rgba(79,70,229,0.08)',    border: 'rgba(79,70,229,0.15)',   icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg> },
  xlsx:   { label: 'Excel',color: 'var(--green)', bg: 'rgba(16,185,129,0.08)',   border: 'rgba(16,185,129,0.15)',  icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="3" x2="9" y2="21"/></svg> },
  report: { label: 'RPT',  color: 'var(--purple)',bg: 'rgba(147,51,234,0.08)',   border: 'rgba(147,51,234,0.15)',  icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg> },
  txt:    { label: 'TXT',  color: '#6b7280',      bg: 'rgba(107,114,128,0.08)',  border: 'rgba(107,114,128,0.15)', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg> },
};

const ActionBtn = ({ icon, label, onClick }) => (
  <button
    className="btn btn-ghost"
    style={{ padding: '5px 10px', fontSize: '11px', borderRadius: '7px', gap: '4px', background: 'transparent' }}
    onClick={onClick}
    title={label}
  >
    {icon}
    {label}
  </button>
);

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState('all');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/documents');
      const data = await res.json();
      const mapped = data.map(d => ({
        id: d._id,
        name: d.originalName,
        type: d.originalName.split('.').pop() || 'txt',
        agent: 'System', // from metadata if available
        agentColor: '#6366f1',
        size: (d.size / 1024 / 1024).toFixed(2) + ' MB',
        date: new Date(d.createdAt).toLocaleDateString(),
        content: d.content || 'Preview not available for raw file.'
      }));
      setDocuments(mapped);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSimulatedUpload = async () => {
    setIsUploading(true);
    try {
      await fetch('http://localhost:3000/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalName: 'New_Dataset_' + Math.floor(Math.random() * 1000) + '.csv',
          mimetype: 'text/csv',
          size: Math.floor(Math.random() * 5000000) + 100000,
          content: 'id,name,value\n1,test,100\n2,demo,200',
          agent: 'User Upload',
          agentColor: '#10b981'
        })
      });
      await fetchDocuments();
    } catch (e) {
      console.error(e);
    }
    setIsUploading(false);
  };

  const filtered = documents.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.agent.toLowerCase().includes(search.toLowerCase());
    const matchType   = filter === 'all' || d.type === filter;
    return matchSearch && matchType;
  });

  const handleDownload = (doc) => {
    const blob = new Blob([doc.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.name.replace(/\s+/g, '_')}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '28px 32px', fontFamily: 'Inter, sans-serif', animation: 'fadeIn 0.4s ease', maxWidth: '1000px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>Generated Assets</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '4px' }}>Review and download AI-generated files</p>
        </div>
        <button className="btn btn-primary" style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '13px' }} onClick={handleSimulatedUpload} disabled={isUploading}>
          {isUploading ? 'Uploading...' : 'Upload Document'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {['all', ...Object.keys(fileTypes)].map(t => {
            const ft = fileTypes[t];
            return (
              <button key={t} onClick={() => setFilter(t)}
                style={{
                  padding: '6px 14px', borderRadius: '99px',
                  border: `1px solid ${filter === t ? (ft?.color || 'var(--blue)') + '40' : 'var(--border)'}`,
                  background: filter === t ? (ft ? `${ft.color}15` : 'rgba(79,70,229,0.1)') : 'var(--bg-1)',
                  color: filter === t ? (ft?.color || 'var(--blue)') : 'var(--text-2)',
                  fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif', transition: 'all 0.15s ease',
                }}
              >{t === 'all' ? 'All Types' : ft?.label || t}</button>
            );
          })}
        </div>
        <input className="input-dark" style={{ width: '220px' }} placeholder="Search generated assets..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflow: 'hidden', padding: 0 }}>
        {/* Table header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 70px 90px 90px 80px 160px', padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-2)' }}>
          {['Name', 'Type', 'Agent', 'Date', 'Size', 'Actions'].map(h => (
            <span key={h} className="section-label">{h}</span>
          ))}
        </div>

        {filtered.map((doc, i) => {
          const ft = fileTypes[doc.type];
          return (
            <motion.div
              key={doc.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              style={{ display: 'grid', gridTemplateColumns: '2fr 70px 90px 90px 80px 160px', padding: '14px 20px', alignItems: 'center', borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.15s', cursor: 'default' }}
              whileHover={{ background: 'var(--bg-2)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: ft?.bg, border: `1px solid ${ft?.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ft?.color, flexShrink: 0 }}>{ft?.icon}</div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</span>
              </div>

              <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 8px', borderRadius: '99px', background: ft?.bg, color: ft?.color, border: `1px solid ${ft?.border}`, width: 'fit-content' }}>{ft?.label}</span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '20px', height: '20px', borderRadius: '6px', background: `${doc.agentColor}15`, border: `1px solid ${doc.agentColor}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', fontWeight: 800, color: doc.agentColor }}>{doc.agent.slice(0,2).toUpperCase()}</div>
                <span style={{ fontSize: '12px', color: 'var(--text-1)' }}>{doc.agent}</span>
              </div>

              <span style={{ fontSize: '11px', color: 'var(--text-2)' }}>{doc.date}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-2)' }}>{doc.size}</span>

              <div style={{ display: 'flex', gap: '4px' }}>
                <ActionBtn label="Preview" onClick={() => setPreviewDoc(doc)} icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>} />
                <ActionBtn label="Download" onClick={() => handleDownload(doc)} icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>} />
              </div>
            </motion.div>
          );
        })}
        {filtered.length === 0 && <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-3)', fontSize: '13px' }}>No documents match your search.</div>}
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewDoc && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setPreviewDoc(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '600px', maxWidth: '90vw', background: '#fff', borderRadius: '24px', boxShadow: '0 24px 60px rgba(0,0,0,0.2)', overflow: 'hidden' }}
            >
              <div style={{ padding: '24px', borderBottom: '1px solid var(--border-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: fileTypes[previewDoc.type]?.bg, border: `1px solid ${fileTypes[previewDoc.type]?.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: fileTypes[previewDoc.type]?.color }}>{fileTypes[previewDoc.type]?.icon}</div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text)', margin: 0 }}>{previewDoc.name}</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-2)', margin: '2px 0 0 0' }}>Generated by {previewDoc.agent} on {previewDoc.date}</p>
                  </div>
                </div>
                <button onClick={() => setPreviewDoc(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
              <div style={{ padding: '40px', background: 'var(--bg-2)', minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ background: '#fff', padding: '32px', borderRadius: '12px', border: '1px solid var(--border-2)', boxShadow: '0 4px 12px rgba(0,0,0,0.02)', flex: 1, fontFamily: 'monospace', fontSize: '13px', color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {previewDoc.content}
                </div>
              </div>
              <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border-2)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button className="btn btn-outline" style={{ padding: '8px 20px', borderRadius: '8px', fontSize: '13px' }} onClick={() => setPreviewDoc(null)}>Close</button>
                <button className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: '8px', fontSize: '13px' }} onClick={() => handleDownload(previewDoc)}>Download File</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Documents;
