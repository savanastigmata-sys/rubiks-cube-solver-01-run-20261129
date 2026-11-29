// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261129.
//
// One program answers all 10 cubes of a set in one run. Each cube is a
// 54-letter facelet string at /input/<id>/cube.txt; the answer is a move
// string at /output/<id>/solution.txt.
//
// Method: Herbert Kociemba's two-phase algorithm (twophase.mjs). The
// house baseline takes the FIRST solution of at most 22 moves; this
// entry keeps searching for shorter ones until a fixed node budget is
// spent, which is what beats the baseline: on the practice set it finds
// 16-21 move solutions where the baseline finds 21-22.
//
// The budget is counted in search nodes, never in wall-clock time, so
// two runs on the same set write the same bytes (the grader runs every
// entry twice and the outputs must match). 25,000,000 nodes a cube
// costs about 12 seconds for the whole set on one CPU, well inside the
// 60-second wall budget with room for a slower grader CPU.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Search nodes spent on one cube. 25M nodes finds 16-21 move solutions
// on the practice set (score ~662,000) in ~12s on one CPU.
const NODES_PER_CUBE = 25_000_000;
// Longest solution accepted (the half-turn metric; the baseline's cap).
const MAX_LENGTH = 22;
// Node cap for the fallback first-solution search, so it too is bounded.
const FALLBACK_NODES = 50_000_000;

// Solves one cube: keep searching for shorter solutions inside the
// node budget; if none fits, take the first solution found, which the
// baseline's own search reaches quickly, so the cube is still answered.
// Every solution is replayed on a copy of the cube before it is
// written: a solution that does not solve its cube is never emitted.
function solveCube(cube) {
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE, first: false });
  if (moves === null || !cube.clone().apply(moves).isSolved()) {
    ({ moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: FALLBACK_NODES, first: true }));
  }
  if (moves === null || !cube.clone().apply(moves).isSolved()) return [];
  return moves;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(cube);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
