# Sharaf Accent — Product Specification 0.3.0

## Product goal
A lightweight Arabic-guided language-learning PWA for children and adults, with future language expansion.

## Initial language scope
- English (United States): en-US pronunciation and locale.
- French: fr-FR.
- Turkish: tr-TR.
- German: de-DE.
- Arabic is available as a source/explanation language and translation.

## Learning modes
The child mode uses larger cards, more visible illustrations and simpler navigation. Adult mode uses the compact learning dashboard. Mode selection is local and does not collect age or identity information. Young learners should use the app with adult supervision.

## Vocabulary
130 illustrated words across 20 everyday categories. Each word includes Arabic, English, French, German and Turkish forms plus a short Arabic explanation. Search indexes all translations. Speech uses the device speech synthesis engine; voice availability depends on the operating system.

## Learning surfaces
- Daily vocabulary and personal review list.
- Five-scenario practical dialogues.
- Grammar lessons by target language and proficiency level.
- Five-question vocabulary practice.
- Exercise photo preview as a UI foundation only.

## Lightweight principles
No frontend framework, remote font, analytics SDK, advertising SDK, image CDN, or exposed API key. Local SVG assets and PWA cache enable offline use after the first successful visit.

## Not yet active
AI tutoring, OCR, AI exercise solving, speech scoring, cloud sync, user accounts and downloadable course packs require follow-up implementation and secure services. Their screens are marked as upcoming; no fake AI responses are presented.

## Roadmap
1. Validate the PWA on mobile and improve the complete A1–C2 curricula for the four target languages.
2. Expand structured vocabulary and child-friendly learning activities.
3. Add camera capture, OCR and step-by-step explanations.
4. Add secure AI tutor and pronunciation assessment.
5. Add optional accounts/cloud sync only if needed.


## Professional Translation Academy
- A dedicated in-app section for translation learning, not only one-click text conversion.
- Practice source examples in Modern Standard Arabic and Levantine colloquial Arabic, translated into English, French, Turkish and German.
- Explain each Arabic token, attached pronouns and particles by grammatical role, context and target-language equivalent.
- Show literal analytical rendering as a learning aid, sentence assembly steps, natural target-language phrasing, alternatives and device speech playback.
- Provide a technique library covering context, grammar, particles, word order, idioms, spoken tone and editing.
- Include a practice field that compares visible word overlap only; it is explicitly not presented as a semantic or AI translation-quality evaluation.
