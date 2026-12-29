+++
date = '2026-11-30T10:00:00-08:00'
draft = false
title = 'CS 264A L10: Probabilistic Reasoning with Arithmetic Circuits'
tags = ['Automated Reasoning']
+++

### The Network Polynomial

A Bayesian network gives each value \(x\) an **indicator** \(\lambda_x\) and a **parameter** \(\theta_{x\mid\mathbf{u}}=\Pr(x\mid\mathbf{u})\) for each parent configuration. Set an indicator to 1 if the value agrees with the evidence and 0 otherwise.

\[
f(\boldsymbol{\lambda},\boldsymbol{\theta})=\sum_{\omega}\prod_{x\in\omega}\lambda_x\prod_{x\mathbf{u}\in\omega}\theta_{x\mid\mathbf{u}}
\]

Each term represents one world. Incompatible worlds contribute zero, so evaluating the polynomial gives \(\Pr(\mathbf{e})\).

An **arithmetic circuit** shares repeated sums and products. One way to build it is to compile the network’s CNF encoding into an sd-DNNF, then replace OR gates with addition and AND gates with multiplication.

### Two Passes for Exact Marginals

1. **Upward pass** — Evaluate the leaves, then each sum and product up to the root.
2. **Downward pass** — Start with derivative 1 at the root. Use the chain rule and add contributions from all parents of a shared node.

Together the passes take linear time in the circuit size. The derivative with respect to an indicator removes the evidence on that variable.

\[
\frac{\partial f}{\partial\lambda_x}(\mathbf{e})=\Pr(x,\mathbf{e}\setminus\{X\})
\]

For evidence with positive probability, the posterior is

\[
\Pr(x\mid\mathbf{e})=\frac{\lambda_x}{f(\mathbf{e})}\frac{\partial f}{\partial\lambda_x}(\mathbf{e}).
\]

For a positive parameter, its sensitivity is

\[
\frac{\partial f}{\partial\theta_{x\mid\mathbf{u}}}(\mathbf{e})=\frac{\Pr(x,\mathbf{u},\mathbf{e})}{\theta_{x\mid\mathbf{u}}}.
\]

**Sum-product networks** use a related structure. Completeness at sum nodes and decomposability at product nodes allow linear-time marginal inference.

---

## Exam Review

* Can I convert a formula to CNF or NNF, refute it by resolution and forget a variable?
* Can I trace unit propagation in DPLL and derive a 1-UIP clause and backjump level in CDCL?
* Can I match the four SAT variants with their complexity classes and probabilistic queries?
* Can I check decomposability, determinism and smoothness, then compute consistency, conditioning, forgetting, minimum cardinality and weighted model counts?
* Can I explain how vtrees, partitions and compression distinguish SDDs from OBDDs?
* Can I estimate PSDD parameters and explain why local normalization works?
* Can I find minimal diagnoses and distinguish sufficient reasons from counterfactual changes?
* Can I run both passes of an arithmetic circuit and recover a posterior from an indicator derivative?
