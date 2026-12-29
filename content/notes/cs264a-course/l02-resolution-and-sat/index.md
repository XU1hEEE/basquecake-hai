+++
date = '2026-10-05T10:00:00-07:00'
draft = false
title = 'CS 264A L2: Resolution and Satisfiability'
tags = ['Automated Reasoning']
+++

### Resolution by Refutation

The **resolution rule** combines two clauses that contain opposite literals.

\[
\frac{\alpha \lor X \qquad \beta \lor \neg X}{\alpha \lor \beta}
\]

Whatever value \(X\) takes, at least one of \(\alpha\) and \(\beta\) must hold. This makes the rule sound.

* **Refutation completeness** means that resolution can derive the empty clause \(\bot\) from any unsatisfiable CNF.
* **Entailment** can be tested by adding the negated claim to the premises and looking for a contradiction.
* **Directional resolution** eliminates \(X\). Add all resolvents on \(X\), then discard the original clauses mentioning it. The result represents \(\exists X\,\Delta\).

### Complete SAT Solvers

**DPLL** simplifies a formula before branching. Unit propagation forces the last remaining literal of an unsatisfied clause. Pure literal elimination satisfies a literal that occurs with only one polarity. If variables remain, the solver branches and backtracks as needed.

**Conflict-driven clause learning (CDCL)** uses the conflict to prune later searches.

1. Record decisions and forced assignments in an implication graph.
2. When a clause becomes false, trace the conflict back to the first unique implication point (1-UIP) and learn a clause.
3. Jump back to the level where the learned clause forces a new assignment.

Two watched literals reduce the work of propagation. Restarts let the solver try a new search order while keeping learned clauses.

### Local Search

GSAT and WalkSAT start with a complete assignment and flip variables to satisfy more clauses. Random moves can help escape local optima. Finding a model proves satisfiability, but exhausting the search budget leaves the question open.
