# База знаний по информационной безопасности

<div align="center">
  <img src="./public/logo.png" alt="Логотип базы знаний" width="220" />

  <p>
    Интерактивная платформа для изучения учебного плана, компетенций и профессиональных маршрутов в области информационной безопасности.
  </p>

[![Next.js](https://img.shields.io/badge/Next.js-070F1D?style=for-the-badge&logo=nextdotjs&logoColor=EAF0FA)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-6A9BFF?style=for-the-badge&logo=react&logoColor=FFFFFF)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-A78BFA?style=for-the-badge&logo=tailwind-css&logoColor=070F1D)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-E2B54A?style=for-the-badge&logo=framer&logoColor=1A1406)](https://motion.dev/)
[![Zustand](https://img.shields.io/badge/Zustand-F0716A?style=for-the-badge&logoColor=FFFFFF)](https://zustand.docs.pmnd.rs/)

</div>

## Возможности

- Интерактивная карта дисциплин и компетенций с выбором специализации.
- Древо обучения в виде React Flow-графа по семестрам.
- Карта корреляций для поиска общих компетенций и связей дисциплин.
- Цепочка дисциплин К1-К4 с фильтрацией по категориям и семестрам.
- Симулятор обучения для выбора дисциплин и анализа формируемых навыков.
- Трекер прогресса с индивидуальным списком навыков и достижениями.
- Сравнение выбранных дисциплин по компетенциям и уровню их освоения.
- Страница трудоустройства со специализациями и подразделениями органов МВД.

## Разделы приложения

| Маршрут                          | Назначение                                                 |
| -------------------------------- | ---------------------------------------------------------- |
| `/`                              | Карта дисциплин, выбор специализации и сравнение дисциплин |
| `/education-tree`                | Иерархическое древо специальности, семестров и дисциплин   |
| `/correlations`                  | Корреляции и общие компетенции дисциплин                   |
| `/correlations/curriculum-chain` | Цепочка учебных дисциплин К1-К4                            |
| `/simulator`                     | Планирование обучения и выбор дисциплин                    |
| `/tracker`                       | Прогресс освоения навыков и достижения                     |
| `/careers`                       | Специализации, подразделения и маршруты трудоустройства    |

## Технологии

- Next.js 16 с App Router и статическим экспортом
- React 19
- TypeScript
- Tailwind CSS 4
- Framer Motion
- React Flow / `@xyflow/react`
- Zustand
- Recharts
- Lucide React
- ESLint


## Структура проекта

```text
knowledge-base/
├── app/
│   ├── page.tsx                    # Карта дисциплин
│   ├── careers/                    # Специализации и трудоустройство
│   ├── correlations/               # Корреляции и цепочка дисциплин
│   ├── education-tree/             # Древо обучения
│   ├── simulator/                  # Симулятор обучения
│   ├── tracker/                    # Трекер прогресса
│   └── globals.css                 # Глобальная цветовая схема
├── src/
│   ├── components/
│   │   ├── nodes/                  # Узлы React Flow
│   │   ├── ui/                     # Базовые UI-компоненты
│   │   ├── badge-display.tsx       # Отображение достижений
│   │   └── specialization-careers.tsx
│   ├── data/                       # Локальные данные и словари
│   ├── lib/                        # Загрузка и нормализация данных API
│   ├── store/                      # Zustand-хранилище
│   └── types/                      # Общие TypeScript-типы
├── public/
│   └── logo.png
├── Dockerfile
├── docker-compose.yml
└── nginx.conf
```
