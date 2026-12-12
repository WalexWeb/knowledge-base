"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Clock,
  Network,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CompetencyType, Discipline, Skill, SkillLevel } from "../types";
import {
  breakdownByDiscipline,
  collectAllSkills,
  competencyBaseId,
  countUniqueCompetencies,
  pairwiseOverlaps,
  skillsInAllDisciplines,
} from "../utils/comparison-stats";
import { SkillCloud } from "./skill-cloud";

interface ComparisonPanelProps {
  selectedDisciplines: Discipline[];
  onClear?: () => void;
  onSkillClick?: (skillId: string) => void;
}

const COMPETENCY_COLORS: Record<CompetencyType, string> = {
  УК: "#6a9bff",
  ПК: "#a78bfa",
  ОПК: "#3cc4cf",
};

const LEVEL_COLORS: Record<SkillLevel, string> = {
  знать: "#6a9bff",
  уметь: "#e2b54a",
  владеть: "#3cc4cf",
};

const LEVEL_LABELS: Record<SkillLevel, string> = {
  знать: "Знать",
  уметь: "Уметь",
  владеть: "Владеть",
};

const DISCIPLINE_ACCENTS = ["#6a9bff", "#a78bfa", "#3cc4cf", "#e2b54a"];

const TOOLTIP_STYLE = {
  backgroundColor: "#0c1830",
  border: "1px solid #2b4572",
  borderRadius: "12px",
  color: "#eaf0fa",
  boxShadow: "0 12px 32px rgba(0,0,0,.28)",
};

const TOOLTIP_CONTENT_STYLE = {
  ...TOOLTIP_STYLE,
  maxWidth: "min(280px, calc(100vw - 32px))",
  fontSize: 11,
  lineHeight: 1.35,
  whiteSpace: "normal" as const,
  overflowWrap: "anywhere" as const,
};

const TOOLTIP_ITEM_STYLE = {
  color: "#a9b8d0",
  fontSize: 11,
  lineHeight: 1.35,
  whiteSpace: "normal" as const,
  overflowWrap: "anywhere" as const,
};

const TOOLTIP_LABEL_STYLE = {
  color: "#eaf0fa",
  fontWeight: 600,
  fontSize: 11,
  lineHeight: 1.35,
  whiteSpace: "normal" as const,
  overflowWrap: "anywhere" as const,
};

const TOOLTIP_WRAPPER_STYLE = { zIndex: 50 };

const AXIS_TICK_STYLE = { fill: "#7f92b0", fontSize: 12 };

function shortName(name: string, maxLength = 24) {
  return name.length > maxLength ? `${name.slice(0, maxLength - 1)}…` : name;
}

