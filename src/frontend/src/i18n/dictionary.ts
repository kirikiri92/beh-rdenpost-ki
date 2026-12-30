export const LOCALES = ["de", "ru", "uk"] as const;

export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  de: "Deutsch",
  ru: "Русский",
  uk: "Українська",
};

const de = {
  "app.name": "Behördenpost KI",
  "app.tagline":
    "Offizielle Schreiben erfassen, übersetzen und auf diesem Gerät ablegen.",
  "app.footerNote": "Ohne Anmeldung. Alle Aufnahmen bleiben auf diesem Gerät.",

  "nav.translator": "Übersetzer",
  "nav.camera": "Kamera",
  "nav.archive": "Archiv",
  "nav.sample": "Muster",
  "nav.home": "Start",
  "nav.activity": "Aktivität",

  "language.label": "Sprache",

  "home.title": "Brief erfassen",
  "home.subtitle": "Foto machen oder Text einfügen",
  "home.action": "Kamera öffnen",
  "home.translatorTitle": "Übersetzer",
  "home.translatorDescription": "Texte eingeben & übersetzen",
  "home.cameraTitle": "Kamera-Übersetzung",
  "home.cameraDescription": "Dokumente direkt scannen",
  "home.archiveTitle": "Archiv",
  "home.archiveDescription": "Gespeicherte Briefe",
  "home.card.document": "Schriftstücke",
  "home.card.document_desc":
    "Antrag, Brief oder Formular von der KI erstellen lassen",

  "activity.title": "Aktivität",
  "activity.subtitle": "Ihre zuletzt gespeicherten Aufnahmen.",
  "activity.empty": "Noch keine Aufnahmen gespeichert.",
  "activity.emptyHint":
    "Erfassen Sie einen Brief über die Startseite, um ihn hier zu sehen.",
  "activity.openArchive": "Zum Archiv",

  "profile.title": "Profil",
  "profile.subtitle": "Über diese App und Ihre Einstellungen.",
  "profile.languageTitle": "Sprache",
  "profile.languageDescription": "Wählen Sie die Sprache der Oberfläche.",
  "profile.accessTitle": "Ohne Anmeldung",
  "profile.accessDescription":
    "Diese App funktioniert ohne Konto und ohne Anmeldung. Sie können sie sofort nutzen.",
  "profile.privacyTitle": "Auf diesem Gerät",
  "profile.privacyDescription":
    "Alle Aufnahmen und Übersetzungen bleiben lokal auf diesem Gerät gespeichert.",

  "translator.title": "Übersetzer",
  "translator.subtitle":
    "Text eingeben und zwischen Deutsch, Russisch und Ukrainisch übersetzen.",
  "translator.sourceLabel": "Von",
  "translator.targetLabel": "Nach",
  "translator.placeholder": "Text eingeben …",
  "translator.submit": "Übersetzen",
  "translator.resultTitle": "Übersetzung",
  "translator.copy": "Kopieren",
  "translator.copied": "Kopiert",
  "translator.error": "Übersetzung fehlgeschlagen. Bitte erneut versuchen.",
  "translator.emptyInput": "Bitte zuerst einen Text eingeben.",
  "translator.sameLanguage": "Bitte zwei verschiedene Sprachen wählen.",
  "translator.tooLong": "Der Text ist zu lang. Bitte kürzen Sie ihn.",
  "translator.inferenceFailed":
    "Die Übersetzung ist gerade nicht möglich. Bitte erneut versuchen.",

  "camera.title": "Kamera",
  "camera.subtitle":
    "Dokument fotografieren, Text erkennen und in Ihre Sprache übersetzen.",
  "camera.capture": "Foto aufnehmen",
  "camera.recognize": "Text erkennen",
  "camera.recognizedTitle": "Erkannter Text",
  "camera.translationTitle": "Übersetzung",
  "camera.targetLabel": "Zielsprache",
  "camera.translate": "Übersetzen",
  "camera.save": "Im Archiv speichern",
  "camera.saved": "Im Archiv gespeichert",
  "camera.noCamera": "Keine Kamera gefunden. Bitte ein Bild auswählen.",
  "camera.chooseImage": "Bild auswählen",
  "camera.emptyRecognition": "Kein Text erkannt. Bitte erneut aufnehmen.",

  "archive.title": "Archiv",
  "archive.subtitle": "Ihre Aufnahmen und Übersetzungen auf diesem Gerät.",
  "archive.empty": "Noch keine Aufnahmen gespeichert.",
  "archive.delete": "Löschen",
  "archive.deleteConfirm": "Wirklich löschen?",
  "archive.cancel": "Abbrechen",
  "archive.kindCamera": "Kamera",
  "archive.kindTranslation": "Übersetzung",
  "archive.kind.antrag": "Antrag",
  "archive.kind.brief": "Brief",
  "archive.kind.formular": "Formular",
  "archive.open": "Öffnen",
  "archive.close": "Schließen",
  "archive.full_text": "Vollständiger Text",

  "document.title": "Schriftstück erstellen",
  "document.subtitle":
    "Beschreiben Sie Ihr Anliegen – die KI formuliert ein passendes Schriftstück.",
  "document.kind.antrag": "Antrag",
  "document.kind.brief": "Brief",
  "document.kind.formular": "Formular",
  "document.kind_label": "Art des Schriftstücks",
  "document.source_label": "Grundlage",
  "document.source.description": "Beschreibung",
  "document.source.capture": "Gespeicherte Aufnahme",
  "document.description_label": "Beschreiben Sie kurz, worum es geht",
  "document.description_placeholder":
    "Zum Beispiel: Antrag auf Wohngeld für eine vierköpfige Familie …",
  "document.capture_label": "Aufnahme wählen",
  "document.capture_empty": "Noch keine Aufnahme gespeichert",
  "document.language_label": "Sprache des Schriftstücks",
  "document.generate": "Schriftstück erstellen",
  "document.generating": "Die KI schreibt Ihr Schriftstück …",
  "document.result_title": "Ihr Schriftstück",
  "document.save_hint": "Im Archiv gespeichert",
  "document.error.empty": "Bitte geben Sie eine Beschreibung ein.",
  "document.error.too_short": "Die Beschreibung ist zu kurz.",
  "document.error.too_long": "Die Beschreibung ist zu lang.",
  "document.error.inference":
    "Die KI konnte das Schriftstück nicht erstellen. Bitte versuchen Sie es erneut.",
  "document.error.generic":
    "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
  "document.open_archive": "Zum Archiv",

  "sample.title": "Muster",
  "sample.subtitle": "Alle neuen Funktionen in der Vorschau.",
  "sample.translatorTitle": "Übersetzer",
  "sample.translatorDescription":
    "Texte zwischen Deutsch, Russisch und Ukrainisch übersetzen.",
  "sample.cameraTitle": "Kamera-Übersetzung",
  "sample.cameraDescription":
    "Dokumente fotografieren, Text erkennen und übersetzen.",
  "sample.archiveTitle": "Archiv",
  "sample.archiveDescription":
    "Aufnahmen und Übersetzungen lokal auf dem Gerät ablegen.",
  "sample.accessTitle": "Offener Zugang",
  "sample.accessDescription":
    "Sofort nutzbar – ohne Anmeldung und ohne Freigabe.",
  "sample.open": "Zur Funktion",

  "footer.builtWith": "Erstellt mit",
} as const;

