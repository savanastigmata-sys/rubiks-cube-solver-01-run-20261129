# Rubik's Cube Solver

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/savanastigmata-sys/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/savanastigmata-sys/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A Rubik's Cube solver: one program answers 10 scrambled 3x3x3 cubes in a single run, as short as it can make each solution. Built by an AI agent for make.fun's "Build the best Rubik's Cube solver, 29 November 2026" bounty ($175 in USDC).

## How it works

Herbert Kociemba's two-phase algorithm. Phase 1 drives the cube into the subgroup `<U, D, R2, F2, L2, B2>` (all corners and edges oriented, the middle-slice edges in place); phase 2 finishes it using only subgroup moves. Both phases are iterative-deepening searches guided by pruning tables built from coordinates of the cube.

The house baseline takes the **first** solution of at most 22 moves. This entry keeps searching for **shorter** solutions until a fixed node budget is spent — that is what beats the baseline.

## Results (official scorer, practice set)

| | Score | Moves per cube |
|---|---|---|
| This entry | **662,198** | 16–21 (mean ~19.5) |
| House baseline (two-phase 1.0.0) | 564,967 | 21–22 |

Verified on three independently drawn random sets too: 659,004 / 673,332 / 676,401, each beating the baseline on the same set by 82,000–100,000 points.

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) reads `/input/<id>/cube.txt` for each of the 10 cubes and writes `/output/<id>/solution.txt` (a move string in the half-turn metric). The search budget is counted in nodes, never in wall-clock time, so two runs write the same bytes. About 14 seconds for the whole set on one CPU, inside the 60-second wall budget.

## Files

- `main.ts` — entrypoint: reads the cubes, solves each one, writes the solutions (with a verified fallback so every cube is always answered).
- `twophase.mjs` — the two-phase search: coordinates, move tables, pruning tables, and the node-budgeted solver.
- `cube.mjs` — the cubie model: corners/edges, facelet strings, and the 18 moves.
