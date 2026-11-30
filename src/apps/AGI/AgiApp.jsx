import React, { useState, useEffect, useRef } from 'react';
import { agiService } from '../../services/agiService.js';
import { useDesktop } from '../../desktop/desktopStore.jsx';
import { Sparkles, Send, Trash2, Zap, ExternalLink, Sliders, X } from 'lucide-react';

const QUICK_PROMPTS = [
  'Diagnose system health',
  'Auto-heal system',
  'Scan for viruses',
  'Optimize performance',
  'List containers',
  'Open DOOM'
];

export const AgiApp = () => {
  const { openWindow } = useDesktop();
  const [messages, setMessages] = useState(() => agiService.getHistory());
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [analysis, setAnalysis] = useState(() => agiService.analyzeSystem());
  const [showConfig, setShowConfig] = useState(false);
  const [llmCfg, setLlmCfg] = useState(() => agiService.getLLMConfig());
  const [apiKeyInput, setApiKeyInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    const unsub = agiService.subscribe((hist) => {
      setMessages(hist);
      setAnalysis(agiService.analyzeSystem());
      setLlmCfg(agiService.getLLMConfig());
    });
    return unsub;
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (promptText = null) => {
    const text = (promptText ?? input).trim();
    if (!text || thinking) return;
    if (promptText === null) setInput('');
    setThinking(true);
    try {
      const reply = await agiService.processPrompt(text);
      if (reply.launchAppId) {
        openWindow(reply.launchAppId);
      }
    } finally {
      setThinking(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#090d16', color: '#f8fafc', fontFamily: 'var(--font-sans, sans-serif)' }}>
      {/* Header */}
      <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'linear-gradient(90deg, rgba(168,85,247,0.16), rgba(56,189,248,0.12))', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'linear-gradient(135deg, #a855f7, #38bdf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(168,85,247,0.4)' }}>
            <Sparkles size={17} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '14px' }}>SIS AGI Core</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Autonomous OS Reasoning & Subsystem Controller</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '11px', background: 'rgba(40,200,64,0.15)', color: '#86efac', padding: '4px 10px', borderRadius: '12px', border: '1px solid rgba(40,200,64,0.3)', fontWeight: 600 }}>
            Readiness: {analysis.score}/100
          </span>
          <button
            onClick={() => setShowConfig(true)}
            title="Configure LLM Bridge"
            style={{ background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: '6px', color: '#cbd5e1', padding: '6px', cursor: 'pointer' }}
          >
            <Sliders size={14} />
          </button>
          <button
            onClick={() => agiService.clearHistory()}
            title="Clear Memory"
            style={{ background: 'rgba(255,255,255,0.07)', border: 'none', borderRadius: '6px', color: '#cbd5e1', padding: '6px', cursor: 'pointer' }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Quick Prompts */}
      <div style={{ padding: '8px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '6px', overflowX: 'auto' }}>
        {QUICK_PROMPTS.map(qp => (
          <button
            key={qp}
            onClick={() => handleSend(qp)}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '14px',
              color: '#e2e8f0',
              padding: '4px 10px',
              fontSize: '11px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Zap size={11} color="#a855f7" /> {qp}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.map(msg => {
          const isUser = msg.role === 'user';
          return (
            <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '85%',
                padding: '10px 14px',
                borderRadius: isUser ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                background: isUser ? 'linear-gradient(135deg, #0284c7, #6366f1)' : 'rgba(30, 41, 59, 0.75)',
                border: isUser ? 'none' : '1px solid rgba(255,255,255,0.1)',
                fontSize: '13px',
                lineHeight: '1.5',
                whiteSpace: 'pre-wrap'
              }}>
                {msg.text}

                {msg.traces && msg.traces.length > 0 && (
                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {msg.traces.map((t, idx) => (
                      <span key={idx} style={{ fontSize: '10px', fontFamily: 'monospace', background: 'rgba(0,0,0,0.35)', color: t.status === 'ok' ? '#38bdf8' : '#fca5a5', padding: '2px 7px', borderRadius: '4px', border: '1px solid rgba(56,189,248,0.2)' }}>
                        ⚡ {t.tool}
                      </span>
                    ))}
                  </div>
                )}

                {msg.launchAppId && (
                  <button
                    onClick={() => openWindow(msg.launchAppId)}
                    style={{ marginTop: '8px', background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', borderRadius: '6px', color: '#86efac', padding: '4px 10px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <ExternalLink size={11} /> Focus {msg.launchAppId}
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15,23,42,0.7)', display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
          placeholder="Ask SIS AGI to diagnose health, scan for viruses, launch apps, or manage services..."
          style={{ flex: 1, padding: '10px 14px', background: '#05070d', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '10px', color: '#fff', fontSize: '13px', outline: 'none' }}
        />
        <button
          onClick={() => handleSend()}
          disabled={thinking}
          style={{ padding: '0 16px', background: 'linear-gradient(135deg, #a855f7, #38bdf8)', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Send size={15} /> {thinking ? '...' : 'Ask'}
        </button>
      </div>

      {/* LLM Bridge Configuration Modal */}
      {showConfig && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ width: '400px', background: '#0f172a', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: '14px' }}>AGI Brain & LLM Bridge</span>
              <button onClick={() => setShowConfig(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Inference Provider</label>
                <select value={llmCfg.provider} onChange={e => setLlmCfg({ ...llmCfg, provider: e.target.value })} style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }}>
                  <option value="local-os">Local Autonomous OS Engine (Offline)</option>
                  <option value="gemini">Google Gemini API</option>
                  <option value="openai">OpenAI Compatible API</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Model ID</label>
                <input type="text" value={llmCfg.model} onChange={e => setLlmCfg({ ...llmCfg, model: e.target.value })} style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
              </div>
              {llmCfg.provider !== 'local-os' && (
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>API Key (stored in Keychain Vault)</label>
                  <input type="password" value={apiKeyInput} onChange={e => setApiKeyInput(e.target.value)} placeholder={llmCfg.hasKey ? '•••••••• (Saved in Vault)' : 'Paste API key'} style={{ width: '100%', padding: '8px', background: '#05070d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px' }} />
                </div>
              )}
            </div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setShowConfig(false)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button
                onClick={() => {
                  agiService.configureLLM({ provider: llmCfg.provider, model: llmCfg.model, apiKey: apiKeyInput });
                  setApiKeyInput('');
                  setShowConfig(false);
                }}
                style={{ padding: '6px 16px', background: '#a855f7', border: 'none', borderRadius: '6px', color: '#fff', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
              >
                Save Config
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgiApp;
