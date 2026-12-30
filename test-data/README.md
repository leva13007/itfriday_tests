# Test data: the source of truth

These files are the **test oracle** for stream and speaker content: what the site *should* show, maintained independently of the site. Tests compare the live site against them in both directions: everything here must be on the site with the same values, and the site must not show streams or speakers that aren't here.

| File | Contents |
|---|---|
| [`streams.json`](streams.json) | Every stream: number, date, title (UA/EN, as on the stream page), topic (UA/EN, as in the streams list), speakers, YouTube ID |
| [`speakers.json`](speakers.json) | Every speaker: slug, name (UA/EN), LinkedIn |

Which streams a speaker took part in is **not** stored in `speakers.json`. It is derived from `streams.json`, so the oracle itself has only one place for that fact.

## Why a separate file

The other checks compare the site with itself (the list vs. the stream pages vs. the profiles). They can't notice a stream or speaker that is missing, or a date that is wrong, *everywhere at once*. This file is a second, independent record, like double-entry bookkeeping: a fact is entered twice on purpose, so a mismatch shows up.

## Status

> **Draft.** Generated from the live site: #001–#022 on 2026-10-07, #023–#033 on 2026-12-29 (`"reviewed": false`), so it currently contains whatever the site shows, **including its mistakes**. It becomes the source of truth only after the site owner reviews it and sets `"reviewed": true`, `"reviewedBy"` and `"reviewedOn"` in both files.

## How to maintain

- **Before publishing a new stream**, add it to `streams.json` (and the guest to `speakers.json`, if new). After the deploy, `npm test` confirms the site matches.
- If the site and this file disagree, decide which one is wrong. Fix the site (a bug) or this file (a data error). Never edit this file just to make a test pass.

## Review checklist

Tick each row after checking it against what actually happened. ⚠️ = the stream page title differs from the topic in the streams list; decide which is right (both are stored: `title` and `listTopic`).

### Streams

| # | Date | Title (UA, stream page) | Speakers | YouTube | OK |
|---|---|---|---|---|---|
| 001 | 2026-05-15 | Запускаємо українське IT-ком'юніті з нуля | Олег Левченко | `wht8lf-h9N8` | ☐ |
| 002 | 2026-05-22 | React 19.2: <Activity /> + AI Language Teacher | Олег Левченко, Олександр Блажейко | `R5IXxa1e8K4` | ☐ |
| 003 | 2026-05-29 | uWebSockets.js + React Conf 2025: useEffectEvent | Олег Левченко, Олександр Блажейко | `7wR_NxpsSFw` | ☐ |
| 004 | 2026-06-05 | uWebSockets.js Security + React Performance Tracks | Олег Левченко, Олександр Блажейко | `Pad_b_yQyt8` | ☐ |
| 005 | 2026-06-12 | CTO, метал і Laravel + Inertia.js · Олег Таланов ⚠️ | Олег Левченко, Олег Таланов | `bEW6pQlMDBc` | ☐ |
| 006 | 2026-06-19 | React ViewTransition + PWA у WEB | Олег Левченко, Олександр Блажейко | `RJ9xqAfUl6M` | ☐ |
| 007 | 2026-06-26 | React Fragment + WebRTC | Олег Левченко, Олександр Блажейко | `leT3mUEmIqA` | ☐ |
| 008 | 2026-07-03 | CSP + React+Vite vs Next.js | Олег Левченко, Олександр Блажейко | `txdVcK2Sxno` | ☐ |
| 009 | 2026-07-10 | tmux + AI-агенти | Олег Левченко | `jbw4x3ENiJ0` | ☐ |
| 010 | 2026-07-17 | Огляд атак у вебі | Олександр Блажейко | `YDs0AGzYjoI` | ☐ |
| 011 | 2026-07-24 | OWASP Top 10:2025 | Олександр Блажейко | `pUNYHsXrT6g` | ☐ |
| 012 | 2026-07-31 | InertiaJS: SPA без окремого API? · Олег Таланов ⚠️ | Олег Левченко, Олег Таланов | `Aq1-dGnv4II` | ☐ |
| 013 | 2026-08-07 | STAR-метод: як ставити питання, щоб бачити факти, а не завчені відповіді | Олег Левченко, Ігор Котов | `5HmD8FImE2k` | ☐ |
| 014 | 2026-08-14 | Методи аутентифікації користувача | Олександр Блажейко | `x2MGgT3qkN8` | ☐ |
| 015 | 2026-08-21 | OAuth 2.0 та OpenID Connect | Олександр Блажейко | `ZcHi3dm9tZQ` | ☐ |
| 016 | 2026-08-28 | Специфікація як новий вихідний код | Олександр Блажейко | `dy79Bdktwxo` | ☐ |
| 017 | 2026-09-04 | Створюємо міні-Twitter за 2 години з AI-агентом наживо | Олег Левченко, Олександр Блажейко | `IGudWZHHq_I` | ☐ |
| 018 | 2026-09-11 | LinkedIn, який працює на тебе | Олег Левченко | `v9dLbeQk3YY` | ☐ |
| 019 | 2026-09-18 | Graphify: 70× менше токенів чи маркетинг? | Олег Левченко | `Vn57Gw4Txz4` | ☐ |
| 020 | 2026-09-25 | RAG: модель не мусить пам'ятати, вона мусить знайти | Олександр Блажейко | `ZIyIUK7vGQU` | ☐ |
| 021 | 2026-10-02 | Якщо ШІ вже пише код, навіщо потрібен розробник? | Олександр Блажейко | `ROs1CGNbXdo` | ☐ |
| 022 | 2026-10-09 | AI пише код. Хто отримує підвищення? | Сергій Литвин | `icenkn7tmdY` | ☐ |
| 023 | 2026-10-16 | Pet-проєкт: від ідеї до production | Олександр Блажейко | `3psATdryIYA` | ☐ |
| 024 | 2026-10-23 | Нова AWS Lambda для AI-агентів: що я привіз з ServerlessDays Cardiff | Олег Левченко | `uzaPapLB6B8` | ☐ |
| 025 | 2026-10-30 | IT-найм без фільтрів: рекрутер vs розробник, ч.1 · Юлія Каюнко ⚠️ | Олег Левченко, Юлія Каюнко | `0MRUaILCrVY` | ☐ |
| 026 | 2026-11-06 | RAG чи AI-агент: що обрати для пошуку по документах? | Олег Левченко | `aSMQZ5RQU3Q` | ☐ |
| 027 | 2026-11-13 | Як знайти роботу в IT зараз: досвід з мобілки і вебу · Владислав Баранкевич ⚠️ | Олег Левченко, Владислав Баранкевич | `3WpBVJVnJAQ` | ☐ |
| 028 | 2026-11-20 | JavaScript виправив Date через 30 років: розбираємо Temporal API | Олег Левченко | `oA8vXBOu8S0` | ☐ |
| 029 | 2026-11-27 | AI в команді: правила, скіли і хто тепер потрібен | Олег Левченко | `d6rjxuP78jE` | ☐ |
| 030 | 2026-12-04 | У коді Senior, на дзвінку Junior: як прокачати робочу англійську | Сергій Литвин | `p9mb8sm-6r0` | ☐ |
| 031 | 2026-12-11 | Чому вас не наймають: HR розбирає, де ламається пошук роботи, ч.2 · Юлія Каюнко ⚠️ | Олег Левченко, Юлія Каюнко | `LMh4nEtVAOE` | ☐ |
| 032 | 2026-12-18 | Один API на C#, Node.js, Go і Rust: з чого почати бекенд · Андрій Ткач ⚠️ | Андрій Ткач | `xPDxEOMf9_M` | ☐ |
| 033 | 2026-12-25 | 250 відгуків, 16 співбесід, перші $100 з YouTube: наш 2026 в IT | Олег Левченко | `4pHievsuMZA` | ☐ |

