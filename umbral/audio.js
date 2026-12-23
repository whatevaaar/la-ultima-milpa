export function landscape(ctx) {
  const out = ctx.createGain();
  out.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function layer(hz, pan, level, duration) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      volume = ctx.createGain(),
      ear = ctx.createStereoPanner();
    src.buffer = noise;
    filter.frequency.value = hz;
    ear.pan.value = Math.max(-1, Math.min(1, pan));
    volume.gain.value = level;
    src.connect(filter).connect(volume).connect(ear).connect(out);
    src.loop = true;
    src.start(0, Math.random() * 2);
    if (duration) {
      volume.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + duration,
      );
      src.stop(ctx.currentTime + duration);
    }
    return filter;
  }
  const wind = layer(280, 0, 0.065);
  return {
    out,
    layer,
    update(t, volume, night) {
      out.gain.setTargetAtTime(volume, ctx.currentTime, 0.04);
      wind.frequency.value =
        (night ? 190 : 350) + 100 * Math.sin(t * 0.71) + 46 * Math.sin(t * 2);
    },
  };
}
