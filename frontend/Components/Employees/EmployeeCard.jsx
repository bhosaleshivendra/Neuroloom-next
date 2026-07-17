import "./index.css";
import { useState } from "react";

const skillColors = ['#4F46E5', '#0891B2', '#059669', '#7C3AED', '#B45309'];

export default function EmployeeCard({ employee }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{ position: 'relative', fontFamily: 'Inter, sans-serif' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{
        background: hovered ? '#F9FAFB' : '#fff',
        border: `1px solid ${hovered ? '#C7D2FE' : '#E5E7EB'}`,
        borderRadius: '14px',
        padding: '18px 14px',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: hovered ? '0 6px 20px rgba(79,70,229,0.1)' : '0 1px 3px rgba(0,0,0,0.05)',
        position: 'relative',
      }}>
        {/* Online dot */}
        <div style={{
          position: 'absolute', top: '12px', right: '12px',
          width: '7px', height: '7px', borderRadius: '50%',
          background: '#10B981',
          boxShadow: '0 0 0 2px #fff',
        }} />

        {/* Avatar */}
        <div style={{
          width: '70px', height: '70px', borderRadius: '14px',
          background: hovered ? '#EEF2FF' : '#F5F7FF',
          border: `1px solid ${hovered ? '#C7D2FE' : '#E0E7FF'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '8px', transition: 'all 0.2s ease',
        }}>
          <img src={employee.image} alt={employee.name}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>

        <p style={{
          marginTop: '12px', fontSize: '13px', fontWeight: 700,
          color: '#111827', textAlign: 'center',
        }}>
          {employee.name}
        </p>

        <p style={{
          marginTop: '3px', fontSize: '11px', color: '#9CA3AF',
          textAlign: 'center', lineHeight: 1.4,
        }}>
          {employee.role}
        </p>
      </div>

      {/* Hover popup */}
      {hovered && (
        <div style={{
          position: 'absolute', zIndex: 9999,
          top: 'calc(100% + 8px)', left: '50%',
          transform: 'translateX(-50%)',
          width: '220px',
          background: '#fff',
          border: '1px solid #E5E7EB',
          borderRadius: '14px', padding: '16px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
          animation: 'fadeUp 0.2s ease',
        }}>
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <p style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>{employee.name}</p>
            <p style={{ fontSize: '11px', color: '#4F46E5', marginTop: '2px', fontWeight: 500 }}>{employee.role}</p>
            <p style={{ fontSize: '11px', color: '#9CA3AF' }}>{employee.department}</p>
          </div>

          {employee.description && (
            <p style={{
              fontSize: '11px', color: '#6B7280', lineHeight: 1.6,
              borderTop: '1px solid #F3F4F6',
              paddingTop: '10px', marginBottom: '10px',
            }}>
              {employee.description}
            </p>
          )}

          {employee.skills?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {employee.skills.map((s, i) => (
                <span key={i} style={{
                  padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: 600,
                  background: `${skillColors[i % skillColors.length]}12`,
                  color: skillColors[i % skillColors.length],
                }}>
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}