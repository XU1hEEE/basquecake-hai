+++
date = '2026-11-02T10:00:00-08:00'
draft = false
title = 'CS 264A L6: OBDDs, SDDs and Bottom-Up Compilation'
tags = ['Automated Reasoning']
+++

### Ordered Binary Decision Diagrams

An **OBDD** tests one variable at a time. Each node uses Shannon expansion to split the function into two cases.

\[
f=(X\land(f\mid X))\lor(\neg X\land(f\mid\neg X))
\]

Every path follows the same variable order, though it may skip variables. A **reduced OBDD** merges identical subgraphs and removes tests whose branches lead to the same result. This gives a canonical representation for a fixed order. Changing the order can change the size exponentially.

### Sentential Decision Diagrams

An **SDD** uses a binary tree called a **vtree**. Its leaves are variables. Each internal node divides the variables into a left set \(\mathbf{X}\) and a right set \(\mathbf{Y}\).

\[
f(\mathbf{X},\mathbf{Y})=\bigvee_{i=1}^k(p_i(\mathbf{X})\land s_i(\mathbf{Y}))
\]

The **primes** partition the assignments on the left. Each prime selects a **sub** on the right.

1. No two primes can hold together.
2. Every assignment satisfies some prime.
3. Each prime is satisfiable.

**Compression** merges cases with equivalent subs. **Trimming** removes trivial decompositions. Together they give a canonical SDD for a fixed vtree. A right-linear vtree recovers the OBDD case, while other trees can yield exponentially smaller diagrams.

### Bottom-Up Compilation

Compile each clause separately, then use **Apply** to combine diagrams with AND or OR under a shared order or vtree. A cache avoids repeating work on the same pair of nodes. Searching for a better vtree can reduce intermediate circuit sizes.