Titles that differ between the stream page and the streams list (UA):

| # | Stream page (`title`) | Streams list (`listTopic`) |
|---|---|---|
| 005 | CTO, метал і Laravel + Inertia.js · Олег Таланов | CTO, метал і Laravel + Inertia.js |
| 012 | InertiaJS: SPA без окремого API? · Олег Таланов | InertiaJS: SPA без окремого API? |
| 025 | IT-найм без фільтрів: рекрутер vs розробник, ч.1 · Юлія Каюнко | IT-найм без фільтрів: рекрутер vs розробник, ч.1 |
| 027 | Як знайти роботу в IT зараз: досвід з мобілки і вебу · Владислав Баранкевич | Як знайти роботу в IT зараз: досвід з мобілки і вебу |
| 031 | Чому вас не наймають: HR розбирає, де ламається пошук роботи, ч.2 · Юлія Каюнко | Чому вас не наймають: HR розбирає, де ламається пошук роботи, ч.2 |
| 032 | Один API на C#, Node.js, Go і Rust: з чого почати бекенд · Андрій Ткач | Один API на C#, Node.js, Go і Rust: з чого почати бекенд |

Since the redesign the streams list takes its text from the stream page heading and drops the guest's name, so these differences are expected.

Also check:

- **#010, #011, #014, #015, #016, #020, #021, #022, #023, #030, #032 list only the guest.** The site lists the host only when they take an active part for the whole stream. Is that right for each of these?
- **#029** on YouTube is still titled "… Розмова з CTO", although the stream became an open conversation without the guest. The site has the new title.

### Speakers

| Slug | Name (UA) | Name (EN) | LinkedIn | Streams (derived) | OK |
|---|---|---|---|---|---|
| `andrii-tkach` | Андрій Ткач | Andrii Tkach | ✅ | 032 | ☐ |
| `ihor-kotov` | Ігор Котов | Ihor Kotov | ✅ | 013 | ☐ |
| `oleh-levchenko` | Олег Левченко | Oleh Levchenko | — | 001, 002, 003, 004, 005, 006, 007, 008, 009, 012, 013, 017, 018, 019, 024, 025, 026, 027, 028, 029, 031, 033 | ☐ |
| `oleh-talanov` | Олег Таланов | Oleh Talanov | ✅ | 005, 012 | ☐ |
| `oleksandr-blazheiko` | Олександр Блажейко | Oleksandr Blazheiko | ✅ | 002, 003, 004, 006, 007, 008, 010, 011, 014, 015, 016, 017, 020, 021, 023 | ☐ |
| `serhii-lytvyn` | Сергій Литвин | Serhii Lytvyn | ✅ | 022, 030 | ☐ |
| `vladyslav-barankevych` | Владислав Баранкевич | Vladyslav Barankevych | ✅ | 027 | ☐ |
| `yuliia-kaiunko` | Юлія Каюнко | Yuliia Kaiunko | ✅ | 025, 031 | ☐ |
