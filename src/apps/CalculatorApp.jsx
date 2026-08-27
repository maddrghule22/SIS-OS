import React, { useState } from 'react';
import { Delete, Equal } from 'lucide-react';

export const CalculatorApp = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');

  const handleNum = (num) => {
    if (display === '0') {
      setDisplay(String(num));
    } else {
      setDisplay(prev => prev + num);
    }
  };

  const handleOp = (op) => {
    setEquation(`${display} ${op} `);
    setDisplay('0');
  };

  const handleEqual = () => {
    try {
      const fullEq = equation + display;
      // Safe math eval replacing x with *
      const sanitized = fullEq.replace(/×/g, '*').replace(/÷/g, '/');
      const result = String(Function(`"use strict"; return (${sanitized})`)());
      setEquation(`${fullEq} =`);
      setDisplay(result);
    } catch (e) {
      setDisplay('Error');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleBackspace = () => {
    if (display.length === 1) setDisplay('0');
    else setDisplay(prev => prev.slice(0, -1));
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#090d16',
        padding: '20px',
        maxWidth: '340px',
        margin: '0 auto'
      }}
    >
      {/* Display Screen */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '20px',
          textAlign: 'right'
        }}
      >
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', height: '20px' }}>
          {equation}
        </div>
        <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--accent-color)', overflowX: 'auto' }}>
          {display}
        </div>
      </div>

      {/* Calculator Buttons Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', flex: 1 }}>
        <button className="calc-btn op" onClick={handleClear}>AC</button>
        <button className="calc-btn op" onClick={handleBackspace}><Delete size={18} /></button>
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

      <style>{`
        .calc-btn {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          border-radius: var(--radius-md);
          font-size: 18px;
          font-weight: 600;
          cursor: pointer;
          transition: background var(--transition-fast);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .calc-btn:hover { background: rgba(255, 255, 255, 0.18); }
        .calc-btn.op { color: var(--accent-color); background: rgba(0, 242, 254, 0.1); }
        .calc-btn.equal { background: var(--accent-color); color: #000; font-weight: bold; }
      `}</style>
    </div>
  );
};
