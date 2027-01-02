# شرف الألسن | Sharaf Al-Alsun 1.0.0

منصة عربية للتعلّم المتدرج للإنجليزية الأمريكية والفرنسية والتركية والألمانية، مع العربية لغةً للشرح والتحليل والمقارنة. الواجهة والبيانات التعليمية تعمل محلياً، ويعتمد النطق على محرك تحويل النص إلى كلام والأصوات المتاحة في الجهاز.

## ما الجديد في 0.5.0

- **محادثات أوسع بكثير:** توسيع مواقف المقهى والمطعم والشارع والمواصلات والعيادة والتسوق والفندق والمطار، وإضافة مواقف عملية مثل الحجز والانتظار، تخصيص الطلب والحساسية، العمل داخل المقهى، الطلب المتأخر، الفاتورة والدفع، المفقودات، الضمان والاستبدال، تغيير المواعيد، بطاقة المواصلات، بوابة الطيران والأمتعة المتضررة. كل سطر متاح بالعربية والإنجليزية والفرنسية والتركية والألمانية.
- **مستويات CEFR:** يستمر التدرج A1–C2؛ وتظهر الحوارات الأطول والمفردات وأسئلة الفهم وتمارين تمثيل الأدوار عند التقدم في المستوى.
- **أكاديمية الترجمة:** 19 درساً تطبيقياً للفصحى والشامية، تشمل طلبات الخدمة، الشكاوى والاسترداد، المراسلات المهنية، المقابلات، الدعم التقني، السفر، التعبيرات الاصطلاحية والتعليمات. كل درس يحتوي على تحليل لغوي، مقابلات باللغات الأربع، ترجمة تفسيرية، خطوات إعادة تركيب، بدائل طبيعية وتقريب للنطق.
- **القواعد:** إضافة دروس متخصصة لكل لغة، بما في ذلك الأزمنة والأفعال المركبة وجمل الوصل، النحو العربي المتقدم، أدوات الربط الفرنسية، لواحق التركية، وحالات الألمانية والجمل التابعة.
- **المفردات:** إضافة مفردات عملية مرتبطة بالخدمات والسفر والصحة والتقنية والعمل والمال والمقهى والفندق والتسوق.
- **تقنيات الترجمة والمعجم:** إضافة موضوعات عن نبرة الخطاب، الجمهور، الغموض العامي، الأرقام، التعليمات، التوطين، وضمان الجودة.
- **الاختبارات والمراجعة:** تبقى اختبارات المفردات والقواعد والترجمة والمحفوظات المحلية متاحة. مؤشر مقارنة الترجمة نصي أولي، ولا يدّعي فهماً دلالياً أو تقييماً آلياً كاملاً.

## اللغات

- الإنجليزية الأمريكية: en-US
- الفرنسية: fr-FR
- التركية: tr-TR
- الألمانية: de-DE
- العربية: لغة الشرح والمصدر

## البناء والتحقق

يشغّل GitHub Actions فحص صياغة JavaScript واختبارات تغطية المحتوى، ثم يبني Android Debug APK ويتحقق من التوقيع وبيانات الحزمة ويرفع ملف APK كـ artifact. هذه نسخة اختبار Debug وليست إصدار نشر موقّعاً بمفتاح إنتاج.

## العمل دون اتصال

يخزن Service Worker ملفات الواجهة والبيانات الموسعة محلياً، ويُضمّن ملف curriculum-expanded.js ضمن أصول Android المحلية. لا يتطلب المحتوى التعليمي اتصالاً بخدمة ترجمة سحابية. يعتمد النطق على محرك تحويل النص إلى كلام وأصوات اللغات المتاحة على الهاتف.

## حدود وظيفية واضحة

لا يدّعي التطبيق تقديم مدرس ذكاء اصطناعي أو تصحيح دلالي تلقائي أو تقييم علمي للنطق. صحة النطق تعتمد على محرك وأصوات الجهاز، كما أن مؤشر التدريب النصي يقيس تقارب الكلمات الظاهرة فقط وقد لا يعكس صحة ترجمة صحيحة بصياغة مختلفة.


## أرقام المحتوى في 0.5.0

- 180 مفردة متعددة اللغات.
- 7 مواقف حوارية موسعة: 31 مداخلة إضافية للمقهى، و20 مداخلة إضافية لكل من المطعم والشارع والعيادة والتسوق والفندق والمطار.
- 65 درس قواعد موزعة على خمسة مسارات لغوية (13 لكل مسار، و15 للعربية).
- 19 درساً تطبيقياً في أكاديمية الترجمة، مع 26 تقنية و22 مدخلاً في مسرد المصطلحات.
- جميع المحادثات موسومة بخمس خانات لغوية: العربية والإنجليزية والفرنسية والتركية والألمانية.


