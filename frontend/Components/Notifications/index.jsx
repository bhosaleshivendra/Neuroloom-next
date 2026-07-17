import { useState } from 'react';
import { motion } from 'framer-motion';

const notifs = [
  { id: 1, type: 'success', title: 'Workflow Completed',      body: 'Q3 Market Analysis by Aria is ready.',          time: '2 min ago',  read: false, color: 'var(--green)' },
  { id: 2, type: 'info',    title: 'Agent Status Update',     body: 'Nova is now idle and ready for a new task.',    time: '18 min ago', read: false, color: 'var(--blue)' },
  { id: 3, type: 'warning', title: 'Token Limit Approaching', body: 'You\'ve used 85% of your monthly tokens.',      time: '1 hr ago',   read: false, color: 'var(--amber)' },
  { id: 4, type: 'success', title: 'Plugin Enabled',          body: 'HR Suite plugin activated by workspace admin.', time: '3 hr ago',   read: true,  color: 'var(--purple)' },
  { id: 5, type: 'info',    title: 'Document Generated',      body: 'Leon exported Monthly Finance Summary (XLSX).', time: '5 hr ago',   read: true,  color: 'var(--green)' },
  { id: 6, type: 'success', title: 'Workflow Completed',      body: 'Employee Onboarding completed successfully.',   time: '7 hr ago',   read: true,  color: 'var(--green)' },
  { id: 7, type: 'info',    title: 'Agent Hired',             body: 'Leon — Finance Analyst added to workforce.',   time: '1 day ago',  read: true,  color: 'var(--blue)' },
  { id: 8, type: 'warning', title: 'API Key Expiring',        body: 'Your OpenAI key expires in 7 days.',           time: '2 days ago', read: true,  color: 'var(--amber)' },
];

const typeIcon = {
  success: '✓', info: '◉', warning: '⚠',
};

const Notifications = () => {
  const [items, setItems] = useState(notifs);
  const unread = items.filter(n => !n.read).length;

  const markAllRead = () => setItems(prev => prev.map(n => ({ ...n, read: true })));
  const markRead    = (id) => setItems(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  return (
    <div style={{ padding: '28px 32px', fontFamily: 'Inter, sans-serif', animation: 'fadeIn 0.4s ease', maxWidth: '760px', margin: '0 auto' }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>Notifications</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '4px' }}>
            {unread > 0
              ? <><span style={{ color: 'var(--blue)', fontWeight: 600 }}>{unread} unread</span>&nbsp;·&nbsp;{items.length} total</>
              : `${items.length} notifications — all read`}
          </p>
        </div>
        {unread > 0 && (
          <button className="btn btn-ghost" style={{ fontSize: '12px', borderRadius: '10px' }} onClick={markAllRead}>
            Mark all read
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {items.map((n, i) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
            onClick={() => markRead(n.id)}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: '16px',
              padding: '16px 20px', borderRadius: '16px',
              background: n.read ? 'var(--surface-1)' : 'var(--bg-1)',
              border: `1px solid ${n.read ? 'var(--border)' : 'var(--blue-2)'}`,
              boxShadow: n.read ? 'var(--shadow-sm)' : 'var(--shadow-md)',
              cursor: n.read ? 'default' : 'pointer',
              transition: 'all 0.2s ease',
            }}
            whileHover={{ transform: n.read ? 'none' : 'translateY(-2px)', boxShadow: n.read ? 'var(--shadow-sm)' : 'var(--shadow-lg)' }}
          >
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px',
              background: n.read ? 'var(--bg-2)' : `${n.color}15`,
              border: `1px solid ${n.read ? 'var(--border)' : n.color + '30'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px', color: n.color, flexShrink: 0,
            }}>
              {typeIcon[n.type]}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '14px', fontWeight: n.read ? 600 : 700, color: 'var(--text)' }}>{n.title}</span>
                {!n.read && (
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0, background: 'var(--blue)' }} />
                )}
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.5, margin: 0 }}>{n.body}</p>
            </div>

            <span style={{ fontSize: '11px', color: 'var(--text-3)', flexShrink: 0, marginTop: '3px', whiteSpace: 'nowrap' }}>{n.time}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
