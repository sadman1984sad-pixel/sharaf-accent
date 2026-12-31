# Quran text data notice

The app includes the Tanzil Quran Text (Uthmani, Version 1.1) as a read-only reference for matching verses and excerpts.

- Source: Tanzil Project — https://tanzil.net/
- Source file mirror: dotquran/corpus, `processed/uthmani-all/quran-uthmani-all.json`
- License: Creative Commons Attribution 3.0 (CC BY 3.0).
- Updates: https://tanzil.net/updates/

The Quranic text itself is copied unchanged. Do not edit, normalize, reflow, or alter the stored source text. Any normalization is performed only in memory for search and is never written back to the source data. The original source metadata and usage terms are retained within `quran-uthmani-tanzil-v1.1.js`.

**Required attribution:** Tanzil Quran Text (Uthmani, Version 1.1), Copyright © Tanzil Project. Used under CC BY 3.0 with Tanzil's terms of use. Link to https://tanzil.net/ so users can track updates.

The grammar parser does not use the Quran text file as proof that a grammatical analysis is correct. A text match verifies the source location only; the syntactic analysis remains a separate process.
