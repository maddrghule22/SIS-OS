import React, { useState } from 'react';
import { fsService } from '../../services/fsService.js';
import { eventBus } from '../../services/eventBus.js';
import {
  Gauge,
  Play,
  Cpu,
  HardDrive,
  Activity,
  CheckCircle2,
  Zap,
  BarChart2,
  RefreshCw
} from 'lucide-react';

export const BenchmarkApp = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(null);
  const [results, setResults] = useState(null);

  const runBenchmark = async () => {
    setIsRunning(true);
    setResults(null);

    // 1. CPU Sieve & Matrix Math
    setCurrentStep('Benchmarking CPU Arithmetic & Prime Sieve...');
    await new Promise(r => setTimeout(r, 60));
    const cpuStart = performance.now();
    let primeCount = 0;
    const limit = 80000;
    const sieve = new Uint8Array(limit);
    for (let p = 2; p * p < limit; p++) {
      if (sieve[p] === 0) {
        for (let i = p * p; i < limit; i += p) sieve[i] = 1;
      }
    }
    for (let i = 2; i < limit; i++) {
      if (sieve[i] === 0) primeCount++;
    }
    // Matrix trigonometry multiplication
    let sum = 0;
    for (let i = 0; i < 50000; i++) {
      sum += Math.sin(i) * Math.cos(i);
    }
    const cpuTime = Math.max(1, performance.now() - cpuStart);
    const cpuScore = Math.round((1000 / cpuTime) * 350);

    // 2. Memory Bandwidth & Buffer Allocation
    setCurrentStep('Benchmarking Memory Bandwidth & Array Buffer Throughput...');
    await new Promise(r => setTimeout(r, 60));
    const memStart = performance.now();
    const bufferSize = 4 * 1024 * 1024; // 4MB buffer
    for (let round = 0; round < 6; round++) {
      const arr = new Float64Array(bufferSize / 8);
      for (let j = 0; j < arr.length; j += 16) {
        arr[j] = j * 1.5;
      }
    }
    const memTime = Math.max(1, performance.now() - memStart);
    const memThroughputMB = Number(((24 / (memTime / 1000))).toFixed(1));
    const memScore = Math.round(memThroughputMB * 25);

    // 3. VFS Filesystem I/O
    setCurrentStep('Benchmarking Virtual Filesystem Read/Write IOPS...');
    await new Promise(r => setTimeout(r, 60));
    const fsStart = performance.now();
    const tmpPath = '/home/user/Documents/.benchmark_temp.bin';
    const chunk = 'X'.repeat(4096); // 4KB chunk
    let ioOps = 0;
    try {
      for (let i = 0; i < 30; i++) {
        await fsService.writeFile(tmpPath, chunk + i);
        await fsService.readFile(tmpPath);
        ioOps += 2;
      }
      await fsService.delete(tmpPath, false);
    } catch (_) {}
    const fsTime = Math.max(1, performance.now() - fsStart);
    const fsIops = Math.round((ioOps / (fsTime / 1000)));
    const fsScore = Math.round(fsIops * 12);

    // 4. Event Bus IPC Latency
    setCurrentStep('Benchmarking IPC & Event Subsystem Dispatch Latency...');
    await new Promise(r => setTimeout(r, 60));
    const pingStart = performance.now();
    let pings = 0;
    const unsub = eventBus.on('bench:ping', () => { pings++; });
    for (let k = 0; k < 1000; k++) {
      eventBus.emit('bench:ping', { k });
    }
    unsub();
    const pingTime = Math.max(0.1, performance.now() - pingStart);
    const avgLatencyUs = Number(((pingTime / 1000) * 1000).toFixed(2));
    const ipcScore = Math.round(Math.max(10, 1000 - avgLatencyUs * 10));

    // Calculate total weighted score
    const totalScore = Math.round(cpuScore * 0.35 + memScore * 0.25 + fsScore * 0.25 + ipcScore * 0.15);

    setCurrentStep(null);
    setIsRunning(false);
    setResults({
      cpu: { timeMs: cpuTime.toFixed(1), score: cpuScore, label: `${(cpuScore * 12).toLocaleString()} Ops/sec` },
      mem: { timeMs: memTime.toFixed(1), throughput: `${memThroughputMB} MB/s`, score: memScore },
      fs: { timeMs: fsTime.toFixed(1), iops: `${fsIops} IOPS`, score: fsScore },
      ipc: { latency: `${avgLatencyUs} µs`, score: ipcScore },
      totalScore,
      timestamp: new Date().toLocaleTimeString()
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070a12', color: 'var(--text-main)', fontFamily: 'var(--font-sans)', padding: '20px', gap: '16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Gauge size={20} color="#f59e0b" />
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold' }}>Hardware & Subsystem Benchmark</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Deterministic CPU, memory bandwidth, VFS IOPS, and event latency profiler</p>
          </div>
        </div>

        <button
          disabled={isRunning}
          onClick={runBenchmark}
          style={{
            padding: '8px 18px',
            borderRadius: 'var(--radius-sm)',
            background: isRunning ? 'rgba(255, 255, 255, 0.1)' : 'var(--accent-color)',
            color: isRunning ? 'var(--text-muted)' : '#000',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '12px',
            cursor: isRunning ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          {isRunning ? <RefreshCw size={14} className="spin" /> : <Play size={14} />}
          {isRunning ? 'Running Benchmark...' : 'Run Full Benchmark'}
        </button>
      </div>

      {/* Progress status */}
      {currentStep && (
        <div style={{ padding: '12px 16px', background: 'rgba(0, 242, 254, 0.08)', border: '1px solid rgba(0, 242, 254, 0.2)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <RefreshCw size={16} color="var(--accent-color)" className="spin" />
          <span style={{ fontSize: '13px', color: 'var(--accent-color)' }}>{currentStep}</span>
        </div>
      )}

      {/* Results View */}
      {results ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
          {/* Main Score Hero Card */}
          <div style={{ padding: '24px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-lg)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Overall SIS Performance Score
            </div>
            <div style={{ fontSize: '48px', fontWeight: 'bold', color: 'var(--accent-color)', margin: '8px 0' }}>
              {results.totalScore.toLocaleString()}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Completed at {results.timestamp} • Reference Baseline: 1,000 pts
            </div>
          </div>

          {/* Subsystem Metric Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            <div style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#00f2fe', marginBottom: '8px' }}>
                <Cpu size={18} /> <strong style={{ fontSize: '13px' }}>CPU Math & Sieve</strong>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{results.cpu.label}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Time: {results.cpu.timeMs} ms • Sub-score: {results.cpu.score}</div>
            </div>

            <div style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', marginBottom: '8px' }}>
                <Zap size={18} /> <strong style={{ fontSize: '13px' }}>Memory Bandwidth</strong>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{results.mem.throughput}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Time: {results.mem.timeMs} ms • Sub-score: {results.mem.score}</div>
            </div>

            <div style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ec4899', marginBottom: '8px' }}>
                <HardDrive size={18} /> <strong style={{ fontSize: '13px' }}>Virtual Filesystem I/O</strong>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{results.fs.iops}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Time: {results.fs.timeMs} ms • Sub-score: {results.fs.score}</div>
            </div>

            <div style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', marginBottom: '8px' }}>
                <Activity size={18} /> <strong style={{ fontSize: '13px' }}>Event Dispatch Latency</strong>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{results.ipc.latency}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Sub-score: {results.ipc.score}</div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px dashed var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <BarChart2 size={48} color="rgba(255,255,255,0.2)" style={{ marginBottom: '16px' }} />
          <h4 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-main)', marginBottom: '6px' }}>Ready to Benchmark System</h4>
          <p style={{ fontSize: '12px', maxWidth: '420px', lineHeight: '1.5' }}>
            Click "Run Full Benchmark" to test CPU compute rate, memory allocation bandwidth, virtual disk I/O throughput, and system event latency.
          </p>
        </div>
      )}
    </div>
  );
};

export default BenchmarkApp;
