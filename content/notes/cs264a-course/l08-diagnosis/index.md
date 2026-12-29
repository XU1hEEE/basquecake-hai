+++
date = '2026-11-16T10:00:00-08:00'
draft = false
title = 'CS 264A L8: Model-Based Diagnosis and Explainable AI'
tags = ['Automated Reasoning']
+++

### Model-Based Diagnosis

Suppose a system description \(\Delta\) and an observation \(\alpha\) contradict the assumption that every component works.

\[
\Delta\land\alpha\land\bigwedge_i\mathrm{ok}(c_i)\models\bot
\]

* A **conflict** is a set of components that cannot all be healthy given the observation.
* A **diagnosis** identifies faults that make the system description and observation consistent.
* In the weak fault model, a minimal diagnosis is a **minimal hitting set** of the conflicts. It must include at least one component from each conflict, and removing any component breaks that property.

For conflicts \(\{A,B\}\) and \(\{B,C\}\), the minimal diagnoses are \(\{B\}\) and \(\{A,C\}\). Only the first has minimum cardinality. Fault probabilities can give a different ranking, using weighted model counting or most probable explanation inference.

### Explaining a Classifier’s Decision

Let \(\Delta_y\) describe all inputs that receive class \(y\). For an input \(\mathbf{x}\) assigned to that class, we can ask two questions.

* **What suffices to keep the decision?** A sufficient reason is a subset-minimal assignment \(\mathbf{s}\subseteq\mathbf{x}\) with \(\mathbf{s}\models\Delta_y\). These reasons are the prime implicants that match the input.
* **What must change to reverse it?** A contrastive explanation identifies a minimal set of features whose values can change the decision. Such sets hit every sufficient reason. A single binary feature is necessary for this decision if flipping it alone changes the result.
