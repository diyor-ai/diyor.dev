---
title: Support RAG eval — multilingual help-centre bot (fictional store)
summary: "A support bot designed to answer questions in English, Russian or Uzbek only from 25 help pages of a fictional store, citing its sources and refusing when the answer isn't there. Pre-registered evaluation: 18/30 correct answers; all 10 out-of-scope questions refused, but 10 answerable ones were refused too."
order: 3
stats: [["18/30", "correct answers"], ["23/30", "correct page in top 5"]]
tags: [Python, FastAPI, multilingual-e5, BM25 + RRF, Claude API, pytest + CI]
repo: https://github.com/diyor-ai/support-rag-eval
---
> **Fictional company, demo data.** Kettlewick Home, its policies and all 25 help pages are invented.

## What it is
A retrieval-augmented support bot for a made-up home-goods store, Kettlewick Home. Customers ask in English, Russian or Uzbek; the help pages are in English. The bot is designed to answer only from those 25 pages, to cite the pages it used, and to say so when the answer is not in them. The point of the project is the evaluation: a pre-registered protocol, a frozen question set, one test run, and results reported with confidence intervals and with their limitations.

<figure class="video-fig video-fig--capped">
<video controls preload="none" playsinline width="720" height="714" poster="/media/support-rag-eval-demo-poster.webp" aria-label="Support RAG eval demo: questions in English and Uzbek answered with sources, an out-of-scope Russian question refused">
<source src="/media/support-rag-eval-demo.mp4" type="video/mp4">
</video>
<figcaption>Demo: a question in English and one in Uzbek answered with clickable sources, and a Russian out-of-scope question refused. Video, 54 s, no sound.</figcaption>
</figure>

## How it works
The 25 help pages are split into 83 chunks; there is no vector database, only a numpy matrix. In the primary configuration, Claude Haiku 5.5 first rewrites the question as a short English query (the query is validated, with one retry; otherwise the original question is used). Retrieval is hybrid: BM25 and multilingual-e5-base, fused with reciprocal rank fusion (RRF), returning the top 5 chunks. The generator (also Haiku 5.5) sees the original question and those 5 chunks and returns JSON: a "not in documents" flag, an answer with `[DOC-ID]` citations, and its sources. An LLM judge (the same model) compares the answer with a reference answer. A demo page shows the answer with clickable citations that open the retrieved chunk.

## Method: a pre-registered evaluation
The protocol, prompts and metric definitions were written down and frozen in git before the test set was run. The first freeze is the tag `pre-eval-freeze`; after it, one question (T22) was reworded once to remove an ambiguity, before any retrieval or LLM code existed (tag `pre-eval-freeze-v2`). The full protocol was frozen with the tag `pre-test-freeze`, and the test set was then run once, with no reruns. One command crashed at its last `print` after writing its file; the retrieval was not re-run. The primary configuration (translated query + hybrid retrieval) was fixed before any run.

The test set has 40 questions: 30 answerable (10 English, 10 Russian, 10 Uzbek) and 10 unanswerable. Two other configurations are reported: an ablation (original question + dense retrieval) and a retrieval-only diagnostic (translated query + dense retrieval).

## Results
Test set, single run, primary configuration. Values are k/n with a Wilson 95% confidence interval. Every cell has n ≤ 30 and most have n = 10, so the intervals are wide.

| Metric | Result |
|---|---|
| Correct answers (judge), all languages | 18/30 = 0.60 [0.42, 0.75] |
| English | 7/10 |
| Russian | 7/10 |
| Uzbek | 4/10 |
| Correct or partial | 24/30 = 0.80 [0.63, 0.90] |
| Correct document in the top 5 (hit@5) | 23/30 = 0.77 [0.59, 0.88] |
| Unanswerable questions refused · answerable questions falsely refused | 10/10 = 1.00 [0.72, 1.00] · 10/30 = 0.33 [0.19, 0.51] |
| Source correctness (every needed fact cited; refusals excluded) | 22/30 = 0.73 [0.56, 0.86] |
| Latency per query, median / max (translation + generation; judge excluded) | 5.35 s / 11.85 s |
| Mean cost per query (all calls, judge included) | $0.00071 |

Refusals look perfect but are partly over-refusal: all 10 unanswerable questions were refused, yet the model also flagged 10 of the 30 answerable questions as not in the documents. Uzbek is the weakest language, and translation is part of the reason: 5 of the 13 Uzbek questions (4 of the 10 answerable, 1 of the 3 unanswerable) failed translation validation twice and were retrieved with the original Uzbek text. The validation checks the form of the query, not whether it is right. Yes/no questions have a 50% guessing floor, so the repository reports them separately from open ones. The real spend of the test run, both configurations, was $0.0527.

## Ablation
Translating the query and adding BM25 (primary configuration vs the dense-only ablation) raised hit@1 from 0.23 to 0.40 and answer correctness from 14/30 to 18/30, but the confidence intervals overlap heavily and hit@3 is identical. This is a direction, not a proven effect. The gain is concentrated in Uzbek retrieval hit@1 (0/10 → 3/10) and in yes/no questions. The diagnostic configuration (translated query, dense only) scores about the same as the primary one, so on this set BM25 added nothing measurable. The primary configuration is primary because it was fixed before any run, not because it won.

## Manual check of the judge
I graded 12 test answers of the primary configuration blind, against the gold answers and with the same rubrics. On the first pass, 10/12 agreed with the judge (0.83 [0.55, 0.95]); this is the independent number. After a rubric discussion with Claude, I revised two labels from partial to correct, giving 12/12; the discussion was about the rubric, not the judge's labels, and both label sets are recorded. The judge's labels were displayed in the session before grading; I did not read them. Twelve items can show gross judge errors only: they cannot rule out a small bias, and there was no third rater.

## Limitations
- The company, its terms and all documents are fictional. The test set has 40 questions (dev set: 10).
- Claude wrote the corpus and drafted all the questions. The Uzbek wording of the 13 Uzbek test questions was rewritten by Claude and reviewed by me as a native speaker; the English and Russian questions were not independently written or reviewed by a native speaker.
- Claude answers and Claude judges (the same model, `claude-haiku-5-5`), so shared blind spots are possible. The only independent control is the 12-answer manual check, which is too small to find a small bias.
- The English, Russian and Uzbek question sets are different questions, so differences between languages are mixed with differences in difficulty. With n = 10 per language, no language comparison is statistically supported.
- The corpus was expanded after the first question drafts existed (before any freeze and before any retrieval code); the new text avoided the question scenarios, but its author had seen the questions.
- Retrieval is credited per document, not per passage, so retrieval scores can overstate what the generator received.
- Translation errors are not corrected, only form-checked, and 5 of the 13 Uzbek test queries fell back to the original text.
- No temperature control: the model rejects the parameter, so outputs are not deterministic. The record is the single test run's result files; there were no reruns.

## AI assistance
Code written with Claude Code; evaluation design, decisions and verification are mine.