## 0.6.0 — American English, music and cinema labs

- Dedicated American English learning path: everyday reductions, regional vocabulary and grammar features of African American English, with usage context and register notes.
- Music translation lab covering classic and contemporary songs across multiple decades and genres. Each lesson uses original teaching examples rather than reproducing protected lyrics.
- Cinema and television translation lab spanning classic and current films/series, including idiom, subtext, tone and subtitle adaptation practice. Dialogue examples are original teaching lines, not screenplay excerpts.
- Detailed lesson pages, search and filters, favorites, previous/next navigation, saved in-app back stack, and slow/normal/fast device speech.
- Offline-first packaging includes the new curriculum and stylesheets.


## 0.7.0 — Story World & Five-Language Learning

- Added **A Story for Every Word**: illustrated learning stories for 10 prepositions, 8 high-frequency verbs and 8 phrasal verbs, with meaning, usage, examples and pronunciation.
- Added interactive children's stories with short and long formats, scenes, tappable objects, localized labels, narration and locally saved completion progress.
- Added an English-through-time timeline covering Old, Middle, Early Modern and Modern English, plus British and American varieties.
- Added language-specific podcast directories with official links, levels and learning focus for Arabic, English, French, German and Turkish.
- Added a song-language explorer for search and user-provided short excerpts; it explains informal reductions, abbreviations, meaning and register without scraping or reproducing full copyrighted lyrics.
- Added idiom learning, pronunciation comparisons, language detective quizzes, regional language comparisons and a local vocabulary/progress notebook.
- Added a global learning-language selector for Arabic, English, French, Turkish and German; new learning sections and compatible existing learning controls follow the chosen language.
- New story curriculum and interface are bundled in the Android WebView and cached for offline access. External podcast and song search sources require internet access.
- Android metadata is versionCode 7 / versionName 0.7.0. The APK workflow produces a debug test APK, not a production-signed release.


## 0.8.0 — Comprehensive Learning Expansion

- Added a broad multilingual vocabulary pack for work, customer service, finance, technology, education, travel, health, accommodation, shopping and daily life.
- Expanded all seven core conversation pathways: café, restaurant, street and transport, clinic reception, shopping, hotel and airport. New turns cover accessibility, delayed service, dietary needs, exchanges, room access, connecting flights and lost luggage, with further role-play and comprehension prompts.
- Added professional translation lessons for meetings, polite disagreement, refunds, rescheduling appointments and explaining service interruptions. Every lesson includes four target-language versions, phrase analysis, literal structure, pronunciation guidance, sentence assembly and natural alternatives.
- Added grammar lessons in English, Arabic, French, Turkish and German, including passive voice, conditionals, the French passé composé and pronouns, Turkish vowel harmony and reported past, German cases and separable verbs, and Arabic grammatical operators.
- Expanded the story world with new verbs, phrasal verbs, four multilingual stories, idioms, pronunciation contrasts, regional comparisons and detective questions.
- Updated offline caching and Android packaging. Android metadata is versionCode 8 / versionName 0.8.0.

The Android workflow runs the existing curriculum suites and the new comprehensive expansion checks before building and verifying a Debug APK. This remains a test-signed Debug build, not a production-signed release.


## 0.9.0 — Interactive Language Academy

- Added an integrated academy dashboard linking practical dialogues, role-play, professional translation, pronunciation/listening drills, multilingual stories, travel phrases, spaced-repetition notebook, placement checks, daily goals, XP, streaks and achievements.
- Extended practical conversation paths to eight complete contexts, including workplace meetings and negotiation, reusing the five-language dialogue curriculum.
- Added a travel phrasebook for airport, hotel, transport, payment, medical help and urgent situations, with audio playback and personal saving.
- Added an offline-first personal notebook with review intervals, saved progress, daily tasks and local achievements.
- Added practice feedback and speech dictation where supported by the device/browser. Text-similarity feedback is a study aid, not semantic grading; speech transcription availability depends on platform support. No open-ended remote AI conversation is claimed.
- Approved premium purple/silver icon is used by the PWA manifest, browser tab, and Android adaptive/legacy launcher resources.
- Android metadata is versionCode 9 / versionName 0.9.0.

