"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { GraduationCap, Calendar, Code, Database, Cpu, Globe, Zap } from "lucide-react";
import {
  CATEGORY_META,
  type CurriculumSubject,
} from "@/src/data/curriculum-chain";

const CATEGORY_ACCENT: Record<
  CurriculumSubject["category"],
  { card: string; icon: string; text: string; iconComponent: any }
> = {
  K1: {
    card: "hover:border-[#6a9bff]",
    icon: "border border-[#6a9bff]/40 bg-[#6a9bff]/15",
    text: "text-[#6a9bff]",
    iconComponent: GraduationCap,
  },
  K2: {
    card: "hover:border-[#a78bfa]",
    icon: "border border-[#a78bfa]/40 bg-[#a78bfa]/15",
    text: "text-[#a78bfa]",
    iconComponent: Code,
  },
  K3: {
    card: "hover:border-[#3cc4cf]",
    icon: "border border-[#3cc4cf]/40 bg-[#3cc4cf]/15",
    text: "text-[#3cc4cf]",
    iconComponent: Database,
  },
  K4: {
    card: "hover:border-[#e2b54a]",
    icon: "border border-[#e2b54a]/40 bg-[#e2b54a]/15",
    text: "text-[#e2b54a]",
    iconComponent: Cpu,
  },
};

export default memo(function CurriculumSubjectNode({
  data,
}: {
  data: CurriculumSubject;
}) {
  const accent = CATEGORY_ACCENT[data.category];
  const IconComponent = accent.iconComponent;

  return (
    <>
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="target" position={Position.Left} id="left" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <Handle type="source" position={Position.Right} id="right" />

      <div
        className={`w-100 rounded-3xl border border-[#1c2f50] bg-[#0f1d36] p-8 shadow-2xl transition-all duration-300 hover:-translate-y-1 ${accent.card}`}
      >
        <div className="flex items-start gap-5">
          <div
            className={`shrink-0 rounded-2xl p-4 ${accent.icon}`}
          >
            <IconComponent size={40} className={accent.text} />
          </div>
          <div className="flex-1 min-w-0">
            <div
              className={`text-sm font-bold uppercase tracking-wider mb-3 ${accent.text}`}
            >
              {CATEGORY_META[data.category].label}
            </div>
            <div className="wrap-break-word text-2xl font-bold leading-tight text-[#eaf0fa]">
              {data.name}
            </div>
            <div className="mt-4 flex items-center gap-3 text-base font-semibold text-[#7f92b0]">
              <Calendar size={18} />
              {data.semester} семестр
            </div>
          </div>
        </div>
      </div>
    </>
  );
});
