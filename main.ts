// Rubik's Cube solver for rubiks-cube-solver-01-run-20261129.
//
// Two-phase search (Kociemba, as the kit's twophase.mjs implements it: phase 1 to
// the subgroup <U, D, R2, F2, L2, B2>, phase 2 inside it), run twice per cube:
// once on the cube itself and once on its inverse, each with the same fixed
// node budget, keeping the shorter solution. Inverting a solution of the
// inverse cube gives a solution of the original of the same length, and the
// two searches walk different trees, so the best of the two beats either
// alone. Deterministic: the budget is counted in search nodes, never the
// clock, so the two grading runs answer byte for byte the same.
//
// Budget: 25M nodes per search, 50M per cube, 500M for the set. At the node
// rate measured on this machine (~23M nodes/s) that is ~23s of the 60s wall,
// with the table build (~1.5s) on top.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES = 25_000_000;

/** The inverse cube state: C * Cinv = Cinv * C = solved. */
function inverseCube(c: Cube): Cube {
  const cp = new Array(8);
  const co = new Array(8);
  const ep = new Array(12);
  const eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    const cub = c.cp[i];
    cp[cub] = i;
    co[cub] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    const e = c.ep[i];
    ep[e] = i;
    eo[e] = c.eo[i];
  }
  return new Cube({ cp, co, ep, eo });
}

/** The inverse of a move list: reverse the order, invert each move. */
function invMoves(ms: number[]): number[] {
  return ms.map((m) => ((m / 3) | 0) * 3 + (2 - (m % 3))).reverse();
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best: number[] | null = solve(cube, { maxLength: 22, nodes: NODES }).moves;
  const inv = solve(inverseCube(cube), { maxLength: 22, nodes: NODES }).moves;
  if (inv !== null) {
    const x = invMoves(inv);
    if (best === null || x.length < best.length) best = x;
  }
  if (best === null || !cube.clone().apply(best).isSolved()) {
    // Fallback: the baseline's own first solution. Should not happen, but
    // every cube must be answered.
    best = solve(cube, { maxLength: 22, first: true }).moves
      ?? solve(cube, { maxLength: 30, first: true }).moves;
  }
  if (best === null) throw new Error(`${id}: no solution found`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
