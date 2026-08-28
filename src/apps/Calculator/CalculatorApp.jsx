import React, { useState, useEffect } from 'react';
import { Delete, History, RotateCcw } from 'lucide-react';

/**
 * Safe Math Tokenizer & Evaluator (No unsafe eval)
 */
function safeEvaluate(expression) {
  // Replace symbols
  const cleaned = expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/%/g, '/100')
    .replace(/\s+/g, '');

  // Strict character allowlist
  if (!/^[\d+\-*/.()]+$/.test(cleaned)) {
    throw new Error('Invalid characters');
  }

  // Tokenize
  const tokens = cleaned.match(/(\d+\.?\d*|[+\-*/()])/g);
  if (!tokens) throw new Error('No tokens');

  // Simple Shunting-yard algorithm
  const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };
  const outputQueue = [];
  const operatorStack = [];

  for (const token of tokens) {
    if (!isNaN(parseFloat(token))) {
      outputQueue.push(parseFloat(token));
    } else if ('+-*/'.includes(token)) {
      while (
        operatorStack.length &&
        operatorStack[operatorStack.length - 1] !== '(' &&
        precedence[operatorStack[operatorStack.length - 1]] >= precedence[token]
      ) {
        outputQueue.push(operatorStack.pop());
      }
      operatorStack.push(token);
    } else if (token === '(') {
      operatorStack.push(token);
    } else if (token === ')') {
      while (operatorStack.length && operatorStack[operatorStack.length - 1] !== '(') {
        outputQueue.push(operatorStack.pop());
      }
      operatorStack.pop(); // discard '('
    }
  }

  while (operatorStack.length) {
    outputQueue.push(operatorStack.pop());
  }

  // RPN Evaluator
  const evalStack = [];
  for (const item of outputQueue) {
    if (typeof item === 'number') {
      evalStack.push(item);
    } else {
      const b = evalStack.pop();
      const a = evalStack.pop();
      if (a === undefined || b === undefined) throw new Error('Malformed expression');
      switch (item) {
        case '+': evalStack.push(a + b); break;
        case '-': evalStack.push(a - b); break;
        case '*': evalStack.push(a * b); break;
        case '/': 
          if (b === 0) throw new Error('Division by zero');
          evalStack.push(a / b); 
          break;
      }
    }
  }

  if (evalStack.length !== 1 || isNaN(evalStack[0])) throw new Error('Evaluation error');
  return Number(evalStack[0].toFixed(8)).toString();
}

export const CalculatorApp = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleInput = (val) => {
    if (display === '0' || display === 'Error') {
      setDisplay(val);
    } else {
      setDisplay(prev => prev + val);
    }
  };

  const handleOp = (op) => {
    if (display === 'Error') return;
    setEquation(`${display} ${op} `);
    setDisplay('0');
  };

  const handleEqual = () => {
    try {
      const full = equation ? `${equation} ${display}` : display;
      const res = safeEvaluate(full);
      setHistory(prev => [{ eq: full, res }, ...prev.slice(0, 20)]);
      setEquation(`${full} =`);
      setDisplay(res);
    } catch (_) {
      setDisplay('Error');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleBackspace = () => {
    if (display.length <= 1 || display === 'Error') {
      setDisplay('0');
    } else {
      setDisplay(prev => prev.slice(0, -1));
    }
  };

  // Keyboard support
  useEffect(() => {
    const onKey = (e) => {
      if (e.key >= '0' && e.key <= '9') handleInput(e.key);
      if (e.key === '.') handleInput('.');
      if (e.key === '+') handleOp('+');
      if (e.key === '-') handleOp('-');
      if (e.key === '*') handleOp('×');
      if (e.key === '/') { e.preventDefault(); handleOp('÷'); }
      if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); handleEqual(); }
      if (e.key === 'Backspace') handleBackspace();
      if (e.key === 'Escape') handleClear();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [display, equation]);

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
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
            <span>History Log</span>
            <button onClick={() => setHistory([])} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '10px' }}>Clear</button>
          </div>
          {history.map((h, i) => (
            <div
              key={i}
              onClick={() => { setDisplay(h.res); setEquation(''); setShowHistory(false); }}
              style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '12px', cursor: 'pointer' }}
            >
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
          <button className="calc-btn op" onClick={() => handleInput('(')}>(</button>
          <button className="calc-btn op" onClick={() => handleInput(')')}>)</button>
          <button className="calc-btn op" onClick={() => handleOp('÷')}>÷</button>

          <button className="calc-btn" onClick={() => handleInput('7')}>7</button>
          <button className="calc-btn" onClick={() => handleInput('8')}>8</button>
          <button className="calc-btn" onClick={() => handleInput('9')}>9</button>
          <button className="calc-btn op" onClick={() => handleOp('×')}>×</button>

          <button className="calc-btn" onClick={() => handleInput('4')}>4</button>
          <button className="calc-btn" onClick={() => handleInput('5')}>5</button>
          <button className="calc-btn" onClick={() => handleInput('6')}>6</button>
          <button className="calc-btn op" onClick={() => handleOp('-')}>-</button>

          <button className="calc-btn" onClick={() => handleInput('1')}>1</button>
          <button className="calc-btn" onClick={() => handleInput('2')}>2</button>
          <button className="calc-btn" onClick={() => handleInput('3')}>3</button>
          <button className="calc-btn op" onClick={() => handleOp('+')}>+</button>

          <button className="calc-btn" onClick={() => handleInput('0')}>0</button>
          <button className="calc-btn" onClick={() => handleInput('.')}>.</button>
          <button className="calc-btn op" onClick={handleBackspace}><Delete size={16} /></button>
          <button className="calc-btn equal" onClick={handleEqual}>=</button>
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
