"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Specialization = {
  id: string;
  shortName: string;
  name: string;
  color: string;
  destinations: string[];
};

type Unit = {
  id: string;
  shortName: string;
  name: string;
  level: string;
  about: string;
  duties: string[];
};

const SPECIALIZATIONS: Specialization[] = [
  {
    id: "iao",
    shortName: "ИАО",
    name: "Информационно-аналитическое обеспечение",
    color: "#a78bfa",
    destinations: ["giac", "oad"],
  },
  {
    id: "otor",
    shortName: "ОТОР",
    name: "Оперативно-техническое обеспечение раскрытия и расследования киберпреступлений",
    color: "#f0716a",
    destinations: ["ubk", "bstm"],
  },
  {
    id: "ke",
    shortName: "КЭ",
    name: "Компьютерная экспертиза",
    color: "#3cc4cf",
    destinations: ["ekc"],
  },
  {
    id: "ibas",
    shortName: "ИБАС",
    name: "Информационная безопасность автоматизированных систем",
    color: "#6a9bff",
    destinations: ["gcszi", "ditszi"],
  },
  {
    id: "iaosm",
    shortName: "ИАОСМ",
    name: "Информационно-аналитическое обеспечение в сфере миграции",
    color: "#e2b54a",
    destinations: ["guvm"],
  },
];

const UNITS: Unit[] = [
  {
    id: "giac",
    shortName: "ГИАЦ",
    name: "Главный информационно-аналитический центр МВД России",
    level: "Центральный аппарат",
    about:
      "Главное информационно-аналитическое подразделение МВД России, обеспечивающее ведение государственных информационных ресурсов и учётов, информационно-телекоммуникационную поддержку органов внутренних дел.",
    duties: [
      "Извлечение данных из реляционных баз",
      "Инструментальная визуализация и анализ данных",
      "Работа с технологиями больших данных и искусственного интеллекта",
      "Предиктивная аналитика",
    ],
  },
  {
    id: "oad",
    shortName: "ОАД",
    name: "Организационно-аналитический департамент МВД России",
    level: "Центральный аппарат",
    about:
      "Организационно-аналитическое подразделение центрального аппарата МВД России, обеспечивающее информационно-аналитическое сопровождение оперативной деятельности органов внутренних дел.",
    duties: [
      "Анализ оперативной обстановки",
      "Извлечение и сопоставление данных",
      "Информационно-аналитическое обеспечение подразделений МВД",
      "Подготовка аналитических материалов и прогнозов",
    ],
  },
  {
    id: "ubk",
    shortName: "УБК",
    name: "Управление по организации борьбы с противоправным использованием информационно-коммуникационных технологий МВД России",
    level: "Центральный аппарат",
    about:
      "Управление МВД России по организации выявления, предупреждения, пресечения и раскрытия преступлений с использованием информационно-коммуникационных технологий.",
    duties: [
      "Анализ открытых источников и получение оперативно значимой информации",
      "Оперативно-разыскная деятельность с применением информационных технологий",
      "Раскрытие противоправного использования информационно-коммуникационных технологий",
      "Взаимодействие с операторами связи и цифровыми сервисами",
    ],
  },
  {
    id: "bstm",
    shortName: "БСТМ",
    name: "Бюро специальных технических мероприятий МВД России",
    level: "Центральный аппарат",
    about:
      "Специализированное подразделение МВД России для организации и проведения оперативно-технических мероприятий и применения специальных технических средств.",
    duties: [
      "Исследование электронных носителей информации",
      "Организация и применение оперативно-технических средств",
      "Получение и анализ оперативно значимых данных",
      "Техническое сопровождение оперативных мероприятий",
    ],
  },
  {
    id: "guvm",
    shortName: "ГУВМ",
    name: "Главное управление по вопросам миграции МВД России",
    level: "Центральный аппарат",
    about:
      "Управление МВД России, ответственное за реализацию государственной миграционной политики и контроль соблюдения миграционного законодательства.",
    duties: [
      "Разработка и эксплуатация информационных систем миграционной сферы",
      "Анализ данных и моделирование миграционных процессов",
      "Управление цифровыми проектами в сфере миграции",
      "Управление инцидентами кибербезопасности миграционных систем",
    ],
  },
  {
    id: "ekc",
    shortName: "ЭКЦ",
    name: "Экспертно-криминалистический центр МВД России",
    level: "Центральный аппарат и регионы",
    about:
      "Ведущее экспертно-криминалистическое подразделение МВД России, обеспечивающее проведение исследований в рамках уголовного и административного судопроизводства.",
    duties: [
      "Аппаратно-компьютерная экспертиза",
      "Поиск и восстановление данных на электронных носителях",
      "Сетевая экспертиза",
      "Реверс-инжиниринг и радиотехническая экспертиза",
    ],
  },
  {
    id: "ditszi",
    shortName: "ДИТСиЗИ",
    name: "Департамент информационных технологий, связи и защиты информации МВД России",
    level: "Центральный аппарат",
    about:
      "Департамент МВД России, отвечающий за развитие информационных и телекоммуникационных технологий, автоматизированных систем и защищённую обработку информации.",
    duties: [
      "Разработка защищённых автоматизированных систем",
      "Криптография и применение технологий туннельного шифрования",
      "Мониторинг и защита от киберугроз",
      "Защита объектов критической информационной инфраструктуры",
    ],
  },
  {
    id: "gcszi",
    shortName: "ГЦСиЗИ",
    name: "Главный центр связи и защиты информации МВД России",
    level: "Подведомственное учреждение ДИТСиЗИ",
    about:
      "Федеральное казённое учреждение: выполняет работы и оказывает услуги в сфере связи и защиты информации для системы МВД России.",
    duties: [
      "Эксплуатация и сопровождение систем связи и информационных систем",
      "Защита информации в ведомственных сетях",
      "Реагирование на инциденты информационной безопасности",
    ],
  },
];

