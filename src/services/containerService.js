import { eventBus } from './eventBus.js';
import { logger } from './logger.js';

/**
 * SIS OS Virtual Container & MicroVM Runtime Subsystem (Docker / Podman Engine)
 * Manages virtual OCI images, isolated container instances, port bindings, logs, and namespace exec.
 */

const REMOTE_REGISTRY = [
  { repository: 'sis-alpine', tag: 'latest', id: 'img_alpine_01', sizeMb: 7.4, arch: 'x86_64', description: 'Minimalist Alpine Linux rootfs for lightweight containers' },
  { repository: 'nginx-web', tag: '1.25', id: 'img_nginx_02', sizeMb: 42.8, arch: 'x86_64', description: 'High-performance HTTP reverse proxy and static web server' },
  { repository: 'python-dev', tag: '3.12', id: 'img_python_03', sizeMb: 124.5, arch: 'x86_64', description: 'Python 3.12 runtime with pip and standard scientific tooling' },
  { repository: 'redis-cache', tag: '7.2', id: 'img_redis_04', sizeMb: 28.1, arch: 'x86_64', description: 'In-memory key-value store and message broker' },
  { repository: 'ubuntu-lts', tag: '24.04', id: 'img_ubuntu_05', sizeMb: 78.0, arch: 'x86_64', description: 'Ubuntu Noble Numbat LTS base system image' }
];

const DEFAULT_IMAGES = [
  REMOTE_REGISTRY[0],
  REMOTE_REGISTRY[1]
];

const DEFAULT_CONTAINERS = [
  {
    id: 'c_sis_proxy_01',
    name: 'sis-edge-gateway',
    image: 'nginx-web:1.25',
    status: 'running',
    ports: ['8080:80'],
    env: { NGINX_HOST: 'localhost', ENV: 'production' },
    command: 'nginx -g "daemon off;"',
    createdAt: '2026-01-01T00:00:00.000Z',
    startedAt: '2026-01-01T00:00:05.000Z',
    cpuPercent: 1.4,
    memoryMb: 24.5,
    pids: 4,
    logs: [
      '[2026-01-01T00:00:05Z] /docker-entrypoint.sh: Configuration complete; ready for start up',
      '[2026-01-01T00:00:05Z] nginx/1.25.0 listening on 0.0.0.0:80'
    ]
  }
];

class ContainerService {
  constructor() {
    this.images = JSON.parse(JSON.stringify(DEFAULT_IMAGES));
    this.containers = JSON.parse(JSON.stringify(DEFAULT_CONTAINERS));
    this.subscribers = new Set();
    this.nextSeq = 2;
  }

  getImages() {
    return JSON.parse(JSON.stringify(this.images));
  }

  getRemoteCatalog() {
    return JSON.parse(JSON.stringify(REMOTE_REGISTRY));
  }

  getContainers(includeStopped = true) {
    const list = includeStopped ? this.containers : this.containers.filter(c => c.status === 'running');
    return JSON.parse(JSON.stringify(list));
  }

  getContainer(idOrName) {
    const found = this.containers.find(c => c.id === idOrName || c.name === idOrName);
    return found ? JSON.parse(JSON.stringify(found)) : null;
  }

  pullImage(imageRef) {
    if (!imageRef || typeof imageRef !== 'string') {
      throw new Error('Image reference is required (e.g. python-dev:3.12).');
    }
    const [repo, tag = 'latest'] = imageRef.trim().split(':');
    const existing = this.images.find(img => img.repository === repo && img.tag === tag);
    if (existing) {
      return { alreadyPresent: true, image: JSON.parse(JSON.stringify(existing)) };
    }

    const remoteMatch = REMOTE_REGISTRY.find(r => r.repository === repo && (r.tag === tag || tag === 'latest'));
    const newImage = remoteMatch
      ? { ...remoteMatch, tag }
      : {
          repository: repo,
          tag,
          id: `img_${Date.now().toString(36)}`,
          sizeMb: 35.0,
          arch: 'x86_64',
          description: `Custom virtual container image ${repo}:${tag}`
        };

    this.images.push(newImage);
    logger.info('Pulled container image', { image: `${newImage.repository}:${newImage.tag}` });
    eventBus.emit('image:pulled', newImage);
    this.notifySubscribers();
    return { alreadyPresent: false, image: JSON.parse(JSON.stringify(newImage)) };
  }

