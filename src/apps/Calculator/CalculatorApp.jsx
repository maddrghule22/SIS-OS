import React, { useState } from 'react';
import { Delete, History } from 'lucide-react';

export const CalculatorApp = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleNum = (num) => {
    if (display === '0') setDisplay(String(num));
    else setDisplay(prev => prev + num);
  };

  const handleOp = (op) => {
    setEquation(`${display} ${op} `);
    setDisplay('0');
  };

  const handleEqual = () => {
    try {
      const fullEq = equation + display;
      const sanitized = fullEq.replace(/×/g, '*').replace(/÷/g, '/');
      const result = String(Function(`"use strict"; return (${sanitized})`)());
      
      setHistory(prev => [{ eq: fullEq, res: result }, ...prev.slice(0, 15)]);
      setEquation(`${fullEq} =`);
      setDisplay(result);
    } catch (_) {
      setDisplay('Error');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleBackspace = () => {
    if (display.length <= 1) setDisplay('0');
    else setDisplay(prev => prev.slice(0, -1));
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#070a12',
        padding: '16px',
        maxWidth: '360px',
        margin: '0 auto',
        gap: '12px'
      }}
    >
      {/* Screen */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-md)',
          padding: '14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          position: 'relative'
        }}
      >
        <button
          onClick={() => setShowHistory(!showHistory)}
          style={{
            position: 'absolute',
            left: 10,
            top: 10,
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer'
          }}
          title="Toggle Calculation History"
        >
          <History size={15} />
        </button>

        <div style={{ fontSize: '12px', color: 'var(--text-muted)', minHeight: '18px' }}>
          {equation}
        </div>
        <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--accent-color)', overflowX: 'auto', maxWidth: '100%' }}>
          {display}
        </div>
      </div>

      {/* History Drawer */}
      {showHistory ? (
        <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', borderRadius: 'var(--radius-md)', padding: '10px', overflowY: 'auto' }}>
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '8px' }}>History Log</div>
          {history.map((h, i) => (
            <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '12px' }}>
              <div style={{ color: 'var(--text-muted)' }}>{h.eq}</div>
              <div style={{ fontWeight: 'bold', color: 'var(--accent-color)' }}>= {h.res}</div>
            </div>
          ))}
          {history.length === 0 && <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', paddingTop: '20px' }}>No history yet</div>}
        </div>
      ) : (
        /* Buttons Grid */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', flex: 1 }}>
          <button className="calc-btn op" onClick={handleClear}>AC</button>
          <button className="calc-btn op" onClick={handleBackspace}><Delete size={16} /></button>
          <button className="calc-btn op" onClick={() => handleOp('÷')}>÷</button>
          <button className="calc-btn op" onClick={() => handleOp('×')}>×</button>

          <button className="calc-btn" onClick={() => handleNum('7')}>7</button>
          <button className="calc-btn" onClick={() => handleNum('8')}>8</button>
          <button className="calc-btn" onClick={() => handleNum('9')}>9</button>
          <button className="calc-btn op" onClick={() => handleOp('-')}>-</button>

          <button className="calc-btn" onClick={() => handleNum('4')}>4</button>
          <button className="calc-btn" onClick={() => handleNum('5')}>5</button>
          <button className="calc-btn" onClick={() => handleNum('6')}>6</button>
          <button className="calc-btn op" onClick={() => handleOp('+')}>+</button>

          <button className="calc-btn" onClick={() => handleNum('1')}>1</button>
          <button className="calc-btn" onClick={() => handleNum('2')}>2</button>
          <button className="calc-btn" onClick={() => handleNum('3')}>3</button>
          <button className="calc-btn equal" style={{ gridRow: 'span 2' }} onClick={handleEqual}>=</button>

          <button className="calc-btn" style={{ gridColumn: 'span 2' }} onClick={() => handleNum('0')}>0</button>
          <button className="calc-btn" onClick={() => handleNum('.')}>.</button>
        </div>
      )}

      <style>{`
        .calc-btn {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          border-radius: var(--radius-sm);
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.15s ease;
        }
        .calc-btn:hover { background: rgba(255, 255, 255, 0.14); }
        .calc-btn.op { color: var(--accent-color); background: rgba(0, 242, 254, 0.08); }
        .calc-btn.equal { background: var(--accent-color); color: #000; font-weight: bold; }
      `}</style>
    </div>
  );
};
