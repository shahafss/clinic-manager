# English copy for owner approval (feature 014, T049)

The owner approved the English copy on 2026-12-02.

Source of truth: `apps/web/messages/en.json` (Hebrew: `he.json`). Scope: every string used by the homepage, guest header, mobile drawer, footer and page metadata. `<b>` is plum emphasis; `<ltr>` isolates a left-to-right fragment; `{brand}` and `{year}` are filled in at runtime (brand = `marketing.wordmark`).

Notes for the owner:

- The `languageSwitcher.locales.he` and `languageSwitcher.locales.en` keys are not rendered on the page, so their values need no review.
- Rows marked **new, not in mockup** were written by the implementer and do not appear in the approved mockup, so they need a first read.
- Rows marked **pending owner decision** have a Hebrew line that is still undecided; the Hebrew is unchanged and the English should be revisited once it is settled.
- `marketing.hero.titleLine2` was shortened in this pass from "We handle the rest." to "We do the rest." (and the same phrase inside `marketing.meta.ogTitle`): at 1280-1440px the longer line wrapped by about 2px and made the English headline three lines instead of two. Revert if you prefer the longer wording and accept a three-line headline on desktop.
- The header call to action "Open an account" is kept at its current length: at 360px it leaves only about 12px spare.
- `marketing.wordmark` is "קליניקה" in both languages (the product name is not translated).

