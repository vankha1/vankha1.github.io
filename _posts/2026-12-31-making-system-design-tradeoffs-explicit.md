---
layout: post
title: Making System Design Trade-offs Explicit
categories: [system-design]
---

A system design is more useful when it explains not only what was chosen, but why that choice fits the requirements.

## Start with the constraints

Before comparing databases, queues, or service boundaries, write down the workload and its guarantees. How many requests are expected? Which operations must be strongly consistent? How long can the system be unavailable? Which failures must be recoverable?

These constraints narrow the set of reasonable options and make discussions less dependent on personal preference.

## Compare options against failure modes

For each option, consider what happens when a dependency is slow, a message is delivered twice, or a process stops halfway through an operation. A design that looks simple during normal operation may need extra recovery logic under failure.

Capture the trade-off alongside the decision: the benefit, the cost, and the condition that would make the team revisit it. This gives future maintainers context and turns a design document into a practical guide.

## Keep the decision reviewable

Prefer a small number of explicit assumptions over a long list of unexplained components. When requirements change, revisit the assumptions first; they often reveal whether the architecture still fits.