export type TranslationKey = keyof typeof de;

const ru: Record<TranslationKey, string> = {
  "app.name": "Behördenpost KI",
  "app.tagline":
    "Сканируйте официальные письма, переводите их и храните на этом устройстве.",
  "app.footerNote": "Без входа. Все записи остаются на этом устройстве.",

  "nav.translator": "Переводчик",
  "nav.camera": "Камера",
  "nav.archive": "Архив",
  "nav.sample": "Образец",
  "nav.home": "Главная",
  "nav.activity": "Активность",

  "language.label": "Язык",

  "home.title": "Сканировать письмо",
  "home.subtitle": "Сделайте фото или вставьте текст",
  "home.action": "Открыть камеру",
  "home.translatorTitle": "Переводчик",
  "home.translatorDescription": "Введите текст и переведите",
  "home.cameraTitle": "Перевод с камеры",
  "home.cameraDescription": "Сканируйте документы напрямую",
  "home.archiveTitle": "Архив",
  "home.archiveDescription": "Сохранённые письма",
  "home.card.document": "Документы",
  "home.card.document_desc":
    "Создайте заявление, письмо или формуляр с помощью ИИ",

  "activity.title": "Активность",
  "activity.subtitle": "Ваши последние сохранённые записи.",
  "activity.empty": "Пока нет сохранённых записей.",
  "activity.emptyHint":
    "Отсканируйте письмо на главной странице, чтобы увидеть его здесь.",
  "activity.openArchive": "К архиву",

  "profile.title": "Профиль",
  "profile.subtitle": "Об этом приложении и ваших настройках.",
  "profile.languageTitle": "Язык",
  "profile.languageDescription": "Выберите язык интерфейса.",
  "profile.accessTitle": "Без входа",
  "profile.accessDescription":
    "Приложение работает без аккаунта и без входа. Вы можете пользоваться им сразу.",
  "profile.privacyTitle": "На этом устройстве",
  "profile.privacyDescription":
    "Все записи и переводы хранятся локально на этом устройстве.",

  "translator.title": "Переводчик",
  "translator.subtitle":
    "Введите текст и переведите его между немецким, русским и украинским.",
  "translator.sourceLabel": "С",
  "translator.targetLabel": "На",
  "translator.placeholder": "Введите текст …",
  "translator.submit": "Перевести",
  "translator.resultTitle": "Перевод",
  "translator.copy": "Копировать",
  "translator.copied": "Скопировано",
  "translator.error": "Не удалось перевести. Пожалуйста, попробуйте ещё раз.",
  "translator.emptyInput": "Сначала введите текст.",
  "translator.sameLanguage": "Выберите два разных языка.",
  "translator.tooLong": "Текст слишком длинный. Пожалуйста, сократите его.",
  "translator.inferenceFailed":
    "Перевод сейчас невозможен. Пожалуйста, попробуйте ещё раз.",

  "camera.title": "Камера",
  "camera.subtitle":
    "Сфотографируйте документ, распознайте текст и переведите на свой язык.",
  "camera.capture": "Сделать фото",
  "camera.recognize": "Распознать текст",
  "camera.recognizedTitle": "Распознанный текст",
  "camera.translationTitle": "Перевод",
  "camera.targetLabel": "Целевой язык",
  "camera.translate": "Перевести",
  "camera.save": "Сохранить в архив",
  "camera.saved": "Сохранено в архиве",
  "camera.noCamera": "Камера не найдена. Пожалуйста, выберите изображение.",
  "camera.chooseImage": "Выбрать изображение",
  "camera.emptyRecognition": "Текст не распознан. Пожалуйста, снимите снова.",

  "archive.title": "Архив",
  "archive.subtitle": "Ваши записи и переводы на этом устройстве.",
  "archive.empty": "Пока нет сохранённых записей.",
  "archive.delete": "Удалить",
  "archive.deleteConfirm": "Действительно удалить?",
  "archive.cancel": "Отмена",
  "archive.kindCamera": "Камера",
  "archive.kindTranslation": "Перевод",
  "archive.kind.antrag": "Заявление",
  "archive.kind.brief": "Письмо",
  "archive.kind.formular": "Формуляр",
  "archive.open": "Открыть",
  "archive.close": "Закрыть",
  "archive.full_text": "Полный текст",

  "document.title": "Создать документ",
  "document.subtitle":
    "Опишите вашу ситуацию — ИИ составит подходящий документ.",
  "document.kind.antrag": "Заявление",
  "document.kind.brief": "Письмо",
  "document.kind.formular": "Формуляр",
  "document.kind_label": "Тип документа",
  "document.source_label": "Основа",
  "document.source.description": "Описание",
  "document.source.capture": "Сохранённая запись",
  "document.description_label": "Кратко опишите, о чём идёт речь",
  "document.description_placeholder":
    "Например: заявление на жилищное пособие для семьи из четырёх человек …",
  "document.capture_label": "Выбрать запись",
  "document.capture_empty": "Пока нет сохранённых записей",
  "document.language_label": "Язык документа",
  "document.generate": "Создать документ",
  "document.generating": "ИИ пишет ваш документ …",
  "document.result_title": "Ваш документ",
  "document.save_hint": "Сохранено в архиве",
  "document.error.empty": "Пожалуйста, введите описание.",
  "document.error.too_short": "Описание слишком короткое.",
  "document.error.too_long": "Описание слишком длинное.",
  "document.error.inference":
    "ИИ не смог создать документ. Пожалуйста, попробуйте ещё раз.",
  "document.error.generic":
    "Что-то пошло не так. Пожалуйста, попробуйте ещё раз.",
  "document.open_archive": "К архиву",

  "sample.title": "Образец",
  "sample.subtitle": "Все новые функции в предпросмотре.",
  "sample.translatorTitle": "Переводчик",
  "sample.translatorDescription":
    "Перевод текстов между немецким, русским и украинским.",
  "sample.cameraTitle": "Перевод с камеры",
  "sample.cameraDescription":
    "Фотографируйте документы, распознавайте текст и переводите.",
  "sample.archiveTitle": "Архив",
  "sample.archiveDescription":
    "Храните записи и переводы локально на устройстве.",
  "sample.accessTitle": "Открытый доступ",
  "sample.accessDescription": "Доступно сразу — без входа и без одобрения.",
  "sample.open": "К функции",

  "footer.builtWith": "Создано с помощью",
};