The Android workflow runs the previous curriculum checks plus the new Academy integration test before assembling and verifying a Debug APK. This remains a test-signed Debug build, not a production-signed release.


## 0.9.1 — Mobile layout and launcher icon polish

- Replaced the launcher raster foreground with a native vector mark for sharper rendering across Android launcher densities and adaptive icon masks.
- Reworked the narrow-screen header into separate brand and controls rows so language, learning mode and theme controls remain visible without horizontal overlap.
- Improved compact-screen spacing and bottom safe-area handling. Android metadata is versionCode 10 / versionName 0.9.1.


## 0.9.2 — Expanded dialogues, stories and in-app radio

- Added six complete multilingual dialogue scenarios: banking, job interviews, university, neighbors and technical support (plus existing daily-life scenes).
- Added five multilingual illustrated story journeys with three scenes each.
- Replaced outbound podcast source links with an in-app radio experience: three channels, episode lists, built-in narration, transcript/Arabic translation, playback controls and a persistent mini-player.


## Additional 0.9.2 content and radio polish

- Added six complete multilingual dialogue paths: apartment rental, parcel delivery, parent–teacher meeting, professional conference, community event, and library visit.
- Added four illustrated, three-scene multilingual stories covering a new school, rooftop garden, lost property, and science fair.
- Added five language-specific radio stations alongside dialogue, story, and culture channels. Episode language mapping now follows the exact five-language dialogue column order, and radio rendering remains in-app when the global language changes.
- The persistent mini-player appears only after playback starts; new dialogue and radio assets remain in the offline cache.


## 0.9.3 — Approved launcher identity, story translations and radio dock

- Android adaptive launcher icon now uses the approved Sharaf Al-Alsun artwork instead of the temporary three-stroke vector mark.
- Children's story scenes expose Arabic and French translations alongside the selected learning language.
- Expanded the team-project story from three to seven scenes with additional plot development, child-friendly vocabulary and interactive objects in five languages.
- The in-app radio mini-player now has an explicit hide control, can be dragged around the screen, and starts above the bottom navigation area.
- Android metadata is versionCode 12 / versionName 0.9.3. The build remains a test-signed Debug APK.


## 0.9.5 — Smart Teacher & Guided Practice

- Added a dedicated **Smart Teacher** area integrated into the home learning paths.
- Added 58 guided English grammar exercises across 17 families: all major verb tenses, prepositions, articles, pronouns, countable/uncountable nouns, comparison, adverbs, negation and questions, passive voice, conditionals, modals, reported speech, connectors, relative clauses, possessives, word order and error detection.
- Every multiple-choice exercise teaches a reasoning path: identify time/context clues, interpret the sentence, apply the grammar pattern, then compare why each distractor is unsuitable.
- Added child mode focused on A1–A2, learner and advanced modes, practice sessions, hints, XP, streaks, local progress, mastery snapshots and a review queue for mistakes.
- Added 10 Arabic-to-target-language translation exercises with English, French, Turkish and German model versions, phrase breakdowns and language-specific structure notes.
- Translation comparison shows lexical overlap as a limited study aid only; it is not semantic grading and does not claim to judge every valid alternative translation.
- Smart Teacher data, progress and exercises are stored locally. The new JavaScript and stylesheet are included in the Android WebView bundle and Service Worker offline cache.
- Android metadata is versionCode 15 / versionName 0.9.6. The APK workflow produces a debug test APK, not a production-signed release.


## 0.9.6 — Global Music & Native-Language Lab

- Expanded the music learning catalogue with Arabic, French, Turkish, German, Spanish, Hindi, Japanese, Korean and Telugu works alongside the existing English-language selection.
- Added language and cultural-origin metadata and a language filter for the music library.
- Each new lesson uses an original teaching sentence in the work's language, Arabic meaning, vocabulary and grammar notes; no protected lyrics are reproduced.
- Added external discovery links that search YouTube Music and Apple Music for the artist/title plus an official-audio query. These are search results, not verified direct streams; choose an official or authorized recording.
- Speech playback now requests the lesson's source-language locale when that device voice is available. This is device text-to-speech, not the original singer's recording.
- Android metadata is versionCode 15 / versionName 0.9.6. The APK workflow produces a test-signed Debug APK.


## 0.9.7 — Global Dictionary & Exercise-Solving Skills

