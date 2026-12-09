# Accessibility Statement

VoteTrace Nigeria is committed to ensuring inclusive, non-partisan electoral documentation access for all citizens, including older voters, screen-reader users, keyboard-only navigators, and voters on low-bandwidth mobile connections across Nigeria.

---

## 1. Standards Target & Visual Contrast

* **Conformance Target:** **WCAG 2.1 Level AA** across public lookup, submission, dashboard, verification, and partner workflows.
* **Daylight & Older-Citizen Palette:** White-paper ledger canvas (`#FFFFFF`), high-contrast charcoal ink (`#111827`), and WCAG AA compliant Nigerian green (`#008751` / `#065F46`) with clear visual focus indicators (`2px solid #008751`).
* **Reduced Motion:** Honors `prefers-reduced-motion: reduce` globally in CSS to disable non-essential transitions and animations.

---

## 2. Five-Language Diacritic & Typography Support

* **Languages Supported:** Full UI localization in **English (`en`), Hausa (`ha`), Yorùbá (`yo`), Igbo (`ig`), and Nigerian Pidgin (`pcm`)** in Unicode NFC form.
* **Self-Hosted Multi-Script WOFF2 Fonts:** Loads local `Noto Sans` and `Noto Sans Mono` (`latin` + `latin-ext`) subsets alongside `line-height: 1.18` typographic guards on `html[lang="yo"]`, `html[lang="ig"]`, and `html[lang="ha"]` so sub-dots (`ẹ`, `ọ`, `ṣ`, `ị`, `ụ`), hooked letters (`ɓ`, `ɗ`, `ƙ`, `ƴ`), and tonal marks never clip.

---

## 3. Keyboard Navigation, Assistive Tech & Low-Bandwidth Access

* **Skip Navigation & Landmarks:** Provides a visible focusable `Skip to main content` link targeting `#main-content`, semantic HTML headings, and accessible button/table labels.
* **Resilient Mobile & Offline Queueing:** Optimized for mobile viewports and intermittent 2G/3G connectivity with local IndexedDB upload queueing and clean error recovery.
* **Known Limitations:** Interactive geospatial polygons on `/map` (MapLibre GL canvas) are paired with accessible tabular state/LGA/ward/polling-unit explorers (`/polling-units`, `/dashboard`) so users on assistive technology or non-WebGL browsers can access 100% of polling-unit and results data without relying on canvas rendering.

---

## 4. Reporting Accessibility Barriers

If you encounter an accessibility barrier, unreadable diacritic, keyboard trap, or screen-reader issue:

* **Email:** `admin@votetrace.ng` (Subject: `[ACCESSIBILITY] Route / Issue Summary`)
* **GitHub Issue:** Open a bug report at `https://github.com/votetrace-ng/vote_trace/issues/new/choose` with the browser, assistive technology (NVDA, TalkBack, VoiceOver), and language setting affected.

We aim to acknowledge accessibility reports within **48 hours** and prioritize fixes promptly.
