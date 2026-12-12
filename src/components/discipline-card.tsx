"use client";

import { motion } from "framer-motion";
import { BookOpen, Check, Plus } from "lucide-react";
import { Discipline } from "../types";

interface DisciplineCardProps {
  discipline: Discipline;
  isSelected: boolean;
  onSelect: (id: string, isMultiple: boolean) => void;
}

export const DisciplineCard: React.FC<DisciplineCardProps> = ({
  discipline,
  isSelected,
  onSelect,
}) => {
  const handleClick = () => {
    onSelect(discipline.id, true);
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      onClick={handleClick}
      className={`
        group relative cursor-pointer rounded-2xl p-5 backdrop-blur-sm transition-all duration-200 text-[#eaf0fa]
        ${
          isSelected
            ? "bg-[#13254a] border-2 border-[#e2b54a] shadow-lg shadow-[#e2b54a]/10"
            : "bg-[#0f1d36] border border-[#2b4572] hover:border-[#e2b54a]/60 hover:shadow-xl"
        }
      `}
    >
      <h3 className="font-bold text-lg text-[#eaf0fa] mb-2 line-clamp-2">
        {discipline.name}
      </h3>

      {discipline.description && (
        <p className="text-sm text-[#a9b8d0] mb-4 line-clamp-2">
          {discipline.description}
        </p>
      )}

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-1 text-xs text-[#7f92b0]">
          <BookOpen size={14} />
          <span>{discipline.skills.length} навыков</span>
        </div>
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className={`
            w-8 h-8 rounded-full flex items-center justify-center transition-all
            ${
              isSelected
                ? "bg-[#e2b54a] text-[#1a1406] shadow-md"
                : "bg-[#13254a] border border-[#2b4572] text-[#e2b54a] group-hover:border-[#e2b54a]"
            }
          `}
        >
          {isSelected ? <Check size={18} /> : <Plus size={18} />}
        </motion.div>
      </div>
    </motion.div>
  );
};
