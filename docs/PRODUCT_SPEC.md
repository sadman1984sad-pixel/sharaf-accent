# Sharaf Al-Alsun — Product Specification 0.4.0

## Product goal
An Arabic-guided, offline-first language-learning application for English (US), French, Turkish and German. Arabic is the explanation and source language. The interface supports child and adult presentation modes.

## Learning areas
- Illustrated multilingual vocabulary, searchable in all five language fields, categorized and locally favorited.
- Seven practical dialogue scenarios: cafe, restaurant, street and public transport, clinic, shopping, hotel, and airport.
- Each scenario contains a multi-stage interaction, extended turn sequence, vocabulary, sentence-by-sentence translations, individual and full-dialogue speech playback, role-play tasks and comprehension prompts.
- Six CEFR selection levels (A1–C2) progressively reveal more of the dialogue.
- Grammar library in all five language selections with rules, formation, examples, usage notes, common errors and signal words.
- Professional Translation Academy with Modern Standard Arabic and Levantine Arabic examples, token-level function and morphology notes, cross-language equivalents, literal analysis, sentence reconstruction, natural translations, alternatives, spoken forms and pronunciation.
- Translation techniques library and bilingual terminology glossary.
- Local favorites and separate vocabulary, grammar and translation multiple-choice quizzes.

## Languages and speech
- English (United States): en-US.
- French: fr-FR.
- Turkish: tr-TR.
- German: de-DE.
- Arabic: source and explanation language.
- Speech playback uses the Android-native TTS bridge in the Android wrapper when available; the PWA fallback uses browser Speech Synthesis. Voice quality and installed languages depend on the device.

## Offline architecture
curriculum-expanded.js contains structured content and is loaded before app.js. Both files are included in the service-worker core cache and copied into Android's local WebView asset directory. The cache version must be bumped when offline content changes.

## Learning quality and limitations
The translation practice indicator compares visible word overlap only. It is not a semantic quality score and does not claim AI evaluation. The app does not currently claim speech recognition, pronunciation scoring, generative AI tutoring or cloud synchronization. Do not expose these as working capabilities until implemented and tested.

## Quality gates
- JavaScript syntax checks for the application and curriculum data.
- Smoke tests for section wiring, seven scenario datasets, dialogue row schema, vocabulary size, language coverage, CEFR grammar records, translation examples and offline packaging.
- Android Debug APK assembly, APK signature verification and package metadata checks through GitHub Actions.
