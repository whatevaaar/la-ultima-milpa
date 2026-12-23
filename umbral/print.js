import * as M from "three/webgpu";
import { randomStream } from "./game/raid.js";

// Small repeating ink plates. Independent random streams keep the field, materials
// and encounters reproducible even when the number of details changes.
export function plate(kind) {
  const size = 256,
    pixels = new Uint8Array(size * size * 4);
  const rand = randomStream(900);
  const wood = kind === "wood" || kind === "paint";
  const field = kind === "earth";
  const noise = Float32Array.from({ length: 1024 }, () => rand() - 0.5);
  function grain(x, y, n) {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j;
    const at = (a, b) => noise[(a % n) + 32 * (b % n)];
    return (
      (1 - u) * ((1 - v) * at(i, j) + v * at(i, j + 1)) +
      u * ((1 - v) * at(i + 1, j) + v * at(i + 1, j + 1))
    );
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size;
      const mottling = grain(u * 8, v * 8, 8),
        coarse = grain(u * 32, v * 32, 32);
      const ragged = mottling * 9 + coarse * 2 + rand();
      const stroke = wood
        ? x * 2 + ragged + Math.sin(v * 12.566) * 2
        : y + x + ragged;
      const hatch = Math.cos((stroke * Math.PI) / 4) > 0.45 - mottling * 0.6;
      const cross =
        Math.sin(((x - y + ragged) * Math.PI) / 6) > 0.58 &&
        coarse + mottling < -0.2;
      const edge = wood ? Math.min(x, 255 - x, y, 255 - y) : 99;
      const wear = kind === "paint" && coarse + mottling + rand() * 0.15 > 0.46;
      let tone = 208 + mottling * 65 + coarse * 55 + rand() * 32;
      if (hatch) tone *= field ? 0.78 : 0.62;
      if (cross) tone *= 0.45;
      if (wood && edge < 2 + ragged * 0.45) tone *= 0.26;
      if (wood && edge >= 3 && edge < 5) tone += 42;
      const offset = (x + y * size) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const paint = wear ? [1, 0.44, 0.19][channel] : 1;
        pixels[offset + channel] = Math.min(
          255,
          Math.max(0, Math.round(tone * paint)),
        );
      }
      pixels[offset + 3] = 255;
    }
  const texture = new M.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = M.RepeatWrapping;
  if (field) texture.repeat.set(24, 24);
  texture.generateMipmaps = true;
  texture.minFilter = M.LinearMipmapLinearFilter;
  texture.magFilter = M.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}
export function materialFactory() {
  const plates = new Map();
  return (color) => {
    const kind = {
      [0x80432a]: "wood",
      [0x246964]: "paint",
      [0x387975]: "paint",
      [0xd7a577]: "adobe",
      [0x67524a]: "earth",
    }[color];
    if (!kind) return new M.MeshStandardMaterial({ color, roughness: 0.85 });
    if (!plates.has(kind)) plates.set(kind, plate(kind));
    const material = new M.MeshStandardMaterial({
      color,
      map: plates.get(kind),
      roughness: 1,
    });
    material.color.multiplyScalar(1.27);
    return material;
  };
}
