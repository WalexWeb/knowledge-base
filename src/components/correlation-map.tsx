"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  Filter,
  Network,
  Search,
  Target,
} from "lucide-react";
import {
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import type { TooltipProps } from "recharts";
import type { CompetencyType, Discipline, SkillLevel } from "../types";
import { competencyBaseId } from "../utils/comparison-stats";

interface CorrelationMapProps {
  disciplines: Discipline[];
  loading: boolean;
  error: string | null;
}

type CompetencyFilter = "all" | CompetencyType;
type SortBy = "shared" | "coverage" | "name";
type LevelDetails = Record<SkillLevel, string[]>;
type ScopeFilter = "all" | string;

interface CompetencySummary {
  id: string;
  type: CompetencyType;
  description: string;
  fallbackName: string;
  levels: LevelDetails;
}

interface SharedCompetency extends CompetencySummary {
  firstLevels: LevelDetails;
  secondLevels: LevelDetails;
}

interface RelatedDiscipline {
  id: string;
  displayName: string;
  focusDisplayName: string;
  sharedCompetencies: SharedCompetency[];
  typeCounts: Record<CompetencyType, number>;
  dominantType: CompetencyType;
  focusCoverage: number;
  peerCoverage: number;
  sharedCount: number;
}

const COMPETENCY_TYPES: CompetencyType[] = ["УК", "ПК", "ОПК"];
const SKILL_LEVELS: SkillLevel[] = ["знать", "уметь", "владеть"];

const TYPE_COLORS: Record<CompetencyType, string> = {
  УК: "#6a9bff",
  ПК: "#a78bfa",
  ОПК: "#3cc4cf",
};

const TYPE_LABELS: Record<CompetencyType, string> = {
  УК: "Универсальные",
  ПК: "Профессиональные",
  ОПК: "Общепрофессиональные",
};

function emptyLevelDetails(): LevelDetails {
  return { знать: [], уметь: [], владеть: [] };
}

function getDisciplineContext(discipline: Discipline) {
  return [discipline.directionName, discipline.specializationName]
    .filter(Boolean)
    .join(" · ");
}

function getDisciplineLabel(discipline: Discipline) {
  const context = getDisciplineContext(discipline);
  return [
    discipline.name,
    context || undefined,
    `семестр ${discipline.semester}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

function createCompetencyMap(discipline: Discipline) {
  const competencies = new Map<string, CompetencySummary>();

  for (const skill of discipline.skills) {
    const id = competencyBaseId(skill.id);
    let competency = competencies.get(id);
    if (!competency) {
      competency = {
        id,
        type: skill.type,
        description: skill.description?.trim() ?? "",
        fallbackName: skill.name,
        levels: emptyLevelDetails(),
      };
      competencies.set(id, competency);
    }

    if (!competency.description && skill.description?.trim()) {
      competency.description = skill.description.trim();
    }
    if (!competency.fallbackName && skill.name) {
      competency.fallbackName = skill.name;
    }
    if (!competency.levels[skill.level].includes(skill.name)) {
      competency.levels[skill.level].push(skill.name);
    }
  }

  return competencies;
}

function compareCompetencies(
  first: Map<string, CompetencySummary>,
  second: Map<string, CompetencySummary>,
  filter: CompetencyFilter,
): SharedCompetency[] {
  const shared: SharedCompetency[] = [];

  for (const [id, firstCompetency] of first) {
    const secondCompetency = second.get(id);
    if (!secondCompetency) continue;
    if (filter !== "all" && firstCompetency.type !== filter) continue;

    shared.push({
      ...firstCompetency,
      description:
        firstCompetency.description ||
        secondCompetency.description ||
        firstCompetency.fallbackName ||
        secondCompetency.fallbackName,
      firstLevels: firstCompetency.levels,
      secondLevels: secondCompetency.levels,
    });
  }

  return shared;
}

function countCompetencies(
  competencies: Map<string, CompetencySummary>,
  filter: CompetencyFilter,
) {
  if (filter === "all") return competencies.size;
  return [...competencies.values()].filter(
    (competency) => competency.type === filter,
  ).length;
}

function sharedCompetencyLabel(count: number) {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return "общих компетенций";
  }
  if (lastDigit === 1) return "общая компетенция";
  if (lastDigit >= 2 && lastDigit <= 4) return "общие компетенции";
  return "общих компетенций";
}

function isRelatedDiscipline(value: unknown): value is RelatedDiscipline {
  if (typeof value !== "object" || value === null) return false;

  return (
    "displayName" in value &&
    typeof value.displayName === "string" &&
    "focusDisplayName" in value &&
    typeof value.focusDisplayName === "string" &&
    "sharedCount" in value &&
    typeof value.sharedCount === "number" &&
    "focusCoverage" in value &&
    typeof value.focusCoverage === "number" &&
    "peerCoverage" in value &&
    typeof value.peerCoverage === "number" &&
    "typeCounts" in value
  );
}

function CorrelationTooltip({ active, payload }: TooltipProps<number, string>) {
  const data = payload?.[0]?.payload;
  if (!active || !isRelatedDiscipline(data)) return null;

  return (
    <div
      role="status"
      className="max-w-[min(360px,calc(100vw-32px))] space-y-3 rounded-xl border border-[#536783] bg-[#0c1830] p-4 text-white shadow-2xl"
    >
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-white/60">
          Выбранная дисциплина
        </p>
        <p className="mt-1 wrap-break-word text-xs font-medium leading-relaxed text-white">
          {data.focusDisplayName}
        </p>
      </div>

      <div className="border-t border-white/15 pt-3">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-white/60">
          Дисциплина в точке
        </p>
        <p className="mt-1 wrap-break-word text-sm font-semibold leading-relaxed text-white">
          {data.displayName}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-white/15 pt-3">
        <div>
          <p className="text-[10px] text-white/65">Общие компетенции</p>
          <p className="mt-0.5 text-sm font-bold text-white">
            {data.sharedCount} {sharedCompetencyLabel(data.sharedCount)}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-white/65">Доля совпадения</p>
          <p className="mt-0.5 text-sm font-bold text-white">
            {data.focusCoverage}% / {data.peerCoverage}%
          </p>
          <p className="text-[9px] leading-relaxed text-white/60">
            выбранная / дисциплина в точке
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 border-t border-white/15 pt-3">
        {COMPETENCY_TYPES.filter((type) => data.typeCounts[type] > 0).map(
          (type) => (
            <span
              key={type}
              className="inline-flex items-center gap-1.5 text-[10px] text-white"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: TYPE_COLORS[type] }}
              />
              {type}: {data.typeCounts[type]}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

function EvidenceColumn({
  disciplineName,
  levels,
}: {
  disciplineName: string;
  levels: LevelDetails;
}) {
  const populatedLevels = SKILL_LEVELS.filter(
    (level) => levels[level].length > 0,
  );

  return (
    <div className="min-w-0 rounded-xl border border-[#1c2f50] bg-[#0c1830]/70 p-3">
      <p className="mb-3 wrap-break-word text-xs font-semibold text-[#a9b8d0]">
        {disciplineName}
      </p>
      {populatedLevels.length > 0 ? (
        <div className="space-y-3">
          {populatedLevels.map((level) => (
            <div key={level}>
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#7f92b0]">
                {level}
              </span>
              <ul className="mt-1 space-y-1">
                {levels[level].map((description, index) => (
                  <li
                    key={`${level}-${index}`}
                    className="wrap-break-word text-xs leading-relaxed text-[#d3deee]"
                  >
                    {description}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#7f92b0]">Нет описания уровней</p>
      )}
    </div>
  );
}

export const CorrelationMap: React.FC<CorrelationMapProps> = ({
  disciplines,
  loading,
  error,
}) => {
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>("all");
  const [semesterFilter, setSemesterFilter] = useState<number | "all">("all");
  const [competencyFilter, setCompetencyFilter] =
    useState<CompetencyFilter>("all");
  const [minimumShared, setMinimumShared] = useState(1);
  const [sortBy, setSortBy] = useState<SortBy>("shared");
  const [focusId, setFocusId] = useState("");
  const [focusSearch, setFocusSearch] = useState("");
  const [detailsId, setDetailsId] = useState("");

  const competencyMaps = useMemo(
    () =>
      new Map(
        disciplines.map((discipline) => [
          discipline.id,
          createCompetencyMap(discipline),
        ]),
      ),
    [disciplines],
  );

  const scopeOptions = useMemo(
    () =>
      [...new Set(disciplines.map(getDisciplineContext).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b, "ru"),
      ),
    [disciplines],
  );

  const scopeDisciplines = useMemo(
    () =>
      disciplines.filter(
        (discipline) =>
          scopeFilter === "all" ||
          getDisciplineContext(discipline) === scopeFilter,
      ),
    [disciplines, scopeFilter],
  );

  const semesterOptions = useMemo(
    () =>
      [
        ...new Set(scopeDisciplines.map((discipline) => discipline.semester)),
      ].sort((a, b) => a - b),
    [scopeDisciplines],
  );

  const comparisonDisciplines = useMemo(
    () =>
      scopeDisciplines.filter(
        (discipline) =>
          semesterFilter === "all" || discipline.semester === semesterFilter,
      ),
    [scopeDisciplines, semesterFilter],
  );

  const rankedFocusOptions = useMemo(() => {
    const scored = comparisonDisciplines.map((discipline) => {
      const current = competencyMaps.get(discipline.id);
      if (!current) return { discipline, score: 0 };

      const score = comparisonDisciplines.reduce((total, other) => {
        if (other.id === discipline.id) return total;
        const otherCompetencies = competencyMaps.get(other.id);
        if (!otherCompetencies) return total;
        return (
          total +
          compareCompetencies(current, otherCompetencies, competencyFilter)
            .length
        );
      }, 0);
      return { discipline, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .map(({ discipline }) => discipline);
  }, [comparisonDisciplines, competencyFilter, competencyMaps]);

  const focusOptions = useMemo(() => {
    const query = focusSearch.trim().toLocaleLowerCase("ru-RU");
    if (!query) return rankedFocusOptions;
    return rankedFocusOptions.filter((discipline) =>
      getDisciplineLabel(discipline).toLocaleLowerCase("ru-RU").includes(query),
    );
  }, [focusSearch, rankedFocusOptions]);

  const focusDiscipline =
    focusOptions.find((discipline) => discipline.id === focusId) ??
    focusOptions[0] ??
    null;
  const focusCompetencies = focusDiscipline
    ? competencyMaps.get(focusDiscipline.id)
    : undefined;
  const focusCompetencyCount = focusCompetencies
    ? countCompetencies(focusCompetencies, competencyFilter)
    : 0;

  const relatedDisciplines = useMemo<RelatedDiscipline[]>(() => {
    if (!focusDiscipline || !focusCompetencies) return [];

    const related = comparisonDisciplines.flatMap((discipline) => {
      if (discipline.id === focusDiscipline.id) return [];
      const peerCompetencies = competencyMaps.get(discipline.id);
      if (!peerCompetencies) return [];

      const sharedCompetencies = compareCompetencies(
        focusCompetencies,
        peerCompetencies,
        competencyFilter,
      );
      if (sharedCompetencies.length < minimumShared) return [];

      const typeCounts: Record<CompetencyType, number> = {
        УК: 0,
        ПК: 0,
        ОПК: 0,
      };
      sharedCompetencies.forEach((competency) => {
        typeCounts[competency.type]++;
      });

      const dominantType = COMPETENCY_TYPES.reduce((dominant, type) =>
        typeCounts[type] > typeCounts[dominant] ? type : dominant,
      );
      const peerCompetencyCount = countCompetencies(
        peerCompetencies,
        competencyFilter,
      );
      const sharedCount = sharedCompetencies.length;
      return [
        {
          id: discipline.id,
          displayName: getDisciplineLabel(discipline),
          focusDisplayName: getDisciplineLabel(focusDiscipline),
          sharedCompetencies,
          typeCounts,
          dominantType,
          focusCoverage: focusCompetencyCount
            ? Math.round((sharedCount / focusCompetencyCount) * 100)
            : 0,
          peerCoverage: peerCompetencyCount
            ? Math.round((sharedCount / peerCompetencyCount) * 100)
            : 0,
          sharedCount,
        },
      ];
    });

    return related.sort((first, second) => {
      if (sortBy === "name") {
        return first.displayName.localeCompare(second.displayName, "ru");
      }
      if (sortBy === "coverage") {
        return (
          second.focusCoverage +
          second.peerCoverage -
          first.focusCoverage -
          first.peerCoverage
        );
      }
      return second.sharedCount - first.sharedCount;
    });
  }, [
    competencyFilter,
    competencyMaps,
    comparisonDisciplines,
    focusCompetencies,
    focusCompetencyCount,
    focusDiscipline,
    minimumShared,
    sortBy,
  ]);

  const connectedCompetencyCount = useMemo(
    () =>
      new Set(
        relatedDisciplines.flatMap((related) =>
          related.sharedCompetencies.map((competency) => competency.id),
        ),
      ).size,
    [relatedDisciplines],
  );

  const selectedDetails = relatedDisciplines.find(
    (related) => related.id === detailsId,
  );

  const stats = [
    {
      label: "Дисциплин в области",
      value: loading || error ? "—" : comparisonDisciplines.length,
      icon: BookOpen,
      color: "#6a9bff",
    },
    {
      label: "Пересекаются с выбранной",
      value: loading || error ? "—" : relatedDisciplines.length,
      icon: Network,
      color: "#3cc4cf",
    },
    {
      label: "Общих компетенций",
      value: loading || error ? "—" : connectedCompetencyCount,
      icon: Target,
      color: "#e2b54a",
    },
  ];

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-4 sm:p-5">
        <div className="mb-4 flex items-start gap-3">
          <span className="rounded-xl border border-[#e2b54a]/30 bg-[#e2b54a]/10 p-2 text-[#e2b54a]">
            <Filter size={17} />
          </span>
          <div>
            <h2 className="font-semibold text-[#eaf0fa]">Область анализа</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#7f92b0]">
              Выберите программу и дисциплину — диаграмма покажет, где
              пересекаются компетенции.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#a9b8d0]">
              Направление и специализация
            </span>
            <select
              value={scopeFilter}
              onChange={(event) => {
                setScopeFilter(event.target.value);
                setSemesterFilter("all");
                setFocusId("");
                setDetailsId("");
              }}
              className="w-full rounded-xl border border-[#1c2f50] bg-[#0c1830] px-3 py-2.5 text-sm text-[#eaf0fa] focus:border-[#e2b54a]/60 focus:outline-none focus:ring-2 focus:ring-[#e2b54a]/20"
            >
              <option value="all">Все программы</option>
              {scopeOptions.map((scope) => (
                <option key={scope} value={scope}>
                  {scope}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#a9b8d0]">
              Семестр
            </span>
            <select
              value={semesterFilter}
              onChange={(event) => {
                setSemesterFilter(
                  event.target.value === "all"
                    ? "all"
                    : Number(event.target.value),
                );
                setFocusId("");
                setDetailsId("");
              }}
              className="w-full rounded-xl border border-[#1c2f50] bg-[#0c1830] px-3 py-2.5 text-sm text-[#eaf0fa] focus:border-[#e2b54a]/60 focus:outline-none focus:ring-2 focus:ring-[#e2b54a]/20"
            >
              <option value="all">Все семестры</option>
              {semesterOptions.map((semester) => (
                <option key={semester} value={semester}>
                  Семестр {semester}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#a9b8d0]">
              Найти дисциплину
            </span>
            <span className="relative block">
              <Search
                size={16}
                aria-hidden
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7f92b0]"
              />
              <input
                type="search"
                value={focusSearch}
                onChange={(event) => {
                  setFocusSearch(event.target.value);
                  setFocusId("");
                  setDetailsId("");
                }}
                placeholder="По названию или программе"
                className="w-full rounded-xl border border-[#1c2f50] bg-[#0c1830] py-2.5 pl-9 pr-3 text-sm text-[#eaf0fa] placeholder:text-[#7f92b0] focus:border-[#e2b54a]/60 focus:outline-none focus:ring-2 focus:ring-[#e2b54a]/20"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#a9b8d0]">
              Дисциплина для анализа
            </span>
            <select
              value={focusDiscipline?.id ?? ""}
              onChange={(event) => {
                setFocusId(event.target.value);
                setDetailsId("");
              }}
              disabled={focusOptions.length === 0}
              className="w-full rounded-xl border border-[#1c2f50] bg-[#0c1830] px-3 py-2.5 text-sm text-[#eaf0fa] focus:border-[#e2b54a]/60 focus:outline-none focus:ring-2 focus:ring-[#e2b54a]/20 disabled:opacity-50"
            >
              {focusOptions.length === 0 ? (
                <option value="">Нет подходящих дисциплин</option>
              ) : (
                focusOptions.map((discipline) => (
                  <option key={discipline.id} value={discipline.id}>
                    {getDisciplineLabel(discipline)}
                  </option>
                ))
              )}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-[#1c2f50] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-[#7f92b0]">
              Тип общих компетенций:
            </span>
            {(["all", ...COMPETENCY_TYPES] as CompetencyFilter[]).map(
              (type) => {
                const active = competencyFilter === type;
                const label = type === "all" ? "Все" : type;
                const color = type === "all" ? "#e2b54a" : TYPE_COLORS[type];
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCompetencyFilter(type);
                      setFocusId("");
                      setDetailsId("");
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "text-[#f5dc9a]"
                        : "border-[#1c2f50] text-[#7f92b0] hover:border-[#2b4572] hover:text-[#eaf0fa]"
                    }`}
                    style={
                      active
                        ? {
                            borderColor: `${color}80`,
                            backgroundColor: `${color}20`,
                            color,
                          }
                        : undefined
                    }
                  >
                    {label}
                  </button>
                );
              },
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[#a9b8d0]">
              Минимум общих:
              <select
                value={minimumShared}
                onChange={(event) => {
                  setMinimumShared(Number(event.target.value));
                  setDetailsId("");
                }}
                className="rounded-lg border border-[#1c2f50] bg-[#0c1830] px-2.5 py-1.5 text-xs text-[#eaf0fa] focus:border-[#e2b54a]/60 focus:outline-none"
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={5}>5</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs text-[#a9b8d0]">
              Порядок:
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortBy)}
                className="rounded-lg border border-[#1c2f50] bg-[#0c1830] px-2.5 py-1.5 text-xs text-[#eaf0fa] focus:border-[#e2b54a]/60 focus:outline-none"
              >
                <option value="shared">По числу совпадений</option>
                <option value="coverage">По доле совпадения</option>
                <option value="name">По названию</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#f0716a]/40 bg-[#f0716a]/8 p-5 text-sm text-[#ffc0b8]"
        >
          Не удалось загрузить дисциплины для анализа: {error}
        </div>
      ) : loading ? (
        <div
          role="status"
          className="rounded-2xl border border-[#1c2f50] bg-[#0c1830]/60 p-5 text-sm text-[#a9b8d0]"
        >
          Загружаем дисциплины и компетенции...
        </div>
      ) : focusDiscipline ? (
        <>
          <section className="rounded-2xl border border-[#1c2f50] bg-[#0f1d36] px-4 py-3 sm:px-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`flex items-center gap-3 ${
                    index > 0
                      ? "border-t border-[#1c2f50] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0"
                      : ""
                  }`}
                >
                  <stat.icon
                    size={17}
                    style={{ color: stat.color }}
                    aria-hidden
                  />
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-[#7f92b0]">
                      {stat.label}
                    </p>
                    <p
                      className="text-lg font-bold leading-tight"
                      style={{ color: stat.color }}
                    >
                      {stat.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,.85fr)]">
            <section className="min-w-0 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-[#eaf0fa]">
                    Профиль пересечений
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#a9b8d0]">
                    Каждая точка — отдельная дисциплина. Наведите на неё, чтобы
                    увидеть обе дисциплины и детали совпадения.
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                  {COMPETENCY_TYPES.map((type) => (
                    <span
                      key={type}
                      className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#a9b8d0]"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: TYPE_COLORS[type] }}
                      />
                      {type} · {TYPE_LABELS[type]}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-3 grid gap-2 rounded-2xl border border-[#1c2f50] bg-[#0c1830]/65 p-3 text-xs leading-relaxed text-[#dce6f4] sm:grid-cols-2">
                <p>
                  <span className="font-semibold text-white">Ось X:</span> какая
                  доля компетенций выбранной дисциплины есть у точки.
                </p>
                <p>
                  <span className="font-semibold text-white">Ось Y:</span> какая
                  доля компетенций дисциплины-точки есть у выбранной.
                </p>
                <p>
                  <span className="font-semibold text-white">Размер:</span>{" "}
                  количество общих компетенций.
                </p>
                <p>
                  <span className="font-semibold text-white">Цвет:</span>{" "}
                  преобладающий тип общих компетенций; цифры по типам видны при
                  наведении.
                </p>
              </div>

              {relatedDisciplines.length > 0 ? (
                <ResponsiveContainer width="100%" height={390}>
                  <ScatterChart
                    margin={{ top: 16, right: 20, bottom: 20, left: 12 }}
                  >
                    <CartesianGrid
                      stroke="#1c2f50"
                      strokeDasharray="4 4"
                      vertical
                    />
                    <XAxis
                      type="number"
                      dataKey="focusCoverage"
                      name="Покрытие выбранного курса"
                      unit="%"
                      domain={[0, 100]}
                      tick={{ fill: "#7f92b0", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "#2b4572" }}
                      label={{
                        value: "Доля выбранной дисциплины",
                        position: "insideBottom",
                        offset: -10,
                        fill: "#a9b8d0",
                        fontSize: 11,
                      }}
                    />
                    <YAxis
                      type="number"
                      dataKey="peerCoverage"
                      name="Покрытие другой дисциплины"
                      unit="%"
                      domain={[0, 100]}
                      width={44}
                      tick={{ fill: "#7f92b0", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "#2b4572" }}
                    />
                    <ZAxis
                      type="number"
                      dataKey="sharedCount"
                      range={[90, 560]}
                      name="Общие компетенции"
                    />
                    <Tooltip<number, string>
                      cursor={{ stroke: "#e2b54a", strokeDasharray: "4 4" }}
                      content={(props) => <CorrelationTooltip {...props} />}
                    />
                    <Scatter
                      name="Дисциплины"
                      data={relatedDisciplines}
                      isAnimationActive={false}
                    >
                      {relatedDisciplines.map((related) => (
                        <Cell
                          key={related.id}
                          fill={TYPE_COLORS[related.dominantType]}
                          fillOpacity={0.78}
                          stroke="#0c1830"
                          strokeWidth={1.5}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <div className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-[#2b4572] bg-[#0c1830]/50 px-5 text-center">
                  <div>
                    <Network
                      size={28}
                      className="mx-auto mb-3 text-[#7f92b0]"
                    />
                    <p className="font-medium text-[#eaf0fa]">
                      Пересечений не найдено
                    </p>
                    <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#7f92b0]">
                      Измените программу, семестр, тип компетенций или
                      минимальное число совпадений.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-2 flex flex-wrap justify-between gap-2 text-[10px] text-[#7f92b0]">
                <span>Ниже — небольшая доля общих компетенций</span>
                <span>Выше — значительная часть курса повторяется</span>
              </div>
            </section>

            <aside className="min-w-0 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="rounded-xl border border-[#3cc4cf]/30 bg-[#3cc4cf]/10 p-2 text-[#3cc4cf]">
                  <BarChart3 size={17} />
                </span>
                <div>
                  <h2 className="font-semibold text-[#eaf0fa]">
                    Разобрать пересечение
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#7f92b0]">
                    Выберите точный курс, чтобы сравнить формулировки и уровни
                    освоения.
                  </p>
                </div>
              </div>

              {relatedDisciplines.length > 0 ? (
                <>
                  <label className="mt-4 block">
                    <span className="mb-1.5 block text-xs font-medium text-[#a9b8d0]">
                      Связанная дисциплина
                    </span>
                    <select
                      value={selectedDetails?.id ?? ""}
                      onChange={(event) => setDetailsId(event.target.value)}
                      className="w-full rounded-xl border border-[#1c2f50] bg-[#0c1830] px-3 py-2.5 text-xs leading-relaxed text-[#eaf0fa] focus:border-[#e2b54a]/60 focus:outline-none focus:ring-2 focus:ring-[#e2b54a]/20"
                    >
                      <option value="">Выберите дисциплину</option>
                      {relatedDisciplines.map((related) => (
                        <option key={related.id} value={related.id}>
                          {related.displayName} · {related.sharedCount}{" "}
                          {sharedCompetencyLabel(related.sharedCount)}
                        </option>
                      ))}
                    </select>
                  </label>

                  {selectedDetails ? (
                    <div className="mt-4">
                      <div className="mb-3 rounded-xl border border-[#1c2f50] bg-[#0c1830]/60 p-3">
                        <p
                          className="wrap-break-word text-sm font-semibold leading-relaxed text-[#eaf0fa]"
                          title={selectedDetails.displayName}
                        >
                          {selectedDetails.displayName}
                        </p>
                        <div className="mt-3 space-y-2">
                          <CoverageBar
                            label="От выбранной дисциплины"
                            value={selectedDetails.focusCoverage}
                            color="#6a9bff"
                          />
                          <CoverageBar
                            label="От связанной дисциплины"
                            value={selectedDetails.peerCoverage}
                            color="#3cc4cf"
                          />
                        </div>
                      </div>

                      <div className="max-h-[48vh] space-y-2 overflow-y-auto pr-1">
                        {selectedDetails.sharedCompetencies.map(
                          (competency) => (
                            <details
                              key={competency.id}
                              className="group rounded-xl border border-[#1c2f50] bg-[#0c1830]/50"
                            >
                              <summary className="flex cursor-pointer list-none items-start gap-2 p-3 [&::-webkit-details-marker]:hidden">
                                <span
                                  className="mt-0.5 shrink-0 rounded-md border px-1.5 py-0.5 text-[9px] font-bold"
                                  style={{
                                    borderColor: `${TYPE_COLORS[competency.type]}55`,
                                    color: TYPE_COLORS[competency.type],
                                    backgroundColor: `${TYPE_COLORS[competency.type]}16`,
                                  }}
                                >
                                  {competency.type}
                                </span>
                                <span className="min-w-0 flex-1 wrap-break-word text-xs leading-relaxed text-[#eaf0fa]">
                                  {competency.description}
                                </span>
                                <ChevronDown
                                  size={14}
                                  className="mt-0.5 shrink-0 text-[#7f92b0] transition-transform group-open:rotate-180"
                                />
                              </summary>
                              <div className="space-y-2 border-t border-[#1c2f50] p-2">
                                <EvidenceColumn
                                  disciplineName={getDisciplineLabel(
                                    focusDiscipline,
                                  )}
                                  levels={competency.firstLevels}
                                />
                                <EvidenceColumn
                                  disciplineName={selectedDetails.displayName}
                                  levels={competency.secondLevels}
                                />
                              </div>
                            </details>
                          ),
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-[#2b4572] bg-[#0c1830]/50 p-4 text-xs leading-relaxed text-[#7f92b0]">
                      Выберите дисциплину из списка. Общие компетенции будут
                      сгруппированы по типу; формулировки уровней открываются
                      отдельно.
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-[#2b4572] bg-[#0c1830]/50 p-4 text-xs leading-relaxed text-[#7f92b0]">
                  После изменения фильтров здесь появится подробный разбор
                  пересечений.
                </div>
              )}
            </aside>
          </div>
        </>
      ) : !loading && !error ? (
        <div className="rounded-2xl border border-dashed border-[#2b4572] bg-[#0c1830]/50 px-5 py-10 text-center">
          <p className="font-medium text-[#eaf0fa]">
            Не найдено дисциплин для выбранных фильтров
          </p>
          <p className="mt-1 text-sm text-[#7f92b0]">
            Измените поиск, семестр или направление подготовки.
          </p>
        </div>
      ) : null}
    </div>
  );
};

function CoverageBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-[10px]">
        <span className="text-[#7f92b0]">{label}</span>
        <span className="font-semibold" style={{ color }}>
          {value}%
        </span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-[#1c2f50]"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
