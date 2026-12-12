"use client";

import { Handle, Position } from "@xyflow/react";
import { GraduationCap } from "lucide-react";

export default function SpecializationNode({ data }: any) {
  return (
    <>
      <div className="rounded-3xl border border-[#e2b54a]/50 bg-[linear-gradient(160deg,#13254a,#0c1830)] px-10 py-6 shadow-xl">
        <div className="flex items-center gap-4">
          <GraduationCap size={32} className="text-[#e2b54a]" />
          <div className="text-2xl font-bold text-[#eaf0fa]">{data.label}</div>
        </div>
      </div>
      <Handle type="source" position={Position.Right} />
    </>
  );
}
