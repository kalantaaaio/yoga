# yoga

Кастомний JS для Webflow-сайту йога-студії.

## Скрипти

- `home.js` — фільтри пошуку занять (jQuery select dropdown), payload з type/level/format/time/day/city
- `booking.js` — обробка бронювання, інтеграція з WayForPay (бекенд на Railway), розрахунок зайнятих місць по часу
- `instruktors.js` — фільтри для списку інструкторів (паралельна логіка з home.js)
- `instruktors-name.js` — сторінка конкретного інструктора: розклад по днях тижня, підрахунок годин і хвилин
