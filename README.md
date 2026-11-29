# Rubik's Cube solver

[![rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![Rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Tidaksukasatir/rubiks-cube-solver-2/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![Reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Tidaksukasatir/rubiks-cube-solver-2/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

A solver for the [rubiks-cube-solver-01-run-20261129](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129) bounty: given 10 scrambled 3x3x3 cubes (16–18 move scrambles), find the shortest solutions in the half-turn metric.

## How it works

Kociemba's two-phase algorithm (the kit's `twophase.mjs`, derived from cubejs 1.3.2, MIT — see NOTICE), run twice per cube: once on the cube and once on its inverse, each with a fixed 25M-node budget, keeping the shorter solution. Inverting a solution of the inverse cube gives a solution of the original of the same length, and the two searches walk different trees, so the best of the two beats either alone. The budget is counted in search nodes, never the clock, so the two grading runs answer byte for byte the same.

On the practice set this scores ~690,000 of 1,000,000 (baseline: 564,967), with solutions of 16–21 moves against pars of 14–16.

## Layout

- `main.ts` — the entry: reads `/input/<id>/cube.txt`, writes `/output/<id>/solution.txt`
- `cube.mjs`, `twophase.mjs` — the kit's cubie model and two-phase search (MIT, see NOTICE)
- `NOTICE`, `LICENSE` — upstream licences

## Local run

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```
