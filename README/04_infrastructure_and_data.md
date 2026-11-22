# 🏛️ Four Cross-Suite Infrastructure Layers

> **Part of Comic-OS Documentation**  
> [⬅️ Return to Table of Contents](../README.md)

---

## Overview

Beneath the visual dashboard and creative tools, Comic-OS operates on a rigorous 4-layer analytical architecture ensuring that all market numbers, forecasting scores, and user data remain statistically sound, persistent, and verifiable.

---

### Layer A: Data Provenance Standard (`provenance_model.py`)
Every metric rendered in the UI carries an immutable metadata envelope defining:
* **Source Attribution:** Where the datum originated (e.g., Amazon API, Goodreads scraper, user input).
* **UTC Timestamp:** Exact timestamp of data ingestion.
* **Confidence Score:** Statistical confidence rated from 0% to 100%.
* **Confidence Interval:** Range of statistical error.
* **Epistemic Data Type:** Explicit classification into:
  - `OBSERVED` (directly recorded fact)
  - `ESTIMATED` (heuristically inferred value)
  - `STATISTICAL_PREDICTION` (modeled regression forecast)
  - `EDITORIAL_ASSESSMENT` (human subjective judgment)

---

### Layer B: Hierarchical Comic Ontology (`db_comic_ontology.py`)
A normalized relational publishing schema stored in `workspace.db` mapping the real-world complexity of comic publishing:

$$\text{Franchise} \longrightarrow \text{Series} \longrightarrow \text{Volume} \longrightarrow \text{Edition} \longrightarrow \text{Creative Team}$$

* **Identity Resolution:** Bidirectional mapping between ISBN-10, ISBN-13, and Amazon ASINs with automated check-digit validation.
* **Multi-Format Parity:** Preserves relationships between print paperbacks, collector hardcovers, digital Kindle editions, and Webtoon vertical scrolls.

---

### Layer C: Historical Time-Series Warehouse (`db_historical_warehouse.py`)
Longitudinal tracking of market telemetry over days, weeks, and seasons:
* Best Seller Rank (BSR) velocity curves.
* Pricing shifts, promotional discounts, and box-set bundling events.
* Review accumulation velocity and rating divergence analysis.
* Category median sales volumes for benchmark comparison.

---

### Layer D: Model Validation & Cross-Suite Pipeline (`cross_suite_pipeline.py`)
Automated data synthesis pipeline:
* Aggregates telemetry across all 14 suites into cohesive executive opportunity briefings.
* **MAPE Validation:** Mean Absolute Percentage Error validation testing prediction accuracy against real historical outcomes.
* **COS Calibration:** Empirically fine-tunes the Commercial Opportunity Score weighting factors.
