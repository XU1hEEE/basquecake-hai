+++
date = '2026-09-28T10:00:00-07:00'
draft = false
title = 'CS 264A L1: Propositional Logic and Quantified Boolean Formulas'
tags = ['Automated Reasoning']
+++

### Syntax and Semantics

* **Syntax** specifies how to combine Boolean variables with connectives such as \(\neg, \land, \lor, \Rightarrow\) and \(\Leftrightarrow\).
* **Semantics** tells us when a formula is true. A world \(\omega\) assigns a truth value to every variable. If it satisfies \(\alpha\), we write \(\omega \models \alpha\) and call it a **model** of \(\alpha\).

| Question | Test |
| --- | --- |
| Is \(\alpha\) satisfiable? | At least one world satisfies it. |
| Is \(\alpha\) valid? | Every world satisfies it, so \(\neg\alpha\) is unsatisfiable. |
| Does \(\Delta\) entail \(\alpha\)? | No model of \(\Delta\) violates \(\alpha\). Test \(\Delta \land \neg\alpha\) for unsatisfiability. |
| Are two formulas equivalent? | They have exactly the same models. |

### Normal Forms

A **literal** is a variable or its negation. A clause joins literals with OR. A term joins them with AND.

* **Conjunctive normal form (CNF)** joins clauses with AND. SAT solvers commonly take CNF as input.
* **Disjunctive normal form (DNF)** joins terms with OR. One consistent term suffices to show satisfiability.
* **Negation normal form (NNF)** allows AND and OR gates with negations only on variables. A circuit can reuse subformulas by sharing nodes.

### Conditioning and Quantification

Conditioning \(\alpha \mid X\) sets \(X\) to true and simplifies the formula. **Shannon expansion** combines both possible cases.

\[
\alpha \equiv (X \land (\alpha \mid X)) \lor (\neg X \land (\alpha \mid \neg X))
\]

* **Existential quantification** forgets \(X\) by taking the OR of the two conditioned formulas.
* **Universal quantification** takes their AND. Both settings must work.

Order matters. In \(\forall Y\,\exists X\,(X \Leftrightarrow Y)\), I can choose \(X\) to match \(Y\). If I choose \(X\) first, I cannot match both values of \(Y\).

### Logic in AI

In [Three Modern Roles for Logic in AI](https://arxiv.org/abs/2004.08599), Adnan Darwiche describes how circuits can speed up repeated queries, incorporate domain rules into learning, and explain or verify a model’s predictions.

*UCLA COM SCI 264A · Automated Reasoning, Theory and Applications · Fall 2026 · Prof. Adnan Darwiche*

These weekly notes follow the course modules. I use the slides for assignment-specific notation.
