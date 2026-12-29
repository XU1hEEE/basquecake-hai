+++
date = '2026-10-19T10:00:00-07:00'
draft = false
title = 'CS 264A L4: Tractable Circuits and Decomposability'
tags = ['Automated Reasoning']
+++

### Knowledge Compilation

When many questions share the same constraints, the expensive work can happen once.

1. **Offline**, compile the constraints into a Boolean or arithmetic circuit.
2. **Online**, answer supported queries in polynomial time in the size of that circuit.

The compiled circuit itself can be large, so the choice of representation matters.

### Decomposable Negation Normal Form

An NNF circuit is **decomposable** if the children of every AND gate mention disjoint sets of variables.

\[
\mathrm{Vars}(C_i)\cap\mathrm{Vars}(C_j)=\emptyset \quad (i\ne j)
\]

For example, \((A\lor B)\land(C\lor D)\) is decomposable. Replacing \(C\) with \(A\) makes the two sides share a variable. With disjoint variables, any satisfying assignment on one side can be combined with any satisfying assignment on the other.

### Linear-Time Operations on DNNF

* **Consistency** can be checked from the leaves up. An AND needs all children to be consistent. An OR needs just one.
* **Conditioning** substitutes the observed truth values and preserves decomposability.
* **Forgetting** replaces both polarities of each forgotten variable with true.
* **Clausal entailment** holds when conditioning on the negation of the clause leaves an inconsistent circuit.
* **Minimum cardinality** counts the fewest true variables in a model. Assign positive literals cost 1 and negative literals cost 0. Add costs at AND gates and take the minimum at OR gates.

### Top-Down Compilation

An exhaustive DPLL search can produce a **Decision-DNNF**. Branches record case splits, independent components become AND gates, and caching lets repeated subproblems share a single subcircuit.
