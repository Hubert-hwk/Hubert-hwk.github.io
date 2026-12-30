import { useEffect, useRef, useState } from 'react';
import { useLang } from '@/lib/i18n';

export interface AudioTrack {
  id: string;
  title: string;
  tag: string;
  type: 'piano' | 'chimes' | 'rain' | 'breeze' | 'file';
  baseGain: number;
  src?: string;
}

const AUDIO_TRACKS: AudioTrack[] = [
  { id: 'piano', title: '案头电钢', tag: '轻纯音乐', type: 'piano', baseGain: 0.24 },
  { id: 'chimes', title: '空灵颂钵', tag: '禅意泛音', type: 'chimes', baseGain: 0.22 },
  { id: 'rain', title: '细雨和纸', tag: '白噪雨声', type: 'rain', baseGain: 0.14 },
  { id: 'breeze', title: '夜窗林风', tag: '柔和微风', type: 'breeze', baseGain: 0.18 },
];

const AUDIO_LABELS_EN: Record<string, { title: string; tag: string }> = {
  piano: { title: 'Desk Piano', tag: 'Soft Keys' },
  chimes: { title: 'Calm Bowl', tag: 'Ambient' },
  rain: { title: 'Washi Rain', tag: 'Rain Noise' },
  breeze: { title: 'Night Breeze', tag: 'Wind' },
};

interface EngineState {
  ctx: AudioContext;
  trackBus: GainNode;
  filter: BiquadFilterNode;
  masterGain: GainNode;
  activeTrack: AudioTrack;
  trackNodes: AudioNode[];
  timer: number | null;
  playing: boolean;
  volume: number;
}

function isEffectiveDark(): boolean {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta ? meta.content : 'light dark';
  if (content === 'dark') return true;
  if (content === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getSceneCutoff() {
  if (isEffectiveDark()) return { noise: 760, music: 1850, mul: 0.85 };
  if (window.scrollY > window.innerHeight * 0.55) return { noise: 1180, music: 2600, mul: 0.78 };
  return { noise: 2100, music: 4200, mul: 1.0 };
}

function midiToFreq(m: number): number {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function createNoiseBuffer(ctx: AudioContext, kind: 'pink' | 'brown', seconds = 4): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const output = buffer.getChannelData(0);
  let peak = 0;

  if (kind === 'brown') {
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      output[i] = last * 3.5;
      const abs = Math.abs(output[i]);
      if (abs > peak) peak = abs;
    }
  } else {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const sample = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      output[i] = sample;
      const abs = Math.abs(sample);
      if (abs > peak) peak = abs;
    }
  }

  const norm = peak > 0 ? 0.34 / peak : 1;
  for (let i = 0; i < length; i++) output[i] *= norm;
  const fade = Math.min(2048, Math.floor(length / 10));
  for (let i = 0; i < fade; i++) {
    const w = i / fade;
    output[i] = output[i] * w + output[length - fade + i] * (1 - w);
  }
  return buffer;
}

function playSoftNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  duration: number,
  peak: number,
  shape: 'piano' | 'chimes',
) {
  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const env = ctx.createGain();
  const subGain = ctx.createGain();

  if (shape === 'chimes') {
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(freq, when);
    osc2.frequency.setValueAtTime(freq * 2.004, when);
    subGain.gain.setValueAtTime(0.18, when);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(peak, when + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  } else {
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);
    osc2.frequency.setValueAtTime(freq * 2, when);
    subGain.gain.setValueAtTime(0.24, when);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.025);
    env.gain.exponentialRampToValueAtTime(peak * 0.35, when + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  }

  osc.connect(env);
  osc2.connect(subGain);
  subGain.connect(env);
  env.connect(dest);
  osc.start(when);
  osc2.start(when);
  osc.stop(when + duration + 0.08);
  osc2.stop(when + duration + 0.08);
}

