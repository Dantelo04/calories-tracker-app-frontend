// Photos aren't stored, so meal cards use a deterministic gradient stand-in.
// Same id always maps to the same gradient for a stable look across renders.
const PALETTE: [string, string][] = [
  ["#7a5a2c", "#caa15a"],
  ["#1c3a5a", "#5AC8FA"],
  ["#3a5a2a", "#7bb775"],
  ["#5a2c4a", "#c97fb0"],
  ["#2c4a5a", "#5ac8b0"],
  ["#4a3a5a", "#8f7bc9"],
];

export function thumbFor(seed: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}
