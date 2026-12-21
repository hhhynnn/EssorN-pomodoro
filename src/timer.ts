import { toneOrDefault, type Tone } from './sound.ts';

// Adapted from hhhynnn/pomodoro-timer, index.html at 92788cf.
export const modes = ['focusTime', 'shortBreak', 'longBreak'] as const;
export type Mode = typeof modes[number];
export const defaults = { focusTime: 1500, shortBreak: 300, longBreak: 900 };

export function bounded(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export interface Preferences {
  tone: Tone;
  dark?: boolean;
  volume: number;
  ringDuration: number;
  showRecords: boolean;
}

export function preferences(saved?: Partial<Preferences>): Preferences {
  return {
    tone: toneOrDefault(saved?.tone),
    dark: typeof saved?.dark === 'boolean' ? saved.dark : undefined,
    volume: bounded(saved?.volume, 0, 5, 3),
    ringDuration: bounded(saved?.ringDuration, 0, 60, 60),
    showRecords: saved?.showRecords !== false
  };
}

export class Timer {
  durations = { ...defaults };
  mode: Mode;
  status: 'idle' | 'running' | 'paused';
  remainingMs: number;
  totalMs: number;
  count: number;
  focusMs: number;
  deadline: number | null = null;
  checkpoint: number | null = null;
  roundCompleted: boolean;

  constructor(saved: Partial<Timer> = {}) {
    for (const mode of modes) {
      this.durations[mode] = Math.round(bounded(saved.durations?.[mode], 1, 7200, defaults[mode]));
    }
    this.mode = saved.mode && modes.includes(saved.mode) ? saved.mode : 'focusTime';
    this.status = saved.status === 'running' || saved.status === 'paused' ? saved.status : 'idle';
    this.remainingMs = bounded(saved.remainingMs, -1e15, 7200000, this.durations[this.mode] * 1000);
    this.totalMs = bounded(saved.totalMs, Math.max(0, this.remainingMs), 1e15, Math.max(0, this.remainingMs));
    this.focusMs = bounded(saved.focusMs, 0, 1e15, 0);
    this.count = Math.floor(bounded(saved.count, 0, 1e9, 0));
    this.roundCompleted = saved.roundCompleted === true;
    if (this.status === 'idle') this.reset();
    if (this.status === 'running') {
      if (Number.isFinite(saved.deadline) && Number.isFinite(saved.checkpoint)) {
        this.deadline = saved.deadline!;
        this.checkpoint = saved.checkpoint!;
      } else this.status = 'paused';
    }
  }

  get expired() { return this.status !== 'idle' && this.remainingMs <= 0; }
  get nextMode(): Mode {
    if (this.mode !== 'focusTime') return 'focusTime';
    return this.count > 0 && this.count % 4 === 0 ? 'longBreak' : 'shortBreak';
  }

  // A stored deadline survives throttling, closed views, and plugin restarts.
  tick(now = Date.now()) {
    if (this.status !== 'running' || this.deadline === null || this.checkpoint === null) return false;
    const until = Math.max(now, this.checkpoint);
    if (this.mode === 'focusTime') this.focusMs += until - this.checkpoint;
    this.checkpoint = until;
    this.remainingMs = this.deadline - until;
    return this.completeIfDue();
  }

  private completeIfDue() {
    if (!this.expired || this.roundCompleted) return false;
    this.roundCompleted = true;
    if (this.mode === 'focusTime') this.count++;
    return true;
  }

  display() {
    const seconds = Math.ceil(this.remainingMs / 1000);
    return {
      minutes: Math.floor(Math.abs(seconds) / 60),
      seconds: Math.abs(seconds) % 60,
      negative: seconds < 0
    };
  }

  toggle(now = Date.now()) {
    this.tick(now);
    if (this.expired) return this.reset(now);
    if (this.status === 'running') {
      this.status = 'paused';
      this.deadline = this.checkpoint = null;
    } else {
      this.status = 'running';
      this.deadline = now + this.remainingMs;
      this.checkpoint = now;
    }
  }

  reset(now = Date.now(), clearRecords = false) {
    this.tick(now);
    this.status = 'idle';
    this.remainingMs = this.totalMs = this.durations[this.mode] * 1000;
    this.deadline = this.checkpoint = null;
    this.roundCompleted = false;
    if (clearRecords) this.count = this.focusMs = 0;
  }

  switchMode(mode: Mode, now = Date.now()) {
    this.tick(now);
    this.mode = mode;
    this.reset(now);
  }

  setSeconds(seconds: number, now = Date.now()) {
    if (!Number.isFinite(seconds)) return false;
    const completed = this.tick(now);
    const next = Math.max(this.status === 'idle' ? 1 : -1e12, Math.min(7200, Math.round(seconds))) * 1000;
    if (this.status === 'idle') {
      this.durations[this.mode] = next / 1000;
      this.totalMs = next;
    } else {
      this.totalMs = Math.max(0, next, this.totalMs + next - this.remainingMs);
    }
    this.remainingMs = next;
    if (this.status === 'running') {
      this.deadline = now + next;
      this.checkpoint = now;
    }
    return this.completeIfDue() || completed;
  }

  adjust(seconds: number, now = Date.now()) {
    const completed = this.tick(now);
    return this.setSeconds(Math.ceil(this.remainingMs / 1000) + seconds, now) || completed;
  }
}
