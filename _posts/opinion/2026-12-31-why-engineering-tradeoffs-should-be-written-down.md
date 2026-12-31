---
layout: post
title: Why Engineering Trade-offs Should Be Written Down
categories: [opinion]
---

Engineering decisions are often described as if one option were simply “better.” In practice, most choices exchange one property for another: lower latency may require more infrastructure, while stronger consistency may limit availability during a failure.

Writing down the trade-off makes the decision easier to review. A useful note records the requirement, the options considered, the reason for the choice, and the risks the team accepts. It does not need to be long; it needs to preserve the context that would otherwise disappear from a meeting.

This habit also makes future changes less personal. When requirements or traffic patterns shift, the team can revisit the original assumptions and decide whether the old choice still fits. The record is not a promise to keep the decision forever. It is a way to change it deliberately.
