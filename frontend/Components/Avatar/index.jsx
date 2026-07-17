import { motion } from "framer-motion";
import { useState } from "react";
import prime from "../../src/assets/autobots/prime.png";

const Avatar = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div style={{ position: 'fixed', bottom: '28px', right: '28px', zIndex: 40 }}>
      {/* Tooltip */}
      <motion.div
        initial={false}
        animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 6, scale: hovered ? 1 : 0.95 }}
        transition={{ duration: 0.2 }}
        style={{
          position: 'absolute', bottom: '90px', right: '0',
          background: 'rgba(13, 21, 38, 0.98)',
          border: '1px solid rgba(99,102,241,0.35)',
          borderRadius: '14px', padding: '12px 16px',
          pointerEvents: 'none', whiteSpace: 'nowrap',
          fontFamily: 'Inter, sans-serif',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}
      >
        <p style={{ fontSize: '13px', fontWeight: 700, color: '#F1F5F9' }}>Prime</p>
        <p style={{ fontSize: '11px', color: '#818CF8', marginTop: '2px' }}>AI Executive Assistant</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px' }}>
          <div style={{
            width: '5px', height: '5px', borderRadius: '50%',
            background: '#10B981', boxShadow: '0 0 5px rgba(16,185,129,0.8)',
          }} />
          <span style={{ fontSize: '10px', color: '#34D399', fontWeight: 600 }}>Online · Ready</span>
        </div>
      </motion.div>

      {/* Outer glow ring */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.15, 0.5] }}
        transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
        style={{
          position: 'absolute', inset: '-8px', borderRadius: '50%',
          background: 'conic-gradient(from 0deg, #6366F1, #8B5CF6, #06B6D4, #6366F1)',
          opacity: 0.3, zIndex: -1,
          filter: 'blur(6px)',
        }}
      />

      {/* Main Button */}
      <motion.button
        onClick={onClick}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.94 }}
        style={{
          width: '72px', height: '72px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))',
          border: '2px solid rgba(99,102,241,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          padding: '10px',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 8px 32px rgba(99,102,241,0.4), 0 0 0 1px rgba(99,102,241,0.2)',
          position: 'relative',
        }}
      >
        <img
          src={prime}
          alt="Prime AI Assistant"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />

        {/* Online indicator */}
        <div style={{
          position: 'absolute', bottom: '3px', right: '3px',
          width: '14px', height: '14px', borderRadius: '50%',
          background: '#10B981',
          border: '2px solid rgba(7, 11, 20, 0.9)',
          boxShadow: '0 0 8px rgba(16,185,129,0.8)',
          animation: 'pulse-glow 2s infinite',
        }} />
      </motion.button>
    </div>
  );
};

export default Avatar;