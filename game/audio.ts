import type { Place } from "./story";
import { STEP_SOUNDS, type Floor } from "./floors.ts";

export const AUDIO_KEY = "felice-elias.audio.v1";
export type AudioPolicy = { started: boolean; paused: boolean; hidden: boolean; landscape: boolean; transitioning: boolean };
export function audioAllowed(state: AudioPolicy) { return state.started && !state.paused && !state.hidden && state.landscape && !state.transitioning; }
export function parseMuted(raw: string | null) {
  try { const value: unknown = JSON.parse(raw ?? "null"); return !!value && typeof value === "object" && "version" in value && value.version === 1 && "muted" in value && value.muted === true; }
  catch { return false; }
}

type Effect = "step" | "interact" | "shot" | "complete" | "wind" | "thunder";
const OUTSIDE: Place[] = ["garden","bus","school","radegast","zoerbig","schoolway","goelzau"];
type StoragePort = Pick<Storage, "getItem" | "setItem">;

export class WorldAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambience: AudioBufferSourceNode | null = null;
  private muted = false;
  private enabled = false;
  private place: Place = "bedroom";
  private mood: "world" | "evening" | "love" | "shadow" = "world";
  private listeners = new Set<() => void>();
  private lastStep = -Infinity;
  private effects = new Set<AudioScheduledSourceNode>();
  /** Noise buffers are filled once per kind and reused: steps, gusts and thunder then cost no fresh samples. */
  private buffers = new Map<string, AudioBuffer[]>();
  private storage: StoragePort | null = null;
  private factory: () => AudioContext;
  constructor(factory = () => {
    const ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    return new ctor();
  }) { this.factory = factory; }

  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  getMuted = () => this.muted;
  load(storage: StoragePort) {
    this.storage = storage;
    try { this.muted = parseMuted(storage.getItem(AUDIO_KEY)); } catch { /* Browser storage is optional. */ }
    this.listeners.forEach(listener => listener());
  }
  async unlock() {
    try {
      if (!this.context) {
        this.context = this.factory(); this.master = this.context.createGain();
        this.master.gain.value = .18; this.master.connect(this.context.destination);
      }
      await this.context.resume();
      this.sync();
    } catch { /* Unsupported or blocked audio must never interrupt gameplay. */ }
  }
  toggleMuted() {
    this.muted = !this.muted;
    try { this.storage?.setItem(AUDIO_KEY, JSON.stringify({ version: 1, muted: this.muted })); } catch { /* Retain the preference in this session. */ }
    this.listeners.forEach(listener => listener());
    this.sync();
    if (!this.muted) void this.unlock();
  }
  setScene(place: Place, enabled: boolean) {
    if (this.place !== place) this.stopAmbience();
    this.place = place; this.enabled = enabled; this.sync();
  }
  setMood(mood: "world" | "evening" | "love" | "shadow") {
    if (this.mood === mood) return;
    this.mood = mood; this.stopAmbience(); this.sync();
  }
  private stopAmbience() { if (this.ambience) { try { this.ambience.stop(); } catch { /* Already stopped. */ } this.ambience.disconnect(); this.ambience = null; } }
  private sync() {
    if (!this.context || !this.master) return;
    const canPlay = this.enabled && !this.muted;
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.setValueAtTime(canPlay ? .18 : 0, this.context.currentTime);
    if (!canPlay) {
      this.stopAmbience();
      for (const source of this.effects) { try { source.stop(); } catch { /* Already stopped. */ } }
      this.effects.clear();
      return;
    }
    if (this.ambience) return;
    const outside = ["garden","bus","school","schoolway","radegast","zoerbig","goelzau"].includes(this.place);
    const music = !outside && this.mood !== "world";
    const buffer = this.context.createBuffer(1, this.context.sampleRate * (music ? 16 : 4), this.context.sampleRate);
    const samples = buffer.getChannelData(0);
    let smooth = 0;
    // "shadow": a slow, low minor line for the adventure's Shadow scenes (quiet, never startling).
    const melody = this.mood === "love" ? [261.63,329.63,392,329.63,293.66,349.23,392,523.25] : this.mood === "shadow" ? [146.83,174.61,164.81,138.59,146.83,130.81,155.56,138.59] : [220,261.63,329.63,261.63,196,246.94,293.66,246.94];
    for (let i=0;i<samples.length;i++) {
      const time = i / this.context.sampleRate;
      smooth = (smooth + (Math.random()*2-1)*.035)/1.035;
      samples[i] = smooth * (outside ? .12 : .025) * (.75 + .25 * Math.sin(time * Math.PI / 2));
      if (music) samples[i] += Math.sin(time * Math.PI * 2 * melody[Math.floor(time / 2) % 8]) * .07 * Math.sin(time % 2 * Math.PI / 2) ** 2;
    }
    const source = this.context.createBufferSource(); source.buffer = buffer; source.loop = true;
    const filter = this.context.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = outside ? 900 : 250;
    source.connect(filter); filter.connect(this.master); source.onended = () => filter.disconnect(); source.start(); this.ambience = source;
  }
  /** One of `variants` buffers for `key`; the first plays fill the pool, later ones pick at random. */
  private noiseBuffer(ctx: AudioContext, key: string, length: number, variants: number, fill: (data: Float32Array) => void) {
    const pool = this.buffers.get(key) ?? [];
    if (pool.length < variants) {
      const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
      fill(buffer.getChannelData(0));
      pool.push(buffer); this.buffers.set(key, pool);
      return buffer;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  /** `floor` picks the step sound (floors.ts); without it steps sound like boards indoors and pavement outside. */
  play(effect: Effect, now = performance.now(), floor?: Floor) {
    const ctx = this.context, master = this.master;
    if (!ctx || !master || !this.enabled || this.muted || ctx.state !== "running") return;
    if (effect === "step" && now - this.lastStep < 290) return;
    if (effect === "step") this.lastStep = now;
    try {
      if (effect === "step") { this.step(ctx, master, floor ?? (OUTSIDE.includes(this.place) ? "pavement" : "wood")); return; }
      if (effect === "wind") { this.wind(ctx, master); return; }
      if (effect === "thunder") { this.thunder(ctx, master); return; }
      const length = effect === "complete" ? .35 : effect === "shot" ? .14 : .09;
      const envelope = ctx.createGain(); envelope.connect(master);
      envelope.gain.setValueAtTime(effect === "shot" ? .35 : .12, ctx.currentTime);
      envelope.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + length);
      let source: AudioScheduledSourceNode;
      if (effect === "shot") {
        const buffer = this.noiseBuffer(ctx, "shot", length, 4, data => { for (let i=0;i<data.length;i++) data[i] = (Math.random()*2-1)*Math.exp(-i/data.length*8); });
        const noise = ctx.createBufferSource(); noise.buffer = buffer;
        const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 1800;
        noise.connect(filter); filter.connect(envelope); source = noise;
        noise.onended = () => { this.effects.delete(noise); filter.disconnect(); envelope.disconnect(); };
      } else {
        const tone = ctx.createOscillator(); tone.type = "sine"; tone.frequency.setValueAtTime(effect === "complete" ? 660 : 440, ctx.currentTime); tone.frequency.exponentialRampToValueAtTime(effect === "complete" ? 880 : 330, ctx.currentTime+length); tone.connect(envelope); source = tone;
        tone.onended = () => { this.effects.delete(tone); envelope.disconnect(); };
      }
      this.effects.add(source); source.start(); source.stop(ctx.currentTime+length);
    } catch { /* Graceful fallback to silent gameplay. */ }
  }
  /** One footstep: filtered noise shaped by the floor's recipe, plus a knock or grains where the floor has them. */
  private step(ctx: AudioContext, master: GainNode, floor: Floor) {
    const recipe = STEP_SOUNDS[floor], start = ctx.currentTime, length = recipe.length;
    const envelope = ctx.createGain(); envelope.connect(master);
    if (recipe.attack) { envelope.gain.setValueAtTime(.0001, start); envelope.gain.linearRampToValueAtTime(recipe.gain, start + recipe.attack); }
    else envelope.gain.setValueAtTime(recipe.gain, start);
    envelope.gain.exponentialRampToValueAtTime(.001, start + length);
    const grains = recipe.grains ?? 0;
    // Eight takes per floor; together with the varied filter below no two steps in a row sound the same.
    const buffer = this.noiseBuffer(ctx, `step:${floor}`, length, 8, data => {
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / data.length * (grains ? 3 : 8)) * (grains ? .35 : 1);
      // Crunch: short sharp clicks scattered over the step (gravel, sand, snow).
      for (let grain = 0; grain < grains; grain++) {
        const at = Math.floor(Math.random() * data.length), width = 1 + Math.floor(Math.random() * 12);
        for (let k = 0; k < width && at + k < data.length; k++) data[at + k] += (Math.random() * 2 - 1) * (1 - k / width);
      }
    });
    const noise = ctx.createBufferSource(); noise.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = recipe.filter; filter.Q.value = recipe.q;
    // A little variation, so no two steps are identical.
    filter.frequency.value = recipe.frequency * (.92 + Math.random() * .16);
    noise.connect(filter); filter.connect(envelope);
    noise.onended = () => { this.effects.delete(noise); filter.disconnect(); envelope.disconnect(); };
    this.effects.add(noise); noise.start(start); noise.stop(start + length);
    if (recipe.knock) {
      const knock = ctx.createOscillator(), gain = ctx.createGain();
      knock.type = "sine"; knock.frequency.setValueAtTime(recipe.knock.from, start); knock.frequency.exponentialRampToValueAtTime(recipe.knock.to, start + length * .8);
      gain.gain.setValueAtTime(recipe.knock.gain, start); gain.gain.exponentialRampToValueAtTime(.001, start + length * .8);
      knock.connect(gain); gain.connect(master);
      knock.onended = () => { this.effects.delete(knock); gain.disconnect(); };
      this.effects.add(knock); knock.start(start); knock.stop(start + length);
    }
  }
  /** A gust through an open window: noise swelling through a sweeping band filter. */
  private wind(ctx: AudioContext, master: GainNode) {
    const start = ctx.currentTime, length = 1.6;
    const buffer = this.noiseBuffer(ctx, "wind", length, 2, data => { for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1; });
    const noise = ctx.createBufferSource(); noise.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(380, start); filter.frequency.exponentialRampToValueAtTime(1700, start + .45); filter.frequency.exponentialRampToValueAtTime(520, start + length);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(.0001, start); envelope.gain.linearRampToValueAtTime(.32, start + .18); envelope.gain.exponentialRampToValueAtTime(.001, start + length);
    noise.connect(filter); filter.connect(envelope); envelope.connect(master);
    noise.onended = () => { this.effects.delete(noise); filter.disconnect(); envelope.disconnect(); };
    this.effects.add(noise); noise.start(start); noise.stop(start + length);
  }
  /** Distant thunder: low noise that rolls in and dies away slowly. */
  private thunder(ctx: AudioContext, master: GainNode) {
    const start = ctx.currentTime, length = 2.8;
    const buffer = this.noiseBuffer(ctx, "thunder", length, 3, data => {
      let smooth = 0;
      for (let i = 0; i < data.length; i++) { smooth = (smooth + (Math.random() * 2 - 1) * .12) / 1.12; data[i] = smooth * (1 + .6 * Math.sin(i / data.length * 19)); }
    });
    const noise = ctx.createBufferSource(); noise.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 240;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(.0001, start); envelope.gain.linearRampToValueAtTime(.9, start + .25); envelope.gain.exponentialRampToValueAtTime(.001, start + length);
    noise.connect(filter); filter.connect(envelope); envelope.connect(master);
    noise.onended = () => { this.effects.delete(noise); filter.disconnect(); envelope.disconnect(); };
    this.effects.add(noise); noise.start(start); noise.stop(start + length);
  }
  /** A bell tone (the well in Veyra plays its melody with these). */
  tone(frequency: number) {
    const ctx = this.context, master = this.master;
    if (!ctx || !master || !this.enabled || this.muted || ctx.state !== "running") return;
    try {
      const start = ctx.currentTime, length = .9;
      const envelope = ctx.createGain(); envelope.connect(master);
      envelope.gain.setValueAtTime(.0001, start); envelope.gain.linearRampToValueAtTime(.22, start + .01); envelope.gain.exponentialRampToValueAtTime(.001, start + length);
      for (const [ratio, level] of [[1, 1], [2.76, .35], [5.4, .12]]) {
        const tone = ctx.createOscillator(), gain = ctx.createGain();
        tone.type = "sine"; tone.frequency.value = frequency * ratio; gain.gain.value = level;
        tone.connect(gain); gain.connect(envelope);
        tone.onended = () => { this.effects.delete(tone); gain.disconnect(); };
        this.effects.add(tone); tone.start(start); tone.stop(start + length);
      }
    } catch { /* Graceful fallback to silent gameplay. */ }
  }
  stop() { this.enabled = false; this.sync(); }
}

export const worldAudio = new WorldAudio();
