// Centralized UI translations. Tool values are never translated.
const strings = {
  "skip": {
    "en": "Skip to tools",
    "ru": "К инструментам"
  },
  "source": {
    "en": "View source",
    "ru": "Исходный код"
  },
  "hero1": {
    "en": "Dev tools.",
    "ru": "Инструменты."
  },
  "hero2": {
    "en": "Anywhere.",
    "ru": "Всегда под рукой."
  },
  "heroSub": {
    "en": "Everyday developer utilities, built to work on any screen.",
    "ru": "Повседневные инструменты разработчика для любого экрана."
  },
  "privacy": {
    "en": "Inputs stay in your browser",
    "ru": "Данные остаются в браузере"
  },
  "tools": {
    "en": "TOOLS",
    "ru": "ИНСТРУМЕНТЫ"
  },
  "json": {
    "en": "JSON Formatter",
    "ru": "Форматирование JSON"
  },
  "base64": {
    "en": "Base64",
    "ru": "Base64"
  },
  "uuid": {
    "en": "UUID Generator",
    "ru": "Генератор UUID"
  },
  "password": {
    "en": "Password Generator",
    "ru": "Генератор паролей"
  },
  "diff": {
    "en": "Text Diff",
    "ru": "Сравнение текста"
  },
  "color": {
    "en": "Color Converter",
    "ru": "Конвертер цветов"
  },
  "jwt": {
    "en": "JWT Decoder",
    "ru": "Декодер JWT"
  },
  "url": {
    "en": "URL Encoder",
    "ru": "Кодирование URL"
  },
  "unix": {
    "en": "Unix Time",
    "ru": "Время Unix"
  },
  "noscript": {
    "en": "Enable JavaScript to use these tools.",
    "ru": "Включите JavaScript для работы инструментов."
  },
  "jsonDesc": {
    "en": "Validate, format and minify JSON text.",
    "ru": "Проверка, форматирование и минификация JSON."
  },
  "base64Desc": {
    "en": "Encode or decode UTF-8 text. Standard and URL-safe Base64 supported.",
    "ru": "Кодирование и декодирование UTF-8. Поддержка стандартного и URL-safe Base64."
  },
  "uuidDesc": {
    "en": "Create random version 4 identifiers with your browser’s secure random generator.",
    "ru": "Создавайте случайные идентификаторы UUID v4 с помощью защищённого генератора браузера."
  },
  "passwordDesc": {
    "en": "Generate passwords with cryptographically secure randomness.",
    "ru": "Генерируйте пароли с криптографически стойкой случайностью."
  },
  "diffDesc": {
    "en": "Compare two texts, line by line. Up to 1,000 lines in each input.",
    "ru": "Сравнивайте тексты построчно, до 1 000 строк в каждом поле."
  },
  "colorDesc": {
    "en": "Convert solid colors between HEX, RGB and HSL.",
    "ru": "Преобразуйте цвета между HEX, RGB и HSL."
  },
  "jwtDesc": {
    "en": "Inspect the decoded header and payload of a compact JWT.",
    "ru": "Просматривайте декодированные заголовок и полезную нагрузку JWT."
  },
  "urlDesc": {
    "en": "Encode or decode URL components with percent encoding.",
    "ru": "Кодируйте и декодируйте компоненты URL с помощью percent-encoding."
  },
  "unixDesc": {
    "en": "Convert Unix timestamps to ISO UTC dates and back.",
    "ru": "Преобразуйте метки времени Unix в даты ISO UTC и обратно."
  },
  "example": {
    "en": "Try example",
    "ru": "Пример"
  },
  "input": {
    "en": "INPUT",
    "ru": "ВВОД"
  },
  "output": {
    "en": "OUTPUT",
    "ru": "РЕЗУЛЬТАТ"
  },
  "indent": {
    "en": "Indent",
    "ru": "Отступ"
  },
  "spaces2": {
    "en": "2 spaces",
    "ru": "2 пробела"
  },
  "spaces4": {
    "en": "4 spaces",
    "ru": "4 пробела"
  },
  "format": {
    "en": "Format",
    "ru": "Форматировать"
  },
  "minify": {
    "en": "Minify",
    "ru": "Сжать"
  },
  "copy": {
    "en": "Copy result",
    "ru": "Копировать"
  },
  "clear": {
    "en": "Clear",
    "ru": "Очистить"
  },
  "encode": {
    "en": "Encode",
    "ru": "Кодировать"
  },
  "decode": {
    "en": "Decode",
    "ru": "Декодировать"
  },
  "useResult": {
    "en": "Use result",
    "ru": "Вставить результат"
  },
  "jsonHint": {
    "en": "JSON uses JavaScript number precision. Formatting also keeps only the last value of duplicate keys; avoid using it for lossless conversion of such data.",
    "ru": "JSON ограничен точностью чисел JavaScript. При повторяющихся ключах сохраняется только последнее значение; не используйте для преобразования без потерь таких данных."
  },
  "base64Hint": {
    "en": "Base64 is not encryption. Decoding is limited to valid UTF-8 text, not arbitrary binary files.",
    "ru": "Base64 — не шифрование. Декодирование поддерживает только корректный текст UTF-8, не произвольные бинарные файлы."
  },
  "urlSafe": {
    "en": "URL-safe encoding",
    "ru": "Кодирование URL-safe"
  },
  "uuidCount": {
    "en": "NUMBER OF UUIDS",
    "ru": "КОЛИЧЕСТВО UUID"
  },
  "genUuid": {
    "en": "Generate UUIDs",
    "ru": "Создать UUID"
  },
  "passwordLen": {
    "en": "PASSWORD LENGTH",
    "ru": "ДЛИНА ПАРОЛЯ"
  },
  "groups": {
    "en": "CHARACTER GROUPS",
    "ru": "НАБОРЫ СИМВОЛОВ"
  },
  "lower": {
    "en": "Lowercase (a–z)",
    "ru": "Строчные (a–z)"
  },
  "upper": {
    "en": "Uppercase (A–Z)",
    "ru": "Заглавные (A–Z)"
  },
  "digits": {
    "en": "Numbers (0–9)",
    "ru": "Цифры (0–9)"
  },
  "symbols": {
    "en": "Symbols (!@#)",
    "ru": "Символы (!@#)"
  },
  "genPassword": {
    "en": "Generate password",
    "ru": "Создать пароль"
  },
  "passwordHint": {
    "en": "Passwords aren’t saved by this app. Your operating system may retain copied values in its clipboard history.",
    "ru": "Приложение не сохраняет пароли. Операционная система может хранить скопированные значения в истории буфера обмена."
  },
  "oldText": {
    "en": "ORIGINAL TEXT",
    "ru": "ИСХОДНЫЙ ТЕКСТ"
  },
  "newText": {
    "en": "UPDATED TEXT",
    "ru": "НОВЫЙ ТЕКСТ"
  },
  "compare": {
    "en": "Compare",
    "ru": "Сравнить"
  },
  "changes": {
    "en": "CHANGES",
    "ru": "ИЗМЕНЕНИЯ"
  },
  "diffHint": {
    "en": "Removed lines start with −, added lines with +. The result is a readable comparison, not a Git patch.",
    "ru": "Удалённые строки начинаются с −, добавленные — с +. Результат — читаемое сравнение, а не Git-патч."
  },
  "colorInput": {
    "en": "HEX OR RGB",
    "ru": "HEX ИЛИ RGB"
  },
  "convert": {
    "en": "Convert",
    "ru": "Преобразовать"
  },
  "colorHint": {
    "en": "Accepts #RGB, #RRGGBB and decimal rgb() input. Alpha channels and named colors are not supported.",
    "ru": "Допустимы #RGB, #RRGGBB и десятичный rgb(). Прозрачность и названия цветов не поддерживаются."
  },
  "jwtHint": {
    "en": "Decoding does not verify the signature or validate the claims. Never treat decoded values as trusted; avoid pasting real tokens on shared devices.",
    "ru": "Декодирование не проверяет подпись или утверждения (claims). Не доверяйте декодированным значениям; не вставляйте настоящие токены на общих устройствах."
  },
  "urlHint": {
    "en": "Use component encoding for individual query parameters. Form mode represents spaces with +; literal + is encoded as %2B.",
    "ru": "Режим предназначен для отдельных параметров URL. В режиме форм пробелы заменяются на +, а символ + кодируется как %2B."
  },
  "formMode": {
    "en": "Form mode (space as +)",
    "ru": "Режим формы (пробел как +)"
  },
  "unit": {
    "en": "Unit",
    "ru": "Единица"
  },
  "seconds": {
    "en": "Seconds",
    "ru": "Секунды"
  },
  "milliseconds": {
    "en": "Milliseconds",
    "ru": "Миллисекунды"
  },
  "toUtc": {
    "en": "Unix → UTC",
    "ru": "Unix → UTC"
  },
  "toUnix": {
    "en": "ISO → Unix",
    "ru": "ISO → Unix"
  },
  "now": {
    "en": "Now",
    "ru": "Сейчас"
  },
  "unixHint": {
    "en": "For ISO input, include a timezone such as Z or +03:00. Seconds can have up to three decimal places; milliseconds must be integers.",
    "ru": "Для ISO укажите часовой пояс, например Z или +03:00. Секунды могут содержать до трёх десятичных знаков; миллисекунды — целые."
  },
  "report": {
    "en": "Report an issue",
    "ru": "Сообщить об ошибке"
  },
  "license": {
    "en": "MIT License",
    "ru": "Лицензия MIT"
  },
  "offlineCheck": {
    "en": "Preparing offline mode…",
    "ru": "Подготовка офлайн-режима…"
  },
  "offlineReady": {
    "en": "Offline ready",
    "ru": "Готово к офлайн-работе"
  },
  "offlineUnavailable": {
    "en": "Offline unavailable",
    "ru": "Офлайн недоступен"
  },
  "offlineUpdate": {
    "en": "Update ready — close and reopen",
    "ru": "Обновление готово — закройте и откройте приложение"
  },
  "installTitle": {
    "en": "Install on your device",
    "ru": "Установить на устройство"
  },
  "installHelp": {
    "en": "On iPhone: open in Safari, tap Share, choose Add to Home Screen, then Open as Web App and Add. On other devices, use the browser’s install option if available. Open once online to prepare offline mode.",
    "ru": "На iPhone: откройте в Safari, нажмите «Поделиться», выберите «На экран Домой», включите «Открыть как веб-приложение» и нажмите «Добавить». На других устройствах используйте установку из меню браузера, если она доступна. Сначала откройте сайт с интернетом."
  },
  "jsonPlaceholder": {
    "en": "Formatted JSON appears here",
    "ru": "Здесь появится JSON"
  },
  "base64Placeholder": {
    "en": "Paste text or Base64",
    "ru": "Вставьте текст или Base64"
  },
  "resultPlaceholder": {
    "en": "Result appears here",
    "ru": "Здесь появится результат"
  },
  "uuidPlaceholder": {
    "en": "Generated UUIDs appear here",
    "ru": "Здесь появятся UUID"
  },
  "passwordPlaceholder": {
    "en": "Your password appears here",
    "ru": "Здесь появится пароль"
  },
  "oldPlaceholder": {
    "en": "Paste original text",
    "ru": "Вставьте исходный текст"
  },
  "newPlaceholder": {
    "en": "Paste updated text",
    "ru": "Вставьте новый текст"
  },
  "jwtPlaceholder": {
    "en": "Paste a compact JWT",
    "ru": "Вставьте компактный JWT"
  },
  "urlPlaceholder": {
    "en": "Paste a URL component",
    "ru": "Вставьте компонент URL"
  },
  "unixPlaceholder": {
    "en": "Timestamp or ISO date",
    "ru": "Метка времени или дата ISO"
  },
  "navAria": {
    "en": "Developer tools",
    "ru": "Инструменты разработчика"
  },
  "workspaceAria": {
    "en": "Tool workspace",
    "ru": "Рабочая область"
  },
  "homeAria": {
    "en": "PushOff Toolkit home",
    "ru": "Главная PushOff Toolkit"
  },
  "diffPlaceholder": {
    "en": "Comparison appears here",
    "ru": "Здесь появится сравнение"
  },
  "noColor": {
    "en": "No color selected",
    "ru": "Цвет не выбран"
  },
  "langAria": {
    "en": "Interface language",
    "ru": "Язык интерфейса"
  },
  "validJson": {
    "en": "Valid JSON · {0} characters",
    "ru": "Корректный JSON · символов: {0}"
  },
  "encoded": {
    "en": "Encoded · {0} characters",
    "ru": "Закодировано · символов: {0}"
  },
  "decoded": {
    "en": "Decoded · {0} characters",
    "ru": "Декодировано · символов: {0}"
  },
  "uuidGenerated": {
    "en": "{0} UUIDs generated",
    "ru": "Создано UUID: {0}"
  },
  "passwordGenerated": {
    "en": "Password generated · {0} characters",
    "ru": "Пароль создан · символов: {0}"
  },
  "diffStatus": {
    "en": "+{0} added · −{1} removed",
    "ru": "+{0} добавлено · −{1} удалено"
  },
  "emptyDiff": {
    "en": "Both inputs are empty.",
    "ru": "Оба поля пустые."
  },
  "colorConverted": {
    "en": "Color converted",
    "ru": "Цвет преобразован"
  },
  "colorPreview": {
    "en": "Color preview: {0}",
    "ru": "Цвет: {0}"
  },
  "jwtDecoded": {
    "en": "Decoded only — signature not verified",
    "ru": "Декодировано — подпись не проверена"
  },
  "unixConverted": {
    "en": "Time converted",
    "ru": "Время преобразовано"
  },
  "copied": {
    "en": "Copied to clipboard",
    "ru": "Скопировано в буфер обмена"
  },
  "manualCopy": {
    "en": "Automatic copy unavailable. Copy the selected result manually.",
    "ru": "Автоматическое копирование недоступно. Скопируйте выделенный результат вручную."
  },
  "invalidJson": {
    "en": "Invalid JSON. Check the input syntax.",
    "ru": "Некорректный JSON. Проверьте синтаксис."
  },
  "unknownError": {
    "en": "Something went wrong. Check the input.",
    "ru": "Не удалось обработать ввод. Проверьте данные."
  }
};
const errors = {
  "Input is limited to 250,000 characters.": "Ввод ограничен 250 000 символами.",
  "Choose an indentation of 0, 2 or 4.": "Выберите отступ 0, 2 или 4.",
  "Invalid Base64 alphabet.": "Недопустимый алфавит Base64.",
  "Invalid Base64 length or padding.": "Некорректная длина или дополнение Base64.",
  "Invalid Base64 trailing bits.": "Некорректные завершающие биты Base64.",
  "Decoded bytes are not valid UTF-8 text.": "Декодированные байты не являются корректным UTF-8.",
  "Secure randomness is unavailable. Use a modern browser over HTTPS.": "Защищённый генератор недоступен. Используйте современный браузер с HTTPS.",
  "Password length must be between 12 and 128.": "Длина пароля должна быть от 12 до 128.",
  "Select at least one valid character group.": "Выберите хотя бы один набор символов.",
  "Enter #RGB, #RRGGBB or rgb(0, 128, 255).": "Введите #RGB, #RRGGBB или rgb(0, 128, 255).",
  "RGB channels must be between 0 and 255.": "Значения RGB должны быть от 0 до 255.",
  "Compare up to 1,000 lines per input.": "До 1 000 строк в каждом поле.",
  "Choose between 1 and 50 UUIDs.": "Выберите от 1 до 50 UUID.",
  "Input contains invalid Unicode.": "Ввод содержит некорректные символы Unicode.",
  "Invalid percent encoding or UTF-8.": "Некорректное percent-encoding или UTF-8.",
  "Enter a three-part compact JWT (header.payload.signature).": "Введите JWT из трёх частей (header.payload.signature).",
  "JWT header or payload is not a valid JSON object.": "Заголовок или полезная нагрузка JWT не являются корректным объектом JSON.",
  "Choose seconds or milliseconds.": "Выберите секунды или миллисекунды.",
  "Enter an integer timestamp or seconds with up to 3 decimal places.": "Введите целую метку времени или секунды с точностью до 3 знаков.",
  "Timestamp is outside the supported date range.": "Метка времени вне допустимого диапазона.",
  "Enter an ISO date with timezone, e.g. 2027-01-01T00:00:00Z.": "Введите дату ISO с часовым поясом, например 2027-01-01T00:00:00Z.",
  "Invalid ISO calendar date or time.": "Некорректная дата или время ISO."
};

export function translate(lang, key, ...args) {
  const item = strings[key];
  if (!item) return key;
  return (item[lang] || item.en).replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)] ?? ''));
}
export function translateError(lang, message) {
  if (Object.hasOwn(errors, message)) return lang === 'ru' ? errors[message] : message;
  return translate(lang, 'unknownError');
}
