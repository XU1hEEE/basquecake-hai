+++
date = '2026-10-26T10:00:00-07:00'
draft = false
title = 'CS 264A L5: Determinism, Smoothness and the Knowledge Compilation Map'
tags = ['Automated Reasoning']
+++

### Two Conditions on OR Gates

* **Determinism** means no two children can be true at once. For distinct children, \(C_i\land C_j\models\bot\).
* **Smoothness** means all children mention the same variables. If one child lacks \(X\), conjoin it with \(X\lor\neg X\). This preserves its meaning and keeps a decomposable, deterministic circuit decomposable and deterministic.

### Counting Without Double Counting

Consider \(A\lor B\). Adding the counts for \(A\) and \(B\) counts the world where both are true twice. Split the cases into \(A\) and \(\neg A\land B\) to remove the overlap. Then smooth the first case.

\[
(A\land(B\lor\neg B))\lor(\neg A\land B)
\]

The first branch has two models and the second has one. The result is **three**.

On a smooth, deterministic, decomposable circuit (sd-DNNF), the same calculation works in one bottom-up pass. Give literals their weights, multiply at AND gates and add at OR gates. Smoothness accounts for the factor \(w(X)+w(\neg X)\) when a branch leaves \(X\) unconstrained.

### The Knowledge Compilation Map

Darwiche and Marquis compare **succinctness** (how small the circuit can be) with **tractability** (which operations are efficient) in [A Knowledge Compilation Map](https://www.jair.org/index.php/jair/article/view/10311/24622).

Each step below adds restrictions to the representation. All four languages support consistency and clausal entailment.

| Language | Added structure | Counting | Combining two circuits |
| --- | --- | --- | --- |
| DNNF | Decomposable AND gates | Hard in general | Hard in general |
| d-DNNF | Deterministic OR gates | Polynomial | Hard in general |
| SDD | Partitions guided by a variable tree | Polynomial | Polynomial for unreduced diagrams sharing a tree |
| OBDD | Fixed linear variable order | Polynomial | Polynomial with a shared order |

For equivalence checks, canonical diagrams are especially useful. Two functions with the same canonical representation under a fixed tree or order are equivalent.
