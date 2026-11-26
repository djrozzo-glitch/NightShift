// Estimate a steady beat grid from bass and broadband transients.
export function estimateBeatGrid(audio) {
 const hop = Math.round(audio.sampleRate / 100);
 const frameSeconds = hop / audio.sampleRate;
 const frames = Math.min(Math.floor(audio.length / hop), Math.floor(120 / frameSeconds));
 const channels = Array.from({length: audio.numberOfChannels}, (_, i) => audio.getChannelData(i));
 const onsets = new Float32Array(frames);
 const bassFilter = 1 - Math.exp(-2 * Math.PI * 160 / audio.sampleRate);
 let bass = 0, previousBass = 0, previousSignal = 0;
 for (let frame = 0; frame < frames; frame++) {
  let bassEnergy = 0, signalEnergy = 0;
  for (let i = frame * hop; i < (frame + 1) * hop; i++) {
   let sample = 0;
   for (const channel of channels) sample += channel[i];
   sample /= channels.length;
   bass += bassFilter * (sample - bass);
   bassEnergy += bass * bass;
   signalEnergy += sample * sample;
  }
  const low = Math.log1p(100 * Math.sqrt(bassEnergy / hop));
  const wide = Math.log1p(100 * Math.sqrt(signalEnergy / hop));
  onsets[frame] = Math.max(0, low - previousBass) + .35 * Math.max(0, wide - previousSignal);
  previousBass = low;
  previousSignal = wide;
 }
 if (frames < 800) return null;
 // Suppress sustained rises and keep individual transient peaks.
 const peaks = new Float32Array(frames);
 let energy = 0;
 for (let i = 1; i < frames - 1; i++) {
  if (onsets[i] >= onsets[i - 1] && onsets[i] > onsets[i + 1]) peaks[i] = onsets[i];
  energy += peaks[i] ** 2;
 }
 if (energy < .01) return null;
 const minLag = Math.floor(60 / (180 * frameSeconds));
 const maxLag = Math.ceil(60 / (70 * frameSeconds));
 const correlation = new Float32Array(maxLag * 2 + 2);
 for (let lag = minLag - 1; lag < correlation.length; lag++) {
  let product = 0;
  for (let i = lag; i < frames; i++) product += peaks[i] * peaks[i - lag];
  correlation[lag] = product / energy;
 }
 let bestLag = minLag, bestScore = 0;
 for (let lag = minLag; lag <= maxLag; lag++) {
  const bpm = 60 / (lag * frameSeconds);
  const preference = 1 - .18 * Math.abs(Math.log2(bpm / 124));
  const score = (correlation[lag] + .4 * Math.max(correlation[lag * 2 - 1], correlation[lag * 2], correlation[lag * 2 + 1])) * preference;
  if (score > bestScore) {bestLag = lag; bestScore = score;}
 }
 if (bestScore < .12) return null;
 // Refine the period and phase by finding the strongest coherent onset grid.
 let bestPeriod = bestLag, phase = 0, bestCoherence = 0;
 for (let step = -20; step <= 20; step++) {
  const period = bestLag + step * .05;
  let x = 0, y = 0;
  for (let i = 1; i < frames; i++) {
   if (!peaks[i]) continue;
   const angle = 2 * Math.PI * i / period;
   x += peaks[i] * Math.cos(angle);
   y += peaks[i] * Math.sin(angle);
  }
  const coherence = Math.hypot(x, y);
  if (coherence > bestCoherence) {
   bestPeriod = period;
   bestCoherence = coherence;
   phase = ((Math.atan2(y, x) / (2 * Math.PI) + 1) % 1) * period * frameSeconds;
  }
 }
 return {bpm: Math.round(600 / (bestPeriod * frameSeconds)) / 10, offset: phase};
}

export async function analyzeMP3(file) {
 const context = new OfflineAudioContext(1, 1, 8000);
 return estimateBeatGrid(await context.decodeAudioData(await file.arrayBuffer()));
}
