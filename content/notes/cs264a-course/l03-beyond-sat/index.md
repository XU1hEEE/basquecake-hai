+++
date = '2026-10-12T10:00:00-07:00'
draft = false
title = 'CS 264A L3: Beyond SAT and Complexity Classes'
tags = ['Automated Reasoning']
+++

### Optimization and Proofs

* **MAX-SAT** asks how many clauses can be satisfied at once. Weighted partial MAX-SAT requires every hard clause to hold and minimizes the total weight of violated soft clauses.
* **UNSAT certificates** let an independent checker verify a solver’s conclusion. A resolution proof ends with the empty clause. RUP and DRAT are common proof formats.

### Counting and Quantifiers

Changing “at least one” to “more than half” changes the decision problem. The same distinction appears in probabilistic inference.

| Problem | Question | Class | Related inference |
| --- | --- | --- | --- |
| SAT | Does any assignment work? | \(\mathrm{NP}\) | Most probable explanation (MPE) threshold |
| MAJ-SAT | Do most assignments work? | \(\mathrm{PP}\) | Marginal probability |
| E-MAJ-SAT | Is there an \(X\) for which most \(Y\) work? | \(\mathrm{NP}^{\mathrm{PP}}\) | Maximum a posteriori (MAP) threshold |
| MAJ-MAJ-SAT | For most \(X\), do most \(Y\) work? | \(\mathrm{PP}^{\mathrm{PP}}\) | Same-decision probability |

### Weighted Model Counting

Give each literal a weight. Multiply the weights within a satisfying world, then sum over all satisfying worlds.

\[
\mathrm{WMC}(\Delta,w)=\sum_{\omega \models \Delta}\prod_{\ell \in \omega} w(\ell)
\]

A Bayesian network encoding uses **indicators** to select values and **parameters** to supply conditional probabilities. With unit indicator weights and parameter weights \(\Pr(x\mid\mathbf{u})\), adding evidence to the encoding restricts the sum to compatible worlds. Their total weight gives the probability of the evidence.
