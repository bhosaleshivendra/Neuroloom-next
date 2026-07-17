import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import autobots from "../../src/data/autobots.js";
import { X, BriefcaseBusiness, Building2, Sparkles, Check } from "lucide-react";

const skillColors = ['#6366F1', '#06B6D4', '#10B981', '#8B5CF6', '#F59E0B', '#F43F5E'];

export default function HireAutobotModal({ employees, hireAutobot, close }) {
  const available = autobots.filter(
    (bot) => bot.availableForHire && !employees.some((emp) => emp.originalId === bot.id)
  );

  const [selectedBot, setSelectedBot] = useState(null);
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");

  const selectBot = (bot) => {
    setSelectedBot(bot);
    setName(bot.name);
    setDepartment(bot.department);
  };

  const handleHire = () => {
    if (!selectedBot) return;
    hireAutobot({
      id: Date.now(),
      originalId: selectedBot.id,
      name,
      image: selectedBot.image,
      role: selectedBot.role,
      department,
      description: selectedBot.description,
      skills: selectedBot.skills,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(12px)',
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        padding: '24px', zIndex: 50,
        fontFamily: 'Inter, sans-serif',
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        style={{
          background: 'rgba(13, 21, 38, 0.98)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '24px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(99,102,241,0.1)',
          width: '900px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Top gradient line */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
          background: 'linear-gradient(90deg, transparent, #6366F1, #8B5CF6, #06B6D4, transparent)',
        }} />

        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '24px 28px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '10px',
                background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#818CF8',
              }}>
                <Sparkles size={18} />
              </div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#F1F5F9', letterSpacing: '-0.4px' }}>
                Hire Autobot
              </h1>
            </div>
            <p style={{ color: '#64748B', marginTop: '6px', fontSize: '13px' }}>
              Choose an AI employee and deploy them to your workforce.
            </p>
          </div>
          <button
            onClick={close}
            style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#94A3B8', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.15)'; e.currentTarget.style.color = '#F87171'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#94A3B8'; }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ overflowY: 'auto', padding: '28px', flex: 1 }}>

          {available.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0' }}>
              <div style={{
                width: '64px', height: '64px', borderRadius: '18px',
                background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#818CF8', marginBottom: '20px',
                boxShadow: '0 0 30px rgba(99,102,241,0.2)',
              }}>
                <Sparkles size={28} />
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#F1F5F9' }}>All Autobots Deployed</h2>
              <p style={{ color: '#64748B', marginTop: '8px', fontSize: '14px' }}>
                Your full AI workforce is active. More autobots coming soon.
              </p>
            </div>
          ) : (
            <>
              {/* Bot Selection */}
              <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#F1F5F9', marginBottom: '16px' }}>
                Available Autobots
              </h2>
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px',
                marginBottom: '28px',
              }}>
                {available.map((bot) => {
                  const isSelected = selectedBot?.id === bot.id;
                  return (
                    <div
                      key={bot.id}
                      onClick={() => selectBot(bot)}
                      style={{
                        background: isSelected
                          ? 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.12))'
                          : 'rgba(255,255,255,0.03)',
                        border: isSelected
                          ? '1px solid rgba(99,102,241,0.5)'
                          : '1px solid rgba(255,255,255,0.07)',
                        borderRadius: '16px',
                        padding: '18px 14px',
                        cursor: 'pointer',
                        transition: 'all 0.25s ease',
                        position: 'relative',
                        transform: isSelected ? 'translateY(-2px)' : 'translateY(0)',
                        boxShadow: isSelected ? '0 8px 25px rgba(99,102,241,0.2)' : 'none',
                      }}
                      onMouseEnter={e => {
                        if (!isSelected) {
                          e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                          e.currentTarget.style.borderColor = 'rgba(99,102,241,0.25)';
                          e.currentTarget.style.transform = 'translateY(-2px)';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isSelected) {
                          e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }
                      }}
                    >
                      {isSelected && (
                        <div style={{
                          position: 'absolute', top: '10px', right: '10px',
                          width: '20px', height: '20px', borderRadius: '50%',
                          background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <Check size={12} color="white" />
                        </div>
                      )}

                      <div style={{
                        width: '64px', height: '64px', margin: '0 auto',
                        borderRadius: '14px',
                        background: isSelected ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.08)',
                        border: isSelected ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(99,102,241,0.12)',
                        padding: '8px',
                        transition: 'all 0.2s ease',
                      }}>
                        <img src={bot.image} alt={bot.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </div>

                      <h3 style={{
                        textAlign: 'center', fontWeight: 700, marginTop: '12px',
                        color: isSelected ? '#F1F5F9' : '#94A3B8',
                        fontSize: '14px', transition: 'color 0.2s ease',
                      }}>
                        {bot.name}
                      </h3>
                      <p style={{
                        textAlign: 'center', fontSize: '11px', color: '#64748B', marginTop: '4px',
                      }}>
                        {bot.role}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Customization */}
              <AnimatePresence>
                {selectedBot && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      borderTop: '1px solid rgba(255,255,255,0.07)',
                      paddingTop: '24px',
                    }}
                  >
                    {/* Preview */}
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '16px',
                      background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.07))',
                      border: '1px solid rgba(99,102,241,0.2)',
                      borderRadius: '16px', padding: '18px', marginBottom: '24px',
                    }}>
                      <div style={{
                        width: '64px', height: '64px', borderRadius: '14px',
                        background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
                        padding: '8px', flexShrink: 0,
                        boxShadow: '0 0 20px rgba(99,102,241,0.2)',
                      }}>
                        <img src={selectedBot.image} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </div>
                      <div>
                        <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#F1F5F9' }}>{name}</h2>
                        <p style={{ color: '#818CF8', fontSize: '13px', marginTop: '2px' }}>{selectedBot.role}</p>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                          {selectedBot.skills?.slice(0, 3).map((skill, i) => (
                            <span key={i} style={{
                              padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: 600,
                              background: `${skillColors[i % skillColors.length]}18`,
                              border: `1px solid ${skillColors[i % skillColors.length]}30`,
                              color: skillColors[i % skillColors.length],
                            }}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                      {/* Name */}
                      <div>
                        <label style={{ fontSize: '13px', fontWeight: 600, color: '#CBD5E1', display: 'block', marginBottom: '8px' }}>
                          Employee Name
                        </label>
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="input-dark"
                        />
                      </div>

                      {/* Department */}
                      <div>
                        <label style={{ fontSize: '13px', fontWeight: 600, color: '#CBD5E1', display: 'block', marginBottom: '8px' }}>
                          Department
                        </label>
                        <select
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="input-dark"
                          style={{ cursor: 'pointer' }}
                        >
                          {['Engineering', 'Marketing', 'Security', 'Design', 'Support', 'Human Resources', 'Sales'].map(d => (
                            <option key={d} value={d} style={{ background: '#0D1526' }}>{d}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Hire Button */}
                    <motion.button
                      whileHover={{ scale: 1.01, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleHire}
                      style={{
                        width: '100%',
                        background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                        color: 'white', border: 'none',
                        padding: '14px',
                        borderRadius: '12px',
                        fontWeight: 700, fontSize: '15px', fontFamily: 'Inter, sans-serif',
                        cursor: 'pointer',
                        boxShadow: '0 6px 25px rgba(99,102,241,0.45)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                      }}
                    >
                      <Sparkles size={17} />
                      Deploy {name}
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}