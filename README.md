# Windows с нуля

Сайт-визитка цифрового куратора с консультацией по установке Windows 10 и 11.
Свёрстан на чистом HTML и CSS, без сборщиков и JavaScript.

**Живая версия:** https://metaamfik.github.io/windows-s-nulya/

## Страницы и блоки

- Обо мне
- О консультации: формат, длительность, аудитория 16–45 лет
- Программа из пяти циклов на CSS-вкладках
- FAQ
- Контакты: Telegram [@Metaamfik](https://t.me/Metaamfik)
- Видео о консультации: рекламный ролик 30 секунд с голосом куратора (16:9 на сайте, 9:16 для Reels и Shorts — в раскрывающемся блоке)

## Видео

| Файл | Что это |
| --- | --- |
| `assets/ad.mp4` | Ролик 1920×1080 (16:9), 30 c, H.264 + AAC, голос куратора + музыка |
| `assets/ad-vertical.mp4` | Ролик 1080×1920 (9:16) для Reels, Shorts и Stories |
| `assets/poster.jpg` | Постер 16:9 (финальный кадр с QR-кодом) |
| `assets/poster-vertical.jpg` | Постер 9:16 |

Исходники и скрипты сборки ролика — в `../presentation/Общее/Реклама/Видео/`.
Оба видео используют `preload="none"`, поэтому не замедляют загрузку страницы.

## Структура

```
index.html              — разметка и контент
css/style.css           — стили, адаптив, анимации
assets/logo-mark.svg    — иконка логотипа и favicon
assets/logo-lockup.png  — логотип с подписью для подвала
assets/logo.png         — исходный PNG логотипа
assets/ad.mp4           — рекламный ролик 16:9
assets/ad-vertical.mp4  — рекламный ролик 9:16
assets/poster.jpg       — постер 16:9
assets/poster-vertical.jpg — постер 9:16
```

## Как открыть

Откройте `index.html` в браузере — сайт работает без сервера и зависимостей.
Шрифт Inter подключается с Google Fonts, при отсутствии интернета используется системный.

## Доступность

- Вкладки переключаются с клавиатуры
- Есть skip-link и видимый фокус
- Учитывается `prefers-reduced-motion`
- Lighthouse: Accessibility, Best Practices, SEO — 100