export default function AmbientPlayer() {
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const engineRef = useRef<EngineState | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [volume, setVolume] = useState(0.65);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('hwk-ambient-track');
      const found = AUDIO_TRACKS.findIndex((t) => t.id === saved);
      if (found >= 0) setTrackIdx(found);
      const v = Number(localStorage.getItem('hwk-ambient-volume'));
      if (Number.isFinite(v) && v >= 0 && v <= 1) setVolume(v);
    } catch {}
  }, []);

  const updateScene = (duration = 1.1) => {
    const st = engineRef.current;
    if (!st || !st.playing) return;
    const scene = getSceneCutoff();
    const isNoise = st.activeTrack.type === 'rain' || st.activeTrack.type === 'breeze';
    const cutoff = isNoise ? scene.noise : scene.music;
    const targetGain = Math.max(0.0001, st.activeTrack.baseGain * st.volume * scene.mul);
    const now = st.ctx.currentTime;
    st.filter.frequency.cancelScheduledValues(now);
    st.filter.frequency.setValueAtTime(Math.max(120, st.filter.frequency.value), now);
    st.filter.frequency.linearRampToValueAtTime(cutoff, now + duration);
    st.masterGain.gain.cancelScheduledValues(now);
    st.masterGain.gain.setValueAtTime(Math.max(0.0001, st.masterGain.gain.value), now);
    st.masterGain.gain.linearRampToValueAtTime(targetGain, now + duration);
  };

  const stopTrackNodes = () => {
    const st = engineRef.current;
    if (!st) return;
    if (st.timer !== null) {
      window.clearInterval(st.timer);
      st.timer = null;
    }
    st.trackNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
      } catch {}
      try { node.disconnect(); } catch {}
    });
    st.trackNodes = [];
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
  };

  const ensureEngine = (): EngineState | null => {
    if (engineRef.current) return engineRef.current;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    const trackBus = ctx.createGain();
    trackBus.gain.value = 1;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.45;
    filter.frequency.value = getSceneCutoff().music;
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    trackBus.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);
    engineRef.current = {
      ctx,
      trackBus,
      filter,
      masterGain,
      activeTrack: AUDIO_TRACKS[trackIdx],
      trackNodes: [],
      timer: null,
      playing: false,
      volume,
    };
    return engineRef.current;
  };

  const startTrack = (track: AudioTrack, vol: number) => {
    const st = ensureEngine();
    if (!st) return;
    stopTrackNodes();
    st.activeTrack = track;
    st.volume = vol;
    st.playing = true;

    const go = () => {
      const nodes: AudioNode[] = [];
      if (track.type === 'file' && track.src) {
        if (!audioElRef.current) {
          audioElRef.current = new Audio();
          audioElRef.current.loop = true;
        }
        audioElRef.current.src = track.src;
        audioElRef.current.volume = Math.max(0, Math.min(1, vol));
        void audioElRef.current.play();
      } else if (track.type === 'rain' || track.type === 'breeze') {
        const source = st.ctx.createBufferSource();
        source.buffer = createNoiseBuffer(st.ctx, track.type === 'breeze' ? 'brown' : 'pink', 4);
        source.loop = true;
        nodes.push(source);
        if (track.type === 'breeze') {
          const lfo = st.ctx.createOscillator();
          const lfoGain = st.ctx.createGain();
          lfo.type = 'sine';
          lfo.frequency.value = 0.09;
          lfoGain.gain.value = 0.28;
          const amp = st.ctx.createGain();
          amp.gain.value = 0.72;
          lfo.connect(lfoGain);
          lfoGain.connect(amp.gain);
          source.connect(amp);
          amp.connect(st.trackBus);
          lfo.start();
          nodes.push(lfo, lfoGain, amp);
        } else {
          source.connect(st.trackBus);
        }
        source.start();
      } else if (track.type === 'piano') {
        const chords = [
          [53, 57, 60, 64, 67],
          [52, 55, 59, 62, 67],
          [50, 53, 57, 60, 64],
          [48, 52, 55, 59, 64],
        ];
        let step = 0;
        const playBar = () => {
          const cur = engineRef.current;
          if (!cur || !cur.playing || cur.activeTrack.id !== track.id) return;
          const chord = chords[step % chords.length];
          const t0 = cur.ctx.currentTime + 0.05;
          playSoftNote(cur.ctx, cur.trackBus, midiToFreq(chord[0]), t0, 4.6, 0.24, 'piano');
          chord.slice(1).forEach((note, idx) => {
            const drift = (Math.random() - 0.5) * 0.04;
            playSoftNote(cur.ctx, cur.trackBus, midiToFreq(note), t0 + idx * 0.56 + drift, 3.6, 0.16, 'piano');
          });
          step++;
        };
        playBar();
        st.timer = window.setInterval(playBar, 3900);
      } else if (track.type === 'chimes') {
        const scale = [57, 60, 62, 64, 67, 69, 72, 74];
        const ring = () => {
          const cur = engineRef.current;
          if (!cur || !cur.playing || cur.activeTrack.id !== track.id) return;
          const t0 = cur.ctx.currentTime + 0.05;
          const root = scale[Math.floor(Math.random() * 4)];
          const over = scale[3 + Math.floor(Math.random() * (scale.length - 3))];
          playSoftNote(cur.ctx, cur.trackBus, midiToFreq(root - 12), t0, 5.8, 0.24, 'chimes');
          playSoftNote(cur.ctx, cur.trackBus, midiToFreq(over), t0 + 0.65, 4.2, 0.14, 'chimes');
        };
        ring();
        st.timer = window.setInterval(ring, 4600);
      }
      st.trackNodes = nodes;
      updateScene(0.9);
    };

    if (st.ctx.state === 'suspended') {
      st.ctx.resume().then(go).catch(() => {});
    } else {
      go();
    }
    setPlaying(true);
  };

  const pauseAudio = () => {
    const st = engineRef.current;
    if (st) {
      st.playing = false;
      const now = st.ctx.currentTime;
      st.masterGain.gain.cancelScheduledValues(now);
      st.masterGain.gain.setValueAtTime(Math.max(0.0001, st.masterGain.gain.value), now);
      st.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      window.setTimeout(() => {
        if (engineRef.current && !engineRef.current.playing) {
          stopTrackNodes();
          if (st.ctx.state === 'running') st.ctx.suspend().catch(() => {});
        }
      }, 380);
    }
    setPlaying(false);
  };

  const selectTrack = (nextIdx: number) => {
    const normalized = (nextIdx + AUDIO_TRACKS.length) % AUDIO_TRACKS.length;
    setTrackIdx(normalized);
    try { localStorage.setItem('hwk-ambient-track', AUDIO_TRACKS[normalized].id); } catch {}
    startTrack(AUDIO_TRACKS[normalized], volume);
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (open && widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onThemeChange = () => updateScene(1.2);
    let scrollTimer: number | undefined;
    const onScroll = () => {
      if (!engineRef.current?.playing) return;
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => updateScene(1.2), 160);
    };

    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('hwk:theme-change', onThemeChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(scrollTimer);
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hwk:theme-change', onThemeChange);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  const lang = useLang();
  const currentTrack = AUDIO_TRACKS[trackIdx];
  const trackLabel = (t: AudioTrack) => (lang === 'en' ? AUDIO_LABELS_EN[t.id] ?? { title: t.title, tag: t.tag } : { title: t.title, tag: t.tag });

  return (
    <div className="ambient-widget" ref={widgetRef}>
      <button
        ref={toggleRef}
        type="button"
        className="status-ticket"
        aria-pressed={playing}
        aria-expanded={open}
        aria-controls="ambient-panel"
        title={lang === 'en' ? 'Ambient audio (muted by default)' : '背景音乐与环境音（默认静音）'}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <span className="stamp-thumb" aria-hidden="true">
          <svg viewBox="0 0 32 32">
            <rect width="32" height="32" fill="#e8ddc8" />
            <circle cx="22" cy="9" r="4" fill="#c99738" opacity="0.85" />
            <path d="M0 22 Q9 15 17 20 T32 18 L32 32 L0 32 Z" fill="#8b7355" opacity="0.62" />
            <path d="M0 25 Q12 22 32 26 L32 32 L0 32 Z" fill="#4f6d7a" opacity="0.58" />
          </svg>
        </span>
        <span>{playing ? trackLabel(currentTrack).title : lang === 'en' ? 'Hefei · Muted' : '合肥 · 静音'}</span>
        <span className="ink-meter" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {open && (
        <div className="ambient-panel" id="ambient-panel" role="dialog" aria-label={lang === 'en' ? 'Ambient audio' : '选择背景音乐'}>
          <div className="ambient-panel__head">
            <span className="ambient-panel__title">{lang === 'en' ? 'Ambient Sound' : '案头配乐'}</span>
            <div className="ambient-panel__ctrl">
              <button
                type="button"
                className="ambient-icon-btn"
                title="上一曲"
                aria-label="上一曲"
                onClick={() => selectTrack(trackIdx - 1)}
              >
                <i className="ri-skip-back-mini-fill" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ambient-icon-btn ambient-icon-btn--play"
                title="播放或暂停"
                aria-label="播放或暂停"
                onClick={() => (playing ? pauseAudio() : startTrack(currentTrack, volume))}
              >
                <i className={playing ? 'ri-pause-mini-fill' : 'ri-play-mini-fill'} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ambient-icon-btn"
                title="下一曲"
                aria-label="下一曲"
                onClick={() => selectTrack(trackIdx + 1)}
              >
                <i className="ri-skip-forward-mini-fill" aria-hidden="true" />
              </button>
            </div>
          </div>

          <ul className="ambient-list" role="listbox" aria-label="曲目列表">
            {AUDIO_TRACKS.map((track, idx) => (
              <li key={track.id}>
                <button
                  type="button"
                  className="ambient-track"
                  role="option"
                  aria-selected={idx === trackIdx}
                  onClick={() => selectTrack(idx)}
                >
                  <span className="ambient-track__name">{trackLabel(track).title}</span>
                  <span className="ambient-track__tag">{trackLabel(track).tag}</span>
                </button>
              </li>
            ))}
          </ul>

          <label className="ambient-volume">
            <span>{lang === 'en' ? 'Vol' : '音量'}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              aria-label="背景音量"
              onChange={(e) => {
                const next = Number(e.target.value) / 100;
                setVolume(next);
                try { localStorage.setItem('hwk-ambient-volume', String(next)); } catch {}
                if (engineRef.current) {
                  engineRef.current.volume = next;
                  updateScene(0.2);
                }
                if (audioElRef.current) audioElRef.current.volume = next;
              }}
            />
          </label>
        </div>
      )}
    </div>
  );
}
