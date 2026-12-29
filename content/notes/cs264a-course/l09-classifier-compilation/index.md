+++
date = '2026-11-23T10:00:00-08:00'
draft = false
title = 'CS 264A L9: Explainable AI and Classifier Compilation'
tags = ['Automated Reasoning']
+++

### Complete Reasons, Bias and Robustness

The **complete reason** for a decision is the disjunction of all its sufficient reasons. Each one describes a way to keep the prediction fixed.

Suppose a classifier accepts an input when \(A\lor(B\land C)\) holds. At the all-true input, \(A\) alone suffices, as do \(B\) and \(C\) together. To reverse the decision, we must flip \(A\) and at least one of the other two features.

* **Robustness** measures how many changes the prediction can withstand. This input is 1-robust. The nearest input with a different label is two flips away.
* **Decision bias** asks whether changing only protected features can reverse the prediction. If only \(A\) is protected, the reason \(B\land C\) keeps this prediction fixed. If both \(A\) and \(B\) are protected, changing them together can reverse it.

### Compiling Classifiers into Circuits

A circuit that preserves the classifier’s decisions can answer these questions across the input space. The encoding depends on the model.

| Model | Compilation strategy |
| --- | --- |
| Naive Bayes | Express the decision as a weighted threshold \(\sum_i w_i x_i\ge T\). Reuse equivalent partial sums in a decision diagram. |
| Decision tree | Translate each path to a target-class leaf into a conjunction and join those paths with OR. |
| Random forest | Combine tree outputs with a voting rule using circuit operations. |
| Binary neural network | Encode neurons with weights and activations in \(\{-1,1\}\) as threshold gates, then compose the layers. |