export const ComparisonPanel: React.FC<ComparisonPanelProps> = ({
  selectedDisciplines,
  onClear,
  onSkillClick,
}) => {
  const allSkills = useMemo(
    () => collectAllSkills(selectedDisciplines),
    [selectedDisciplines],
  );
  const uniqueCompetencyCount = useMemo(
    () => countUniqueCompetencies(allSkills),
    [allSkills],
  );
  const sharedSkills = useMemo(
    () => skillsInAllDisciplines(selectedDisciplines),
    [selectedDisciplines],
  );
  const disciplineBreakdown = useMemo(
    () => breakdownByDiscipline(selectedDisciplines),
    [selectedDisciplines],
  );

  const competencyChartData = useMemo(
    () =>
      selectedDisciplines.map((discipline) => {
        const competencyById = new Map<string, Skill>();
        discipline.skills.forEach((skill) => {
          const id = competencyBaseId(skill.id);
          if (!competencyById.has(id)) competencyById.set(id, skill);
        });

        const counts: Record<CompetencyType, number> = {
          УК: 0,
          ПК: 0,
          ОПК: 0,
        };
        competencyById.forEach((skill) => {
          counts[skill.type]++;
        });

        return {
          name: discipline.name,
          shortName: shortName(discipline.name),
          ...counts,
        };
      }),
    [selectedDisciplines],
  );

  const levelChartData = useMemo(
    () =>
      disciplineBreakdown.map(({ discipline, levels }) => ({
        name: discipline.name,
        shortName: shortName(discipline.name),
        ...levels,
      })),
    [disciplineBreakdown],
  );

  const overlapData = useMemo(() => {
    const disciplinesById = new Map(
      selectedDisciplines.map((discipline) => [discipline.id, discipline]),
    );

    return pairwiseOverlaps(selectedDisciplines).flatMap((pair) => {
      if (pair.sharedCompetencies === 0) return [];
      const first = disciplinesById.get(pair.a);
      const second = disciplinesById.get(pair.b);
      if (!first || !second) return [];

      const firstCompetencies = new Set(
        first.skills.map((skill) => competencyBaseId(skill.id)),
      );
      const secondCompetencies = new Set(
        second.skills.map((skill) => competencyBaseId(skill.id)),
      );
      const unionSize = new Set([...firstCompetencies, ...secondCompetencies])
        .size;

      return [
        {
          ...pair,
          unionSize,
          overlapPercent: unionSize
            ? Math.round((pair.sharedCompetencies / unionSize) * 100)
            : 0,
        },
      ];
    });
  }, [selectedDisciplines]);

  const hasHours = selectedDisciplines.some(
    (discipline) => typeof discipline.hours === "number",
  );
  const totalHours = selectedDisciplines.reduce(
    (sum, discipline) => sum + (discipline.hours ?? 0),
    0,
  );
  const chartHeight = Math.min(
    380,
    Math.max(240, selectedDisciplines.length * 52),
  );

  const metrics = [
    {
      label: "Дисциплины",
      value: selectedDisciplines.length,
      note: "в сравнении",
      icon: BookOpen,
      accent: "#6a9bff",
    },
    {
      label: "Компетенции",
      value: uniqueCompetencyCount,
      note: "без повторов",
      icon: Network,
      accent: "#a78bfa",
    },
    {
      label: "Навыки",
      value: allSkills.length,
      note: "в выбранном наборе",
      icon: Target,
      accent: "#3cc4cf",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="overflow-hidden rounded-4xl border border-[#1c2f50] bg-[#0c1830] shadow-[0_24px_70px_rgba(0,0,0,.2)]"
    >
      <header className="relative overflow-hidden border-b border-[#1c2f50] bg-[linear-gradient(145deg,rgba(19,37,74,.95),rgba(12,24,48,.94))] px-5 py-6 sm:px-8 sm:py-7">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-[#6a9bff]/10 blur-[80px]"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div className="flex min-w-0 items-start gap-4">
            <div className="mt-1 grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#e2b54a]/35 bg-[#e2b54a]/10 text-[#e2b54a]">
              <BarChart3 size={23} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e2b54a]">
                Аналитика учебного плана
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#eaf0fa] sm:text-3xl">
                Сравнение дисциплин
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a9b8d0]">
                Структура компетенций, уровни освоения и пересечения между
                выбранными курсами.
              </p>
            </div>
          </div>

          {onClear && (
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onClear}
              aria-label="Очистить выбранные дисциплины"
              className="flex shrink-0 items-center gap-2 rounded-xl border border-[#2b4572] bg-[#0c1830]/70 px-3 py-2 text-sm font-medium text-[#a9b8d0] transition-colors hover:border-[#f0716a]/50 hover:bg-[#f0716a]/10 hover:text-[#ffc0b8]"
            >
              <X size={16} />
              <span className="hidden sm:inline">Очистить выбор</span>
            </motion.button>
          )}
        </div>

        <div className="relative mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-[#7f92b0]">
            В сравнении:
          </span>
          {selectedDisciplines.map((discipline, index) => (
            <motion.span
              key={discipline.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.25 }}
              title={discipline.name}
              className="max-w-full truncate rounded-full border border-[#2b4572] bg-[#0c1830]/70 px-3 py-1 text-xs text-[#c8d4e7] sm:max-w-64"
            >
              {discipline.name}
            </motion.span>
          ))}
          {hasHours && (
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#e2b54a]/25 bg-[#e2b54a]/10 px-3 py-1 text-xs font-medium text-[#f5dc9a]">
              <Clock size={13} />
              {totalHours} ч. по плану
            </span>
          )}
        </div>
      </header>

      <div className="space-y-6 p-4 sm:p-7">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {metrics.map((metric, index) => (
            <motion.article
              key={metric.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.05 + index * 0.06,
                duration: 0.35,
                ease: "easeOut",
              }}
              className="relative overflow-hidden rounded-2xl border border-[#1c2f50] bg-[#0f1d36] p-4 sm:p-5"
            >
              <div
                aria-hidden
                className="absolute -right-5 -top-8 h-24 w-24 rounded-full opacity-[0.08] blur-2xl"
                style={{ backgroundColor: metric.accent }}
              />
              <div className="relative flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#a9b8d0]">
                  {metric.label}
                </p>
                <metric.icon
                  size={18}
                  style={{ color: metric.accent }}
                  aria-hidden
                />
              </div>
              <motion.p
                key={metric.value}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="relative mt-3 text-3xl font-bold tracking-tight"
                style={{ color: metric.accent }}
              >
                {metric.value}
              </motion.p>
              <p className="relative mt-1 text-xs text-[#7f92b0]">
                {metric.note}
              </p>
            </motion.article>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.4, ease: "easeOut" }}
            className="relative z-0 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-5 sm:p-6 hover:z-50"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-[#eaf0fa]">
                  Профиль компетенций
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#7f92b0]">
                  Уникальные компетенции каждой дисциплины по типам
                </p>
              </div>
              <span className="rounded-lg border border-[#2b4572] bg-[#0c1830] p-2 text-[#a9b8d0]">
                <BarChart3 size={16} />
              </span>
            </div>

            {allSkills.length > 0 ? (
              <ResponsiveContainer width="100%" height={chartHeight}>
                <BarChart
                  data={competencyChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, bottom: 4, left: 4 }}
                >
                  <CartesianGrid
                    horizontal={false}
                    stroke="#1c2f50"
                    strokeDasharray="4 4"
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={AXIS_TICK_STYLE}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    width={104}
                    interval={0}
                    axisLine={false}
                    tickLine={false}
                    tick={AXIS_TICK_STYLE}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(43,69,114,.18)" }}
                    contentStyle={TOOLTIP_CONTENT_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                    wrapperStyle={TOOLTIP_WRAPPER_STYLE}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.name ?? _label
                    }
                    formatter={(value, name) => [value, name]}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{
                      color: "#a9b8d0",
                      fontSize: 12,
                      paddingTop: 12,
                    }}
                  />
                  {(["УК", "ПК", "ОПК"] as CompetencyType[]).map((type) => (
                    <Bar
                      key={type}
                      dataKey={type}
                      name={type}
                      stackId="competencies"
                      fill={COMPETENCY_COLORS[type]}
                      isAnimationActive
                      animationBegin={120}
                      animationDuration={850}
                      animationEasing="ease-out"
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState />
            )}
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.4, ease: "easeOut" }}
            className="relative z-0 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-5 sm:p-6 hover:z-50"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-[#eaf0fa]">
                  Уровни освоения
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#7f92b0]">
                  Распределение навыков по уровням для каждого курса
                </p>
              </div>
              <span className="rounded-lg border border-[#2b4572] bg-[#0c1830] p-2 text-[#a9b8d0]">
                <Target size={16} />
              </span>
            </div>

            {allSkills.length > 0 ? (
              <ResponsiveContainer width="100%" height={chartHeight}>
                <BarChart
                  data={levelChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, bottom: 4, left: 4 }}
                >
                  <CartesianGrid
                    horizontal={false}
                    stroke="#1c2f50"
                    strokeDasharray="4 4"
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={AXIS_TICK_STYLE}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    width={104}
                    interval={0}
                    axisLine={false}
                    tickLine={false}
                    tick={AXIS_TICK_STYLE}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(43,69,114,.18)" }}
                    contentStyle={TOOLTIP_CONTENT_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                    wrapperStyle={TOOLTIP_WRAPPER_STYLE}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.name ?? _label
                    }
                    formatter={(value, name) => [value, name]}
                  />
                  <Legend
                    iconType="circle"
                    formatter={(value) =>
                      LEVEL_LABELS[value as SkillLevel] ?? value
                    }
                    wrapperStyle={{
                      color: "#a9b8d0",
                      fontSize: 12,
                      paddingTop: 12,
                    }}
                  />
                  {(["знать", "уметь", "владеть"] as SkillLevel[]).map(
                    (level) => (
                      <Bar
                        key={level}
                        dataKey={level}
                        name={level}
                        stackId="levels"
                        fill={LEVEL_COLORS[level]}
                        isAnimationActive
                        animationBegin={180}
                        animationDuration={900}
                        animationEasing="ease-out"
                      />
                    ),
                  )}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState />
            )}
          </motion.section>
        </div>

        <div
          className={`grid gap-5 ${
            overlapData.length > 0 && sharedSkills.length > 0
              ? "xl:grid-cols-[1.35fr_1fr]"
              : ""
          }`}
        >
          {overlapData.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4, ease: "easeOut" }}
              className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-5 sm:p-6"
            >
              <div className="mb-5 flex items-start gap-3">
                <span className="rounded-xl border border-[#a78bfa]/30 bg-[#a78bfa]/10 p-2.5 text-[#a78bfa]">
                  <Network size={18} />
                </span>
                <div>
                  <h3 className="font-semibold text-[#eaf0fa]">
                    Пересечения дисциплин
                  </h3>
                  <p className="mt-1 text-xs text-[#7f92b0]">
                    Доля общих компетенций от объединённого набора пары
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {overlapData.map((pair, index) => (
                  <motion.div
                    key={`${pair.a}-${pair.b}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.34 + index * 0.045,
                      duration: 0.3,
                      ease: "easeOut",
                    }}
                    className="rounded-2xl border border-[#1c2f50] bg-[#0c1830]/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p
                          className="line-clamp-2 text-sm font-medium leading-relaxed text-[#eaf0fa]"
                          title={`${pair.aName} ↔ ${pair.bName}`}
                        >
                          {pair.aName}
                          <span className="mx-2 text-[#7f92b0]">↔</span>
                          {pair.bName}
                        </p>
                        <p className="mt-1.5 text-xs text-[#7f92b0]">
                          {pair.sharedCompetencies} общих из {pair.unionSize}{" "}
                          компетенций
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg border border-[#a78bfa]/25 bg-[#a78bfa]/10 px-2.5 py-1 text-sm font-bold text-[#c6b3ff]">
                        {pair.overlapPercent}%
                      </span>
                    </div>
                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-[#1c2f50]"
                      role="meter"
                      aria-label={`Пересечение компетенций: ${pair.aName} и ${pair.bName}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={pair.overlapPercent}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pair.overlapPercent}%` }}
                        transition={{
                          duration: 0.75,
                          delay: 0.35 + index * 0.05,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full bg-linear-to-r from-[#6a9bff] via-[#a78bfa] to-[#e2b54a]"
                      />
                    </div>
                    {pair.sharedTypes.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {pair.sharedTypes.map((type) => (
                          <span
                            key={type}
                            className="rounded-md border px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              borderColor: `${COMPETENCY_COLORS[type]}50`,
                              color: COMPETENCY_COLORS[type],
                              backgroundColor: `${COMPETENCY_COLORS[type]}12`,
                            }}
                          >
                            {type}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {sharedSkills.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36, duration: 0.4, ease: "easeOut" }}
              className="relative overflow-hidden rounded-3xl border border-[#1c2f50] bg-[linear-gradient(145deg,rgba(19,37,74,.75),rgba(12,24,48,.9))] p-5 sm:p-6"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#3cc4cf]/10 blur-[60px]"
              />
              <div className="relative">
                <div className="flex items-center gap-3">
                  <span className="rounded-xl border border-[#3cc4cf]/30 bg-[#3cc4cf]/10 p-2.5 text-[#3cc4cf]">
                    <Sparkles size={18} />
                  </span>
                  <div>
                    <h3 className="font-semibold text-[#eaf0fa]">
                      Общая основа
                    </h3>
                    <p className="mt-1 text-xs text-[#7f92b0]">
                      Компетенции, встречающиеся во всех выбранных дисциплинах
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-end gap-3">
                  <motion.span
                    key={sharedSkills.length}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="text-5xl font-bold tracking-tight text-[#3cc4cf]"
                  >
                    {sharedSkills.length}
                  </motion.span>
                  <span className="pb-1 text-sm text-[#a9b8d0]">
                    общих компетенций
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {sharedSkills.slice(0, 6).map((skill) => (
                    <span
                      key={skill.id}
                      title={skill.name}
                      className="max-w-full truncate rounded-xl border border-[#3cc4cf]/20 bg-[#3cc4cf]/[0.07] px-3 py-2 text-xs leading-relaxed text-[#b8e9e9]"
                    >
                      {skill.name}
                    </span>
                  ))}
                  {sharedSkills.length > 6 && (
                    <span className="rounded-xl border border-[#2b4572] bg-[#0c1830]/60 px-3 py-2 text-xs text-[#a9b8d0]">
                      +{sharedSkills.length - 6} ещё
                    </span>
                  )}
                </div>
              </div>
            </motion.section>
          )}
        </div>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.4, ease: "easeOut" }}
        >
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h3 className="font-semibold text-[#eaf0fa]">
                Вклад каждой дисциплины
              </h3>
              <p className="mt-1 text-xs text-[#7f92b0]">
                Отдельно показываем компетенции, которые есть только в одном
                курсе
              </p>
            </div>
            <span className="hidden items-center gap-1.5 text-xs text-[#7f92b0] sm:inline-flex">
              <ArrowUpRight size={14} />
              уникальный вклад
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {disciplineBreakdown.map((item, index) => {
              const accent =
                DISCIPLINE_ACCENTS[index % DISCIPLINE_ACCENTS.length];
              const uniqueShare = item.uniqueCompetencyCount
                ? Math.round(
                    (item.onlyHereCompetencyCount /
                      item.uniqueCompetencyCount) *
                      100,
                  )
                : 0;

              return (
                <motion.article
                  key={item.discipline.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.46 + index * 0.045,
                    duration: 0.32,
                    ease: "easeOut",
                  }}
                  className="rounded-2xl border border-[#1c2f50] bg-[#0f1d36] p-4 sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-xs font-bold"
                      style={{
                        borderColor: `${accent}55`,
                        color: accent,
                        backgroundColor: `${accent}12`,
                      }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h4
                        className="line-clamp-2 text-sm font-semibold leading-relaxed text-[#eaf0fa]"
                        title={item.discipline.name}
                      >
                        {item.discipline.name}
                      </h4>
                      <p className="mt-1 text-xs text-[#7f92b0]">
                        Семестр {item.discipline.semester}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#1c2f50] bg-[#0c1830]/70 p-3">
                      <p className="text-xl font-bold text-[#eaf0fa]">
                        {item.uniqueCompetencyCount}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7f92b0]">
                        компетенций
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#1c2f50] bg-[#0c1830]/70 p-3">
                      <p className="text-xl font-bold text-[#eaf0fa]">
                        {item.skillCount}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7f92b0]">
                        навыков
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#a9b8d0]">
                        Только в этой дисциплине
                      </span>
                      <span className="font-semibold" style={{ color: accent }}>
                        {item.onlyHereCompetencyCount}
                      </span>
                    </div>
                    <div
                      className="h-1.5 overflow-hidden rounded-full bg-[#1c2f50]"
                      role="meter"
                      aria-label={`Уникальные компетенции: ${item.discipline.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={uniqueShare}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${uniqueShare}%` }}
                        transition={{
                          duration: 0.7,
                          delay: 0.5 + index * 0.05,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4, ease: "easeOut" }}
          className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-3 sm:p-4"
        >
          <div className="mb-3 flex items-center gap-2 px-2 pt-1">
            <Target size={16} className="text-[#e2b54a]" />
            <p className="text-xs text-[#a9b8d0]">
              Нажмите на навык, чтобы перейти к нему на карте дисциплин.
            </p>
          </div>
          <SkillCloud
            skills={allSkills}
            onSkillClick={onSkillClick}
            className="justify-start"
            maxHeight="420px"
          />
        </motion.section>
      </div>
    </motion.div>
  );
};

function ChartEmptyState() {
  return (
    <div className="grid min-h-60 place-items-center rounded-2xl border border-dashed border-[#2b4572] bg-[#0c1830]/50 px-5 text-center">
      <p className="max-w-sm text-sm leading-relaxed text-[#7f92b0]">
        Для выбранных дисциплин пока нет данных по навыкам и компетенциям.
      </p>
    </div>
  );
}