  createContainer({ name, image, ports = [], env = {}, command = '/bin/sh', autoStart = false }) {
    if (!image) throw new Error('Container image is required.');

    // Ensure image exists locally or auto-pull
    const [repo, tag = 'latest'] = image.split(':');
    if (!this.images.some(i => i.repository === repo && i.tag === tag)) {
      this.pullImage(image);
    }

    const containerName = name?.trim() || `${repo.replace(/[^a-z0-9]/gi, '_')}_${this.nextSeq}`;
    if (this.containers.some(c => c.name === containerName)) {
      throw new Error(`Container name '${containerName}' is already in use.`);
    }

    const id = `c_${repo.slice(0, 6)}_${String(this.nextSeq++).padStart(2, '0')}`;
    const now = new Date().toISOString();

    const container = {
      id,
      name: containerName,
      image: `${repo}:${tag}`,
      status: autoStart ? 'running' : 'created',
      ports: Array.isArray(ports) ? [...ports] : [],
      env: { ...env },
      command,
      createdAt: now,
      startedAt: autoStart ? now : null,
      cpuPercent: autoStart ? Number((Math.random() * 2 + 0.3).toFixed(1)) : 0,
      memoryMb: autoStart ? Number((Math.random() * 25 + 12).toFixed(1)) : 0,
      pids: autoStart ? 2 : 0,
      logs: [
        `[${now}] Container ${containerName} (${id}) created from ${repo}:${tag}`
      ]
    };

    if (autoStart) {
      container.logs.push(`[${now}] Entrypoint started: ${command}`);
    }

    this.containers.push(container);
    logger.info('Container created', { id, name: containerName, image: container.image });
    eventBus.emit('container:created', JSON.parse(JSON.stringify(container)));
    if (autoStart) {
      eventBus.emit('container:started', JSON.parse(JSON.stringify(container)));
    }
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(container));
  }

  startContainer(idOrName) {
    const c = this.containers.find(item => item.id === idOrName || item.name === idOrName);
    if (!c) throw new Error(`No such container: ${idOrName}`);
    if (c.status === 'running') return JSON.parse(JSON.stringify(c));

    const now = new Date().toISOString();
    c.status = 'running';
    c.startedAt = now;
    c.cpuPercent = Number((Math.random() * 2.5 + 0.4).toFixed(1));
    c.memoryMb = Number((Math.random() * 30 + 14).toFixed(1));
    c.pids = 3;
    c.logs.push(`[${now}] Container started (${c.command})`);

    logger.info('Container started', { id: c.id, name: c.name });
    eventBus.emit('container:started', JSON.parse(JSON.stringify(c)));
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(c));
  }

  stopContainer(idOrName) {
    const c = this.containers.find(item => item.id === idOrName || item.name === idOrName);
    if (!c) throw new Error(`No such container: ${idOrName}`);
    if (c.status !== 'running') return JSON.parse(JSON.stringify(c));

    const now = new Date().toISOString();
    c.status = 'exited';
    c.cpuPercent = 0;
    c.memoryMb = 0;
    c.pids = 0;
    c.logs.push(`[${now}] Received SIGTERM; container exited with code 0`);

    logger.info('Container stopped', { id: c.id, name: c.name });
    eventBus.emit('container:stopped', JSON.parse(JSON.stringify(c)));
    this.notifySubscribers();
    return JSON.parse(JSON.stringify(c));
  }

  restartContainer(idOrName) {
    this.stopContainer(idOrName);
    return this.startContainer(idOrName);
  }

  removeContainer(idOrName, force = false) {
    const idx = this.containers.findIndex(item => item.id === idOrName || item.name === idOrName);
    if (idx === -1) throw new Error(`No such container: ${idOrName}`);

    const target = this.containers[idx];
    if (target.status === 'running' && !force) {
      throw new Error(`Cannot remove running container '${target.name}'. Stop it first or use force.`);
    }

    this.containers.splice(idx, 1);
    logger.info('Container removed', { id: target.id, name: target.name });
    eventBus.emit('container:removed', { id: target.id, name: target.name });
    this.notifySubscribers();
    return true;
  }

  execCommand(idOrName, cmd) {
    const c = this.containers.find(item => item.id === idOrName || item.name === idOrName);
    if (!c) throw new Error(`No such container: ${idOrName}`);
    if (c.status !== 'running') {
      throw new Error(`Container '${c.name}' is not running.`);
    }

    const trimmed = String(cmd || '').trim();
    if (!trimmed) throw new Error('Command cannot be empty.');

    const parts = trimmed.split(/\s+/);
    const root = parts[0];
    let output = '';

    if (root === 'uname') {
      output = `Linux ${c.id} 6.6.0-sis-virtual #1 SMP x86_64 GNU/Linux`;
    } else if (root === 'whoami') {
      output = 'root';
    } else if (root === 'pwd') {
      output = '/';
    } else if (root === 'ls') {
      output = 'bin  dev  etc  home  lib  proc  root  tmp  usr  var';
    } else if (root === 'env') {
      output = Object.entries(c.env).map(([k, v]) => `${k}=${v}`).join('\n') || 'PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin';
    } else if (root === 'echo') {
      output = parts.slice(1).join(' ');
    } else {
      output = `[exec:${c.name}] executed '${trimmed}' (exit 0)`;
    }

    const now = new Date().toISOString();
    c.logs.push(`[${now}] $ ${trimmed}`);
    if (output) {
      c.logs.push(output);
    }
    this.notifySubscribers();
    return {
      exitCode: 0,
      stdout: output
    };
  }

  getLogs(idOrName) {
    const c = this.containers.find(item => item.id === idOrName || item.name === idOrName);
    if (!c) throw new Error(`No such container: ${idOrName}`);
    return [...c.logs];
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notifySubscribers() {
    const state = {
      containers: this.getContainers(),
      images: this.getImages()
    };
    this.subscribers.forEach(cb => {
      try { cb(state); } catch (_) {}
    });
  }
}

export const containerService = new ContainerService();
export default containerService;
