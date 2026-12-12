"use client";

import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Layers } from "lucide-react";
import {
  CATEGORY_META,
  type CurriculumCategory,
} from "@/src/data/curriculum-chain";

const CATEGORY_ICON: Record<
  CurriculumCategory,
  { from: string; to: string; icon: string }
> = {
  K1: {
    from: "border border-[#6a9bff]/40 bg-[#6a9bff]/15",
    to: "text-[#6a9bff]",
    icon: "border-[#6a9bff]/40",
  },
  K2: {
    from: "border border-[#a78bfa]/40 bg-[#a78bfa]/15",
    to: "text-[#a78bfa]",
    icon: "border-[#a78bfa]/40",
  },
  K3: {
    from: "border border-[#3cc4cf]/40 bg-[#3cc4cf]/15",
    to: "text-[#3cc4cf]",
    icon: "border-[#3cc4cf]/40",
  },
  K4: {
    from: "border border-[#e2b54a]/40 bg-[#e2b54a]/15",
    to: "text-[#e2b54a]",
    icon: "border-[#e2b54a]/40",
  },
};

export default memo(function CurriculumCategoryNode({
  data,
}: {
  data: { category: CurriculumCategory };
}) {
  const meta = CATEGORY_META[data.category];
  const style = CATEGORY_ICON[data.category];

  return (
    <>
      <Handle type="target" position={Position.Left} id="left" />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Bottom} id="bottom" />

      <div
        className={`rounded-3xl border bg-[#0f1d36] px-10 py-5 shadow-lg ${style.icon}`}
      >
        <div className="flex items-center gap-4">
          <div className={`rounded-xl p-3 ${style.from}`}>
            <Layers size={24} className={style.to} />
          </div>
          <div>
            <div className={`text-sm font-bold uppercase tracking-wider ${style.to}`}>
              {meta.label}
            </div>
          </div>
        </div>
      </div>
    </>
  );
});
