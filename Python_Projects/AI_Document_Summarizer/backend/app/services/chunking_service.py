"""Token-aware, boundary-respecting text chunking with overlap (the "split" half of map-reduce summarisation).

Algorithm (see docs/AI_SUMMARIZATION.md for the walk-through):
1. Break the text into *units* that are never split further unless unavoidable:
     paragraphs  ->  (if a paragraph alone exceeds the chunk size) sentences  ->  (if a sentence still exceeds it) word groups.
2. Greedily pack consecutive units into a chunk until adding the next unit would exceed CHUNK_SIZE (estimated tokens).
3. Start the next chunk with the last whole units of the previous chunk that fit in CHUNK_OVERLAP tokens, so that
   context spanning a boundary is seen by both chunks.
Order is preserved, every chunk is numbered, and words are only cut in the pathological case of a single "word"
larger than a whole chunk (e.g. a giant base64 string).
"""
from __future__ import annotations

import re
from dataclasses import dataclass

from app.utils.token_utils import estimate_tokens

_PARAGRAPH_SPLIT = re.compile(r"\n\s*\n")
_SENTENCE_SPLIT = re.compile(r"(?<=[.!?…])[\"')\]]*\s+")


@dataclass
class Chunk:
    index: int  # 1-based
    total: int
    text: str
    tokens: int


@dataclass
class _Unit:
    text: str
    tokens: int
    sep: str  # separator to put *before* this unit when joining ("\n\n" between paragraphs, " " inside one)


class ChunkingService:
    def __init__(self, chunk_size: int, overlap: int) -> None:
        if overlap >= chunk_size // 2:
            raise ValueError("overlap must be smaller than half of chunk_size")
        self.chunk_size = chunk_size
        self.overlap = overlap

    # ------------------------------------------------------------------ public
    def split(self, text: str) -> list[Chunk]:
        units = self._units(text)
        raw: list[str] = []
        current: list[_Unit] = []
        used = 0
        for unit in units:
            if current and used + unit.tokens > self.chunk_size:
                raw.append(self._join(current))
                current, used = self._overlap_tail(current, unit)
            current.append(unit)
            used += unit.tokens
        if current:
            raw.append(self._join(current))
        return [Chunk(i, len(raw), t, estimate_tokens(t)) for i, t in enumerate(raw, start=1)]

    # --------------------------------------------------------------- internals
    def _overlap_tail(self, previous: list[_Unit], upcoming: _Unit) -> tuple[list[_Unit], int]:
        """Whole units from the end of the finished chunk (<= overlap tokens) to seed the next one."""
        tail: list[_Unit] = []
        total = 0
        for unit in reversed(previous):
            if total + unit.tokens > self.overlap:
                break
            tail.insert(0, unit)
            total += unit.tokens
        if total + upcoming.tokens > self.chunk_size:  # overlap would leave no room for new content
            return [], 0
        return tail, total

    @staticmethod
    def _join(units: list[_Unit]) -> str:
        out = [units[0].text]
        for unit in units[1:]:
            out.append(unit.sep + unit.text)
        return "".join(out)

    def _units(self, text: str) -> list[_Unit]:
        units: list[_Unit] = []
        for paragraph in _PARAGRAPH_SPLIT.split(text.strip()):
            paragraph = paragraph.strip()
            if not paragraph:
                continue
            tokens = estimate_tokens(paragraph)
            if tokens <= self.chunk_size:
                units.append(_Unit(paragraph, tokens, "\n\n"))
                continue
            first = True
            for sentence in _SENTENCE_SPLIT.split(paragraph):
                for piece in self._fit(sentence.strip()):
                    units.append(_Unit(piece, estimate_tokens(piece), "\n\n" if first else " "))
                    first = False
        return units

    def _fit(self, sentence: str) -> list[str]:
        """Return the sentence as is, or split on whitespace into pieces that fit a chunk."""
        if not sentence:
            return []
        if estimate_tokens(sentence) <= self.chunk_size:
            return [sentence]
        pieces, current, tokens = [], [], 0
        for word in sentence.split():
            cost = estimate_tokens(word) + 1
            if cost > self.chunk_size:  # a single "word" larger than a chunk: hard split by characters
                if current:
                    pieces.append(" ".join(current))
                    current, tokens = [], 0
                step = int(self.chunk_size * 3)
                pieces += [word[i : i + step] for i in range(0, len(word), step)]
                continue
            if current and tokens + cost > self.chunk_size:
                pieces.append(" ".join(current))
                current, tokens = [], 0
            current.append(word)
            tokens += cost
        if current:
            pieces.append(" ".join(current))
        return pieces