| Key | Hebrew | English | Status |
|---|---|---|---|
| `marketing.hero.titleLine1` | אתם מטפלים. | You treat. |  |
| `marketing.hero.titleLine2` | אנחנו על כל השאר. | We do the rest. | shortened in T049 (was "We handle the rest.") |
| `marketing.hero.lead` | <b>מערכת ניהול למטפלי רפואה סינית עצמאיים.</b> יומן תורים, תיקי מטופלים, סיכומי טיפול, תזכורות בוואטסאפ וקבלות, מסודרים במקום אחד ובעברית. | <b>Practice management for independent Chinese medicine practitioners.</b> Appointment calendar, patient records, treatment summaries, WhatsApp reminders and receipts, all in one place and in Hebrew. |  |
| `marketing.hero.allCapabilities` | לכל היכולות | All capabilities |  |
| `marketing.hero.calendarAlt` | יומן תורים שבועי של הקליניקה, עם נתוני הדגמה | The clinic's weekly appointment calendar, with demo data | new, not in mockup |
| `marketing.wordmark` | קליניקה | קליניקה |  |
| `marketing.meta.title` | {brand} \| מערכת ניהול למטפלי רפואה סינית עצמאיים | {brand} \| Practice management for independent Chinese medicine practitioners | new, not in mockup |
| `marketing.meta.description` | יומן תורים, תיקי מטופלים, סיכומי טיפול, תזכורות בוואטסאפ וקבלות, מסודרים במקום אחד ובעברית. | Appointment calendar, patient records, treatment summaries, WhatsApp reminders and receipts, all in one place and in Hebrew. | new, not in mockup |
| `marketing.meta.ogTitle` | {brand}: אתם מטפלים. אנחנו על כל השאר. | {brand}: you treat. We do the rest. | new, not in mockup; shortened in T049 (was "We handle the rest.") |
| `marketing.meta.ogDescription` | מערכת ניהול למטפלי רפואה סינית עצמאיים. יומן תורים, תיקי מטופלים, סיכומי טיפול, תזכורות בוואטסאפ וקבלות, מסודרים במקום אחד ובעברית. | Practice management for independent Chinese medicine practitioners. Appointment calendar, patient records, treatment summaries, WhatsApp reminders and receipts, all in one place and in Hebrew. | new, not in mockup |
| `marketing.record.title` | כל מטופל, כל טיפול, במקום אחד | Every patient, every treatment, in one place |  |
| `marketing.record.lead` | <b>התיק של המטופל מחכה לכם לפני שהוא נכנס לחדר.</b> סיכום הטיפול הקודם, הנקודות שנבחרו, אבחון לשון ודופק, מרשמי צמחים ומסמכים מצורפים. | <b>The patient's record is waiting for you before they walk into the room.</b> The previous treatment summary, the points chosen, tongue and pulse diagnosis, herbal prescriptions and attached documents. |  |
| `marketing.record.imageAlt` | תיק מטופלת לדוגמה: פרטי קשר, סדרת טיפולים, נקודות בטיפול האחרון ואבחון, עם נתוני הדגמה | A sample patient record: contact details, treatment series, points from the last treatment and diagnosis, with demo data | new, not in mockup |
| `marketing.reminders.title` | תזכורות שיוצאות לבד | Reminders that go out on their own |  |
| `marketing.reminders.lead` | <b>המטופלים מקבלים תזכורת בוואטסאפ ומאשרים בהודעה אחת.</b> ההגעה מסומנת ביומן בלי שתרימו טלפון, ואתם לא רודפים אחרי אף אחד בין טיפול לטיפול. | <b>Patients get a WhatsApp reminder and confirm with a single message.</b> The confirmation is marked in the calendar without you picking up the phone, and you don't have to chase anyone between treatments. |  |
| `marketing.reminders.imageAlt` | שיחת וואטסאפ לדוגמה: תזכורת לתור, המטופלת מאשרת הגעה והתור מסומן ביומן, עם נתוני הדגמה | A sample WhatsApp conversation: an appointment reminder, the patient confirms and the appointment is marked in the calendar, with demo data | new, not in mockup |
| `marketing.demoNotice` | המסכים מוצגים עם נתוני הדגמה. השמות אינם של מטופלים אמיתיים. | The screens are shown with demo data. The names are not those of real patients. |  |
| `marketing.types.title` | סוגי הטיפול שלכם, בצבעים שלכם | Your treatment types, in your colours |  |
| `marketing.types.lead` | <b>מגדירים פעם אחת שם, משך וצבע לכל טיפול.</b> מאותו רגע היומן כולו נקרא במבט אחד, ובחירת סוג הטיפול בתור חדש קובעת את משך התור לבד. | <b>Define a name, a duration and a colour for each treatment once.</b> From then on the whole calendar reads at a glance, and picking the treatment type for a new appointment sets its length for you. | reworded by owner decision 2026-12-03 (T065); the "two clicks" claim was dropped as unverified. |
| `marketing.types.note` | אלה דוגמאות. את השמות, המשכים והצבעים קובעים אתם. | These are examples. You set the names, durations and colours. |  |
| `marketing.types.items.acupuncture.name` | דיקור | Acupuncture |  |
| `marketing.types.items.acupuncture.kind` | טיפול המשך | Follow-up treatment |  |
| `marketing.types.items.acupuncture.duration` | 45 דקות | 45 minutes |  |
| `marketing.types.items.cupping.name` | כוסות רוח | Cupping |  |
| `marketing.types.items.cupping.kind` | טיפול קצר | Short treatment |  |
| `marketing.types.items.cupping.duration` | 30 דקות | 30 minutes |  |
| `marketing.types.items.tuina.name` | טווינא | Tuina |  |
| `marketing.types.items.tuina.kind` | טיפול מלא | Full treatment |  |
| `marketing.types.items.tuina.duration` | 60 דקות | 60 minutes |  |
| `marketing.types.items.herbs.name` | צמחי מרפא | Herbal medicine |  |
| `marketing.types.items.herbs.kind` | התאמת פורמולה | Formula adjustment |  |
| `marketing.types.items.herbs.duration` | 30 דקות | 30 minutes |  |
| `marketing.capabilities.title` | כל היכולות, בקצרה | All the capabilities, in brief |  |
| `marketing.capabilities.lead` | <b>מה שקליניקה של מטפל אחד צריכה, ולא יותר.</b> נכנסים, קובעים תורים ועובדים. | <b>What a one-practitioner clinic needs, and no more.</b> Sign in, book appointments and get to work. |  |
| `marketing.capabilities.items.calendar.title` | יומן תורים | Appointment calendar |  |
| `marketing.capabilities.items.calendar.body` | גוררים תור כדי להזיז אותו, קובעים סדרת טיפולים חוזרת, והמערכת לא נותנת לקבוע שני תורים על אותה שעה. | Drag an appointment to move it, set up a recurring treatment series, and the system won't let you book two appointments at the same time. |  |
| `marketing.capabilities.items.records.title` | תיקי מטופלים | Patient records |  |
| `marketing.capabilities.items.records.body` | פרטי קשר, סיבת הפנייה, היסטוריית הטיפולים ומסמכים מצורפים. חיפוש מטופל לפי שם מכל מקום במערכת. | Contact details, reason for visit, treatment history and attached documents. Search for a patient by name from anywhere in the system. |  |
| `marketing.capabilities.items.summaries.title` | סיכומי טיפול | Treatment summaries |  |
| `marketing.capabilities.items.summaries.body` | סיכום מסודר לכל טיפול, במבנה <ltr>SOAP</ltr>. כל הסיכומים שמורים בתיק המטופל. | A tidy summary for every treatment, in <ltr>SOAP</ltr> format. Every summary is kept in the patient's record. | reworded by owner decision 2026-12-03 (T065); the "previous summary open on return" claim was dropped as unverified. |
| `marketing.capabilities.items.reminders.title` | תזכורות בוואטסאפ | WhatsApp reminders |  |
| `marketing.capabilities.items.reminders.body` | תזכורת יוצאת למטופל לפני התור. הוא מאשר בהודעה, והאישור מסומן ביומן. | A reminder goes out to the patient before the appointment. They confirm in a message, and the confirmation is marked in the calendar. |  |
| `marketing.capabilities.items.receipts.title` | קבלות | Receipts |  |
| `marketing.capabilities.items.receipts.body` | מפיקים קבלה בסוף הטיפול ושולחים אותה למטופל. | Issue a receipt at the end of the treatment and send it to the patient. |  |
| `marketing.capabilities.items.assistant.title` | עוזר <ltr>AI</ltr> | <ltr>AI</ltr> assistant |  |
| `marketing.capabilities.items.assistant.body` | שואלים בעברית, למשל ״מה עשינו בטיפול האחרון של יעל?״, ומקבלים תשובה מתוך הסיכומים שכתבתם. העוזר קורא בלבד. | Ask in Hebrew, for example “What did we do in Yael's last treatment?”, and get an answer drawn from the summaries you wrote. The assistant is read-only. |  |
| `marketing.security.title` | שומרים על המידע של המטופלים שלכם | We protect your patients' information |  |
| `marketing.security.lead` | <b>תיק מטופל הוא מידע רפואי רגיש.</b> ככה המערכת שומרת עליו, בלי שתצטרכו להגדיר דבר. | <b>A patient record is sensitive medical information.</b> This is how the system protects it, without you having to set anything up. |  |
| `marketing.security.privacyLink` | למדיניות הפרטיות המלאה | Read the full privacy policy |  |
| `marketing.security.items.separation.title` | הקליניקה שלכם מופרדת | Your clinic is kept separate |  |
| `marketing.security.items.separation.body` | המידע שלכם מופרד מזה של כל קליניקה אחרת במערכת. | Your data is kept separate from that of every other clinic on the system. |  |
| `marketing.security.items.signIn.title` | כניסה מוגנת | Protected sign-in |  |
| `marketing.security.items.signIn.body` | הסיסמה נשמרת בצורה שאי אפשר לשחזר, והחשבון ננעל אחרי כמה ניסיונות כניסה שגויים. אפשר גם להיכנס עם חשבון <ltr>Google</ltr>. | The password is stored in a form that can't be recovered, and the account locks after several failed sign-in attempts. You can also sign in with a <ltr>Google</ltr> account. |  |
| `marketing.security.items.documents.title` | מסמכים בקישור זמני | Documents behind a temporary link |  |
| `marketing.security.items.documents.body` | מסמך מצורף נפתח בקישור שפג תוך זמן קצר, וכל צפייה או הורדה נרשמת. | An attached document opens through a link that expires within a short time, and every view or download is logged. |  |
| `marketing.security.items.connection.title` | חיבור מוצפן | Encrypted connection |  |
| `marketing.security.items.connection.body` | כל מה שעובר בין הדפדפן שלכם למערכת מוצפן בדרך. | Everything travelling between your browser and the system is encrypted in transit. |  |
| `marketing.faq.title` | שאלות נפוצות | Frequently asked questions |  |
| `marketing.faq.items.audience.question` | למי המערכת מתאימה? | Who is the system for? |  |
| `marketing.faq.items.audience.answer` | למטפלים עצמאיים ברפואה סינית: דיקור, כוסות רוח, טווינא וצמחי מרפא. היא בנויה לקליניקה של מטפל אחד, בלי מזכירות. | Independent Chinese medicine practitioners: acupuncture, cupping, tuina and herbal medicine. It is built for a one-practitioner clinic, with no front desk. |  |
| `marketing.faq.items.install.question` | צריך להתקין משהו? | Do I need to install anything? |  |
| `marketing.faq.items.install.answer` | לא. המערכת עובדת בדפדפן, בלי התקנה ובלי עדכונים. | No. The system works in the browser, with no installation and no updates. |  |
| `marketing.faq.items.hebrew.question` | המערכת בעברית? | Is the system in Hebrew? |  |
| `marketing.faq.items.hebrew.answer` | כן. עברית היא שפת ברירת המחדל, כולל כתיבה מימין לשמאל. יש גם ממשק באנגלית. | Yes. Hebrew is the default language, including right-to-left writing. There is also an English interface. |  |
| `marketing.faq.items.reminders.question` | איך המטופלים מקבלים תזכורות? | How do patients get reminders? |  |
| `marketing.faq.items.reminders.answer` | בהודעת וואטסאפ לפני התור. המטופל מאשר הגעה בהודעה חוזרת, והאישור מסומן ביומן. | In a WhatsApp message before the appointment. The patient confirms in a reply, and the confirmation is marked in the calendar. |  |
| `marketing.faq.items.assistant.question` | מה עוזר ה־<ltr>AI</ltr> יודע לעשות? | What can the <ltr>AI</ltr> assistant do? |  |
| `marketing.faq.items.assistant.answer` | הוא עונה על שאלות מתוך סיכומי הטיפול ותיקי המטופלים שלכם, למשל מה היה בטיפול האחרון של מטופל. הוא קורא בלבד ולא משנה דבר בתיקים. | It answers questions from your treatment summaries and patient records, for example what happened in a patient's last treatment. It is read-only and changes nothing in the records. |  |
| `marketing.faq.items.access.question` | מי רואה את המידע של המטופלים שלי? | Who can see my patients' information? |  |
| `marketing.faq.items.access.answer` | רק אתם. קליניקות אחרות לא יכולות לראות את המידע שלכם. המידע של כל קליניקה מופרד, וכל צפייה או הורדה של מסמך מצורף נרשמת. | Only you. Other clinics can't see your data. Each clinic's data is kept separate, and every view or download of an attached document is logged. |  |
| `marketing.footer.navLabel` | ניווט תחתון | Footer navigation | new, not in mockup |
| `marketing.footer.legalLabel` | מידע משפטי | Legal | new, not in mockup |
| `marketing.footer.copyright` | © {year} {brand}. כל הזכויות שמורות. | © {year} {brand}. All rights reserved. |  |
| `marketing.footer.privacy` | מדיניות פרטיות | Privacy policy |  |
| `marketing.footer.terms` | תנאי שימוש | Terms of use |  |
| `marketing.footer.dashboard` | ללוח הבקרה | Go to the dashboard | new, not in mockup |
| `header.guest.home` | בית | Home |  |
| `header.guest.features` | יכולות | Features |  |
| `header.guest.security` | אבטחה ופרטיות | Security & privacy |  |
| `header.guest.faq` | שאלות נפוצות | FAQ |  |
| `header.guest.signIn` | כניסה | Sign in |  |
| `header.guest.openAccount` | פתחו חשבון | Open an account |  |
| `header.guest.homeAria` | {brand}, לעמוד הבית | {brand}, home page | new, not in mockup |
| `header.nav.label` | ניווט ראשי | Main navigation |  |
| `header.nav.labelMobile` | ניווט מובייל | Mobile navigation |  |
| `header.mobile.openMenu` | פתח תפריט | Open menu |  |
| `header.mobile.closeMenu` | סגור תפריט | Close menu |  |
| `header.cta.openDashboard` | פתח את לוח הבקרה | Open the dashboard |  |
| `languageSwitcher.label` | שפה | Language |  |
| `languageSwitcher.locales.he` | עברית | עברית |  |
| `languageSwitcher.locales.en` | English | English |  |

Existing strings reused as is (not new to this feature): `header.nav.label`, `header.nav.labelMobile`, `header.mobile.*`, `header.cta.openDashboard`, `languageSwitcher.*`.