- Added a searchable multilingual starter dictionary for practical phrases and words in Arabic, English, French, Turkish and German, grouped by real-life contexts and with device speech playback for phrases.
- Expanded the exercise-solving skills reference to 87 concise rules across modal verbs, verb patterns, tenses, prepositions, pronouns, nouns and articles, question formation, clauses, connectors, conditionals, passive voice and common collocations.
- Each skill includes a usable pattern, correct examples, a frequent error or exception, and a practical solving clue. Search and category filters make the reference easier to navigate.
- Added dedicated layout styling, offline service-worker caching, and an automated content-coverage test.
- Android metadata: versionCode 16 / versionName 0.9.7. The CI output remains a test-signed Debug APK.


## 0.9.8 — Language Wonders Museum

- Added a dedicated interactive **Language Wonders & Curiosities** section covering English, Arabic, French, German, Turkish and cross-language discoveries.
- The first collection includes long and unusual words, unusual grammatical sentences, pangrams, palindromes, spelling and pronunciation puzzles, Arabic morphology and script, French liaison and silent h patterns, German compounds and false friends, and Turkish suffixation and vowel harmony.
- Search, language and topic filters, random discovery, device speech for examples, copyable examples, and source links are available. Claims about longest words are qualified by their counting standard; playful or disputed examples are labelled accordingly.
- Added responsive styling, offline service-worker caching, automated coverage tests, and Android packaging.
- Android metadata: versionCode 17 / versionName 0.9.8. CI produces a test-signed Debug APK.


## 0.9.9 — Arabic Grammar, Prosody & Puzzle Arena

- Added **أعرب لي**, an Arabic sentence input with a first-pass educational pattern analyzer, grammatical roles, case explanations and explicit ambiguity limitations. It is not represented as a full general-purpose automatic parser.
- Added **مهارات الإعراب**, a practical guide to syntactic clues, particles, governed words, modifiers, case markers, circumstantial accusative and specification, with short practice.
- Added **محيط الشعر العربي وبحوره**, introducing the sixteen classical meters, common metrical feet, scansion workflow, and cautions about permitted variants (zihaf and ʿilla). Meter patterns are teaching templates, not claims that every line uses an unvaried form.
- Expanded the learning home with a puzzle and quiz arena: Arabic language and grammar questions, instant feedback, score and fresh rounds.
- Added offline assets and automated tests. Android versionCode 18 / versionName 0.9.9.


## الإصدار 1.0.0 — محرك الإعراب العربي

- محرك صرفي ونحوي تعليمي محلي يعمل دون اتصال، مع تحليل كلمة بكلمة وعرض نوع الكلمة ووظيفتها والعامل والعلامة الإعرابية وشرح مختصر لكل حكم.
- تغطية تعليمية لأنماط الجملة الاسمية والفعلية، والنواسخ، وحروف الجر، والنفي والنصب والجزم، والنداء والشرط، والضمائر وأسماء الإشارة والموصولات، والإضافة والنعت والعطف، وبعض صيغ المثنى والجمع والأسماء الخمسة.
- إظهار درجة ثقة تقريبية واحتمالات بديلة وتنبيهات عند غياب التشكيل أو عدم حسم الكلمة. المحرك قاعدة قواعدية ومعجم صرفي مصغر، وليس محللاً شاملاً لكل تركيب أو بديلاً عن المراجعة المتخصصة.
- يستمر قسم مهارات الإعراب وميدان الألغاز والمسابقات ومحيط البحور الستة عشر، مع الاختبارات الآلية.


## 1.1.0 — Quran-aware Arabic parsing for Quran, poetry and prose

- Expanded **أعرب لي** with automatic text classification and explicit modes for Quranic text, poetry, and prose/ordinary sentences.
- Accepts Arabic input with or without tashkeel and punctuation. Known Quranic phrases can be recognized without verse-end markers; unrecognized verses can be analyzed by selecting Quran mode manually.
- Analyzes each detected verse/line/text segment word by word and presents grammatical role, case, case marker, governing factor, explanation, alternatives, and a cautious educational confidence indicator.
- Poetry mode analyzes each line separately and warns about poetic inversion, ellipsis, and poetic license.
- Quranic mode explicitly warns that automatic recognition does not authenticate a text or verify Uthmani orthography; users must compare the input with a trusted Mushaf and consult specialized Quranic parsing references.
- Offline-first: no cloud service or large language model is required for this rules-based educational pass. The parser is not a complete Quranic corpus matcher and does not claim a definitive parse for every ambiguous or unvowelled construction.
- Android metadata: versionCode 23 / versionName 1.1.0. CI builds a test-signed Debug APK.
