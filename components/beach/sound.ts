// Music from the DJ, waves, and fireworks. Browsers allow sound only after a tap, so start() is called from one.
import { clamp } from './paint';

const at = (name: string) => `/sounds/${name}.mp3`;

export function makeSound() {
  let ac: AudioContext | null = null, all: GainNode, music: GainNode, far: BiquadFilterNode, song: HTMLAudioElement, bed: GainNode, sea: GainNode, boom: AudioBuffer | null = null, bedOn = false, wanted = false, booms = 0;
  const load = (name: string) => fetch(at(name)).then(r => r.arrayBuffer()).then(b => ac!.decodeAudioData(b));
  const ease = (p: AudioParam, v: number, s: number) => p.setTargetAtTime(v, ac!.currentTime, s / 3);

  const build = () => {
    ac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const limit = ac.createDynamicsCompressor(); limit.threshold.value = -10; limit.ratio.value = 6;
    all = ac.createGain(); all.gain.value = 0; all.connect(limit); limit.connect(ac.destination);
    song = new Audio(at('beach-music')); song.loop = true; song.preload = 'auto';
    far = ac.createBiquadFilter(); far.type = 'lowpass'; far.frequency.value = 2500; music = ac.createGain(); music.gain.value = 0;
    ac.createMediaElementSource(song).connect(far); far.connect(music); music.connect(all);
    bed = ac.createGain(); bed.gain.value = 0; bed.connect(all);
    // Waves: soft noise that swells and falls.
    const n = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = n.getChannelData(0); let low = 0;
    for (let i = 0; i < d.length; i++) { low = low * .97 + (Math.random() * 2 - 1) * .03; d[i] = low * 3.2; }
    for (let i = 0; i < 4000; i++) { const k = i / 4000; d[d.length - 4000 + i] = d[d.length - 4000 + i] * (1 - k) + d[i] * k; }
    const wind = ac.createBufferSource(); wind.buffer = n; wind.loop = true; wind.loopStart = 4000 / ac.sampleRate;
    sea = ac.createGain(); sea.gain.value = .16; const swell = ac.createGain(), slow = ac.createOscillator(); slow.frequency.value = .11; swell.gain.value = .1; slow.connect(swell); swell.connect(sea.gain); wind.connect(sea); sea.connect(all); wind.start(); slow.start();
    load('firework').then(b => { boom = b; }, () => {});
  };
  const startBed = () => {
    bedOn = true;
    load('fireworks').then(b => { const s = ac!.createBufferSource(); s.buffer = b; s.loop = true; s.connect(bed); s.start(); }, () => { bedOn = false; });
  };

  return {
    get on() { return wanted; },
    start() { if (!ac) build(); wanted = true; ac!.resume(); song.play().catch(() => {}); ease(all.gain, 1, 1.2); },
    // Fades out instead of stopping at once: when muted, when the tab is hidden and when people leave the beach.
    stop(seconds = .8) {
      if (!ac) return; wanted = false; ease(all.gain, 0, seconds);
      setTimeout(() => { if (!wanted) { song.pause(); ac!.suspend(); } }, seconds * 1000 + 250);
    },
    // near: 1 beside the DJ, 0 at the far end of the beach. show: seconds after midnight.
    place(near: number, show: number) {
      if (!ac || !wanted) return;
      const party = show >= 0 && show < 3600, over = show >= 3600;
      ease(far.frequency, 1100 + near * near * 15000, .5);
      ease(music.gain, over ? 0 : (.16 + near * .5) * (party ? .6 : 1), over ? 5 : .7);
      if (show > -20 && !bedOn && !over) startBed();
      ease(bed.gain, party ? .55 : 0, party ? .5 : 3);
    },
    boom(x: number, size: number) {
      if (!ac || !wanted || !boom || booms > 5) return;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = boom; s.playbackRate.value = .72 + Math.random() * .4; g.gain.value = clamp(size, .3, 1.2) * .5;
      if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = (x - .5) * 1.2; s.connect(g); g.connect(p); p.connect(all); } else { s.connect(g); g.connect(all); }
      booms++; s.onended = () => { booms--; }; s.start(ac.currentTime + .12);
    },
    shutter() {
      if (!ac || !wanted) return;
      for (const [t, f] of [[0, 2600], [.07, 1900]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.07, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.0005, ac.currentTime + t + .035); o.connect(g); g.connect(all); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + .05); }
    }
  };
}
export type Sound = ReturnType<typeof makeSound>;
