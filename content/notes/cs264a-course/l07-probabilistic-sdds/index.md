+++
date = '2026-11-09T10:00:00-08:00'
draft = false
title = 'CS 264A L7: Probabilistic SDDs and Learning with Knowledge'
tags = ['Automated Reasoning']
+++

### From Logic to Probability

A **probabilistic sentential decision diagram (PSDD)** assigns each branch \((p_i,s_i)\) a nonnegative probability \(\theta_i\). At each decision node the probabilities sum to one. A leaf gives probabilities for a variable’s two values.

* Logical constraints give impossible worlds zero probability. If every feasible choice has positive weight, the support is exactly the set of models.
* The primes partition the cases and the two sides use disjoint variables. Local normalization therefore gives a normalized distribution without a separate partition function.
* Marginals, conditionals and most probable explanations are tractable. A shared vtree also allows efficient computation of KL divergence between two PSDDs.

### Learning Parameters

With **complete data**, each example selects one branch at each decision node it visits. The maximum likelihood estimate for a visited node is the fraction of visits that take branch \(i\).

\[
\hat{\theta}_i=\frac{\mathrm{count}(n,i)}{\sum_j\mathrm{count}(n,j)}
\]

With **missing data**, expectation maximization alternates between computing expected counts using exact inference and normalizing those counts to update the parameters.

### Learning Under Constraints

For a route model, compile the rules for valid routes into an SDD first. The training data can then change how likely each route is while the circuit rules out invalid routes. The same idea applies to rankings and schedules.
