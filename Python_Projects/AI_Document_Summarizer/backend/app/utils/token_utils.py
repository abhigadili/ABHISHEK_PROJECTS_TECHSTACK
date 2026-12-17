"""Token and word estimation.

We deliberately do not equate characters with tokens. Without shipping a tokenizer (tiktoken must download its
vocabulary at runtime) we use a *conservative* estimate: the larger of
  - chars / 3.5   (English prose averages ~4 chars/token; code, numbers and non-English text use more tokens), and
  - words * 1.35  (a token is ~0.75 words; punctuation-heavy text has more tokens per word).
Over-estimating only makes chunks slightly smaller than necessary - it never causes a context overflow.
"""
from __future__ import annotations

import math


def count_words(text: str) -> int:
    return len(text.split())


def estimate_tokens(text: str) -> int:
    if not text:
        return 0
    return max(math.ceil(len(text) / 3.5), math.ceil(count_words(text) * 1.35))