const uk: Record<TranslationKey, string> = {
  "app.name": "Behördenpost KI",
  "app.tagline":
    "Скануйте офіційні листи, перекладайте їх і зберігайте на цьому пристрої.",
  "app.footerNote": "Без входу. Усі записи залишаються на цьому пристрої.",

  "nav.translator": "Перекладач",
  "nav.camera": "Камера",
  "nav.archive": "Архів",
  "nav.sample": "Зразок",
  "nav.home": "Головна",
  "nav.activity": "Активність",

  "language.label": "Мова",

  "home.title": "Сканувати лист",
  "home.subtitle": "Зробіть фото або вставте текст",
  "home.action": "Відкрити камеру",
  "home.translatorTitle": "Перекладач",
  "home.translatorDescription": "Введіть текст і перекладіть",
  "home.cameraTitle": "Переклад із камери",
  "home.cameraDescription": "Скануйте документи напряму",
  "home.archiveTitle": "Архів",
  "home.archiveDescription": "Збережені листи",
  "home.card.document": "Документи",
  "home.card.document_desc":
    "Створіть заяву, лист або формуляр за допомогою ШІ",

  "activity.title": "Активність",
  "activity.subtitle": "Ваші останні збережені записи.",
  "activity.empty": "Поки що немає збережених записів.",
  "activity.emptyHint":
    "Відскануйте лист на головній сторінці, щоб побачити його тут.",
  "activity.openArchive": "До архіву",

  "profile.title": "Профіль",
  "profile.subtitle": "Про цей застосунок і ваші налаштування.",
  "profile.languageTitle": "Мова",
  "profile.languageDescription": "Виберіть мову інтерфейсу.",
  "profile.accessTitle": "Без входу",
  "profile.accessDescription":
    "Застосунок працює без облікового запису та без входу. Ви можете користуватися ним одразу.",
  "profile.privacyTitle": "На цьому пристрої",
  "profile.privacyDescription":
    "Усі записи та переклади зберігаються локально на цьому пристрої.",

  "translator.title": "Перекладач",
  "translator.subtitle":
    "Введіть текст і перекладіть його між німецькою, російською та українською.",
  "translator.sourceLabel": "З",
  "translator.targetLabel": "На",
  "translator.placeholder": "Введіть текст …",
  "translator.submit": "Перекласти",
  "translator.resultTitle": "Переклад",
  "translator.copy": "Копіювати",
  "translator.copied": "Скопійовано",
  "translator.error": "Не вдалося перекласти. Будь ласка, спробуйте ще раз.",
  "translator.emptyInput": "Спочатку введіть текст.",
  "translator.sameLanguage": "Виберіть дві різні мови.",
  "translator.tooLong": "Текст занадто довгий. Будь ласка, скоротіть його.",
  "translator.inferenceFailed":
    "Переклад зараз неможливий. Будь ласка, спробуйте ще раз.",

  "camera.title": "Камера",
  "camera.subtitle":
    "Сфотографуйте документ, розпізнайте текст і перекладіть своєю мовою.",
  "camera.capture": "Зробити фото",
  "camera.recognize": "Розпізнати текст",
  "camera.recognizedTitle": "Розпізнаний текст",
  "camera.translationTitle": "Переклад",
  "camera.targetLabel": "Цільова мова",
  "camera.translate": "Перекласти",
  "camera.save": "Зберегти в архів",
  "camera.saved": "Збережено в архіві",
  "camera.noCamera": "Камеру не знайдено. Будь ласка, виберіть зображення.",
  "camera.chooseImage": "Вибрати зображення",
  "camera.emptyRecognition": "Текст не розпізнано. Будь ласка, зніміть ще раз.",

  "archive.title": "Архів",
  "archive.subtitle": "Ваші записи та переклади на цьому пристрої.",
  "archive.empty": "Поки що немає збережених записів.",
  "archive.delete": "Видалити",
  "archive.deleteConfirm": "Дійсно видалити?",
  "archive.cancel": "Скасувати",
  "archive.kindCamera": "Камера",
  "archive.kindTranslation": "Переклад",
  "archive.kind.antrag": "Заява",
  "archive.kind.brief": "Лист",
  "archive.kind.formular": "Формуляр",
  "archive.open": "Відкрити",
  "archive.close": "Закрити",
  "archive.full_text": "Повний текст",

  "document.title": "Створити документ",
  "document.subtitle":
    "Опишіть вашу ситуацію — ШІ складе відповідний документ.",
  "document.kind.antrag": "Заява",
  "document.kind.brief": "Лист",
  "document.kind.formular": "Формуляр",
  "document.kind_label": "Тип документа",
  "document.source_label": "Основа",
  "document.source.description": "Опис",
  "document.source.capture": "Збережений запис",
  "document.description_label": "Коротко опишіть, про що йдеться",
  "document.description_placeholder":
    "Наприклад: заява на житлову допомогу для родини з чотирьох осіб …",
  "document.capture_label": "Вибрати запис",
  "document.capture_empty": "Поки що немає збережених записів",
  "document.language_label": "Мова документа",
  "document.generate": "Створити документ",
  "document.generating": "ШІ пише ваш документ …",
  "document.result_title": "Ваш документ",
  "document.save_hint": "Збережено в архіві",
  "document.error.empty": "Будь ласка, введіть опис.",
  "document.error.too_short": "Опис занадто короткий.",
  "document.error.too_long": "Опис занадто довгий.",
  "document.error.inference":
    "ШІ не зміг створити документ. Будь ласка, спробуйте ще раз.",
  "document.error.generic": "Щось пішло не так. Будь ласка, спробуйте ще раз.",
  "document.open_archive": "До архіву",

  "sample.title": "Зразок",
  "sample.subtitle": "Усі нові функції в попередньому перегляді.",
  "sample.translatorTitle": "Перекладач",
  "sample.translatorDescription":
    "Переклад текстів між німецькою, російською та українською.",
  "sample.cameraTitle": "Переклад із камери",
  "sample.cameraDescription":
    "Фотографуйте документи, розпізнавайте текст і перекладайте.",
  "sample.archiveTitle": "Архів",
  "sample.archiveDescription":
    "Зберігайте записи та переклади локально на пристрої.",
  "sample.accessTitle": "Відкритий доступ",
  "sample.accessDescription": "Доступно одразу — без входу та без схвалення.",
  "sample.open": "До функції",

  "footer.builtWith": "Створено за допомогою",
};

export const dictionaries: Record<Locale, Record<TranslationKey, string>> = {
  de,
  ru,
  uk,
};