const useCount = (target: number) => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - started) / 900, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
};

export function SpecializationCareers() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState("iao");
  const [hoveredSpecialization, setHoveredSpecialization] = useState<
    string | null
  >(null);
  const [hoveredUnit, setHoveredUnit] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const specRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const unitRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [lines, setLines] = useState<string[]>([]);

  const selected = SPECIALIZATIONS.find((item) => item.id === selectedId)!;
  const activeSpecializationId = hoveredSpecialization ?? selectedId;
  const activeSpecialization = SPECIALIZATIONS.find(
    (item) => item.id === activeSpecializationId,
  );
  const specializationCount = useCount(SPECIALIZATIONS.length);
  const unitCount = useCount(UNITS.length);
  const routeCount = useCount(
    SPECIALIZATIONS.reduce(
      (total, specialization) => total + specialization.destinations.length,
      0,
    ),
  );

  useEffect(() => {
    const draw = () => {
      if (!mapRef.current || window.innerWidth < 900) {
        setLines([]);
        return;
      }
      const mapRect = mapRef.current.getBoundingClientRect();
      const next: string[] = [];
      SPECIALIZATIONS.forEach((spec) => {
        spec.destinations.forEach((unitId) => {
          const from = specRefs.current[spec.id]?.getBoundingClientRect();
          const to = unitRefs.current[unitId]?.getBoundingClientRect();
          if (!from || !to) return;
          const x1 = from.right - mapRect.left;
          const y1 = from.top + from.height / 2 - mapRect.top;
          const x2 = to.left - mapRect.left;
          const y2 = to.top + to.height / 2 - mapRect.top;
          const bend = (x2 - x1) * 0.5;
          next.push(
            `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}|${spec.id}|${unitId}|${spec.color}`,
          );
        });
      });
      setLines(next);
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);

  const activeUnitIds = useMemo(() => {
    if (hoveredUnit) return [hoveredUnit];
    if (hoveredSpecialization) {
      return (
        SPECIALIZATIONS.find((item) => item.id === hoveredSpecialization)
          ?.destinations ?? []
      );
    }
    return selected.destinations;
  }, [hoveredSpecialization, hoveredUnit, selected]);

  const unitSpecializations = (unitId: string) =>
    SPECIALIZATIONS.filter((spec) => spec.destinations.includes(unitId));

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070f1d] text-[#eaf0fa]">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-155 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at 18% 10%, rgba(226,181,74,.35), transparent 38%), radial-gradient(ellipse at 80% 30%, rgba(59,92,180,.35), transparent 42%)",
        }}
      />
      <main className="relative">
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: shouldReduceMotion ? 0 : 0.08,
              duration: shouldReduceMotion ? 0 : 0.55,
              ease: "easeOut",
            }}
            className="mt-6 text-7xl font-bold leading-[1.02] tracking-tight sm:text-7xl lg:text-8xl"
          >
            Куда ведёт{" "}
            <span className="bg-linear-to-r from-[#e2b54a] via-[#f5dc9a] to-[#e2b54a] bg-size-[200%_100%] bg-clip-text text-transparent">
              специализация
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: shouldReduceMotion ? 0 : 0.16,
              duration: shouldReduceMotion ? 0 : 0.55,
              ease: "easeOut",
            }}
            className="mt-6 max-w-3xl text-lg text-[#a9b8d0]"
          >
            Наведите на специализацию, чтобы увидеть маршрут выпускника.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: shouldReduceMotion ? 0 : 0.24,
              duration: shouldReduceMotion ? 0 : 0.55,
              ease: "easeOut",
            }}
            className="mt-8 flex flex-wrap gap-10"
          >
            {[
              [specializationCount, "специализации"],
              [unitCount, "подразделений"],
              [routeCount, "маршрутов"],
            ].map(([count, label], index) => (
              <div key={index}>
                <b className="block text-4xl font-bold tracking-tight">
                  {count}
                </b>
                <span className="text-sm text-[#7f92b0]">{label}</span>
              </div>
            ))}
          </motion.div>

          <motion.div
            ref={mapRef}
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: shouldReduceMotion ? 0 : 0.3,
              duration: shouldReduceMotion ? 0 : 0.65,
              ease: "easeOut",
            }}
            className="relative mt-14 grid grid-cols-1 items-center gap-6 rounded-3xl border border-[#1c2f50] bg-[linear-gradient(160deg,rgba(19,37,74,.75),rgba(12,24,48,.75))] p-5 backdrop-blur md:grid-cols-[5fr_2fr_4.4fr] md:p-9"
          >
            <svg
              className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
              aria-hidden
            >
              {lines.map((line, index) => {
                const [d, specId, unitId, color] = line.split("|");
                const active = hoveredUnit
                  ? unitId === hoveredUnit
                  : specId === activeSpecializationId;
                return (
                  <motion.path
                    key={index}
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeLinecap="round"
                    initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                    animate={{
                      pathLength: 1,
                      strokeWidth: active ? 3 : 2,
                      opacity: active
                        ? 1
                        : hoveredUnit || hoveredSpecialization
                          ? 0.08
                          : 0.55,
                    }}
                    transition={{
                      pathLength: {
                        duration: shouldReduceMotion ? 0 : 1.1,
                        delay: shouldReduceMotion ? 0 : 0.4 + index * 0.08,
                        ease: "easeOut",
                      },
                      strokeWidth: {
                        duration: shouldReduceMotion ? 0 : 0.3,
                      },
                      opacity: {
                        duration: shouldReduceMotion ? 0 : 0.3,
                      },
                    }}
                  />
                );
              })}
            </svg>
            <div className="relative z-10 grid gap-3">
              <h3 className="mb-1 text-xs font-medium text-[#7f92b0]">
                Специализация
              </h3>
              {SPECIALIZATIONS.map((spec) => {
                const active = hoveredUnit
                  ? spec.destinations.includes(hoveredUnit)
                  : spec.id === activeSpecializationId;
                return (
                  <button
                    ref={(node) => {
                      specRefs.current[spec.id] = node;
                    }}
                    key={spec.id}
                    onMouseEnter={() => setHoveredSpecialization(spec.id)}
                    onMouseLeave={() => setHoveredSpecialization(null)}
                    onFocus={() => setHoveredSpecialization(spec.id)}
                    onBlur={() => setHoveredSpecialization(null)}
                    onClick={() => {
                      setSelectedId(spec.id);
                      document.getElementById("routes")?.scrollIntoView();
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-[transform,opacity,border-color,background-color] duration-200 ease-out motion-reduce:transition-none"
                    style={{
                      borderColor: active ? spec.color : "#2b4572",
                      background: active ? "#13254a" : "#0f1d36",
                      transform: active ? "translateX(6px)" : "translateX(0)",
                      opacity:
                        active || (!hoveredSpecialization && !hoveredUnit)
                          ? 1
                          : 0.45,
                    }}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        background: spec.color,
                        boxShadow: `0 0 14px ${spec.color}`,
                      }}
                    />
                    <b className="min-w-16 text-lg">{spec.shortName}</b>
                    <span className="text-sm leading-snug text-[#a9b8d0]">
                      {spec.name}
                    </span>
                  </button>
                );
              })}
            </div>
            <div />
            <div className="relative z-10 grid gap-3">
              <h3 className="mb-1 text-xs font-medium text-[#7f92b0]">
                Подразделение
              </h3>
              {UNITS.map((unit) => {
                const active = activeUnitIds.includes(unit.id);
                return (
                  <button
                    ref={(node) => {
                      unitRefs.current[unit.id] = node;
                    }}
                    key={unit.id}
                    onMouseEnter={() => setHoveredUnit(unit.id)}
                    onMouseLeave={() => setHoveredUnit(null)}
                    onFocus={() => setHoveredUnit(unit.id)}
                    onBlur={() => setHoveredUnit(null)}
                    onClick={() =>
                      document
                        .getElementById(`unit-${unit.id}`)
                        ?.scrollIntoView({ block: "center" })
                    }
                    className="flex items-center cursor-pointer gap-3 rounded-2xl border px-4 py-3 text-left transition-[transform,opacity,border-color,background-color] duration-200 ease-out motion-reduce:transition-none"
                    style={{
                      borderColor: active
                        ? hoveredUnit
                          ? "#e2b54a"
                          : (activeSpecialization?.color ?? "#e2b54a")
                        : "#2b4572",
                      background: active ? "#13254a" : "#0f1d36",
                      transform: active ? "translateX(-6px)" : "translateX(0)",
                      opacity:
                        active || (!hoveredSpecialization && !hoveredUnit)
                          ? 1
                          : 0.45,
                    }}
                  >
                    <b className="min-w-20 text-lg">{unit.shortName}</b>
                    <span className="text-sm text-[#a9b8d0]">
                      {unitSpecializations(unit.id).length} специализации
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Подразделения подробно
          </h2>
          <p className="mt-4 max-w-3xl text-[#a9b8d0]">
            Чем занимается каждое подразделение и выпускники каких специализаций
            туда приходят.
          </p>
          <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {UNITS.map((unit, index) => (
              <motion.article
                id={`unit-${unit.id}`}
                key={unit.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: shouldReduceMotion ? 0 : (index % 3) * 0.08,
                  duration: shouldReduceMotion ? 0 : 0.45,
                  ease: "easeOut",
                }}
                className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-6 transition-[transform,border-color] duration-200 ease-out hover:border-[#e2b54a] motion-reduce:transition-none"
              >
                <div className="text-3xl font-bold tracking-tight text-[#e2b54a]">
                  {unit.shortName}
                </div>
                <h3 className="mt-3 text-lg leading-tight">{unit.name}</h3>
                <p className="mt-4 text-sm text-[#a9b8d0]">{unit.about}</p>
                <h4 className="mt-5 text-sm font-medium text-[#7f92b0]">
                  Чем занимаются сотрудники
                </h4>
                <ul className="mt-2 grid list-disc gap-1 pl-5 text-sm text-[#a9b8d0] marker:text-[#e2b54a]">
                  {unit.duties.map((duty) => (
                    <li key={duty}>{duty}</li>
                  ))}
                </ul>
                <h4 className="mt-5 text-sm font-medium text-[#7f92b0]">
                  Принимает выпускников
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {unitSpecializations(unit.id).map((spec) => (
                    <span
                      key={spec.id}
                      className="rounded-full border px-3 py-1 text-xs"
                      style={{
                        borderColor: spec.color,
                        color: spec.color,
                        background: `${spec.color}18`,
                      }}
                    >
                      {spec.shortName}
                    </span>
                  ))}
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
