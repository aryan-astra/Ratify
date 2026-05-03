'use client';

import { useState, useRef, useEffect } from 'react';
import { ArrowUpDown, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export interface FilterOption {
  label: string;
  value: string;
  type: 'sort' | 'filter';
  category?: string; // Category for grouping (e.g., 'Risk', 'Status', 'Manager Action', 'Manager')
  color?: string; // For risk badges
}

interface FilterDropdownProps {
  options: FilterOption[];
  onSelect: (option: FilterOption) => void;
  activeFilters?: string[];
  showColoredBadges?: boolean;
  label?: string; // Optional label for standalone button
}

export function FilterDropdown({ options, onSelect, activeFilters = [], showColoredBadges = false, label }: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const sortOptions = options.filter(opt => opt.type === 'sort');
  const filterOptions = options.filter(opt => opt.type === 'filter');
  
  // Group filter options by category
  const groupedFilters: Record<string, FilterOption[]> = {};
  filterOptions.forEach(opt => {
    const category = opt.category || 'Other';
    if (!groupedFilters[category]) {
      groupedFilters[category] = [];
    }
    groupedFilters[category].push(opt);
  });

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {label ? (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-2 px-4 py-2 border-2 border-black rounded-md hover:bg-neutral-100 hover:scale-105 active:scale-95 transition-all duration-200 text-sm font-medium"
          aria-label={label}
        >
          <ArrowUpDown className="w-4 h-4" />
          {label}
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="ml-2 inline-flex items-center justify-center w-6 h-6 rounded hover:bg-neutral-100 active:scale-90 transition-all duration-200"
          aria-label="Filter options"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>
      )}

      {isOpen && (
        <>
          {/* Backdrop for mobile */}
          <div className="fixed inset-0 bg-black/20 z-40 md:hidden" onClick={() => setIsOpen(false)} />
          
          <div className="absolute right-0 mt-2 min-w-[500px] bg-white border-2 border-black rounded-lg shadow-lg z-[60] max-h-[500px] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Sort Options */}
            {sortOptions.length > 0 && (
              <div className="p-3 border-b-2 border-neutral-200">
                <div className="px-2 py-1 mb-1 text-xs font-bold text-neutral-600 uppercase tracking-wide">
                  Sort By
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {sortOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        onSelect(option);
                        setIsOpen(false);
                      }}
                      className="text-left px-3 py-2 text-sm border-2 border-neutral-300 hover:border-black hover:bg-neutral-50 active:bg-neutral-100 rounded-md transition-all duration-150 whitespace-nowrap"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Filter Options - Grouped by Category */}
            {filterOptions.length > 0 && (
              <div className="p-3">
                <div className="px-2 py-1 mb-2 text-xs font-bold text-neutral-600 uppercase tracking-wide">
                  Filter By
                </div>
                
                {Object.entries(groupedFilters).map(([category, opts], idx) => (
                  <div key={category} className={idx > 0 ? 'mt-3' : ''}>
                    <div className="px-2 py-1 mb-1.5 text-[10px] font-semibold text-neutral-500 uppercase tracking-wider">
                      {category}
                    </div>
                    <div className={`grid gap-1.5 ${
                      category === 'Manager' ? 'grid-cols-3' : 'grid-cols-4'
                    }`}>
                      {opts.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            onSelect(option);
                          }}
                          className={`text-left px-2 py-1.5 text-xs border-2 rounded-md transition-all duration-150 flex items-center justify-between gap-1 ${
                            activeFilters.includes(option.value)
                              ? 'border-black bg-neutral-100 font-semibold shadow-sm'
                              : 'border-neutral-300 hover:border-neutral-400 hover:bg-neutral-50'
                          }`}
                        >
                          {showColoredBadges && option.color ? (
                            <Badge className={`${option.color} text-[10px] px-1.5 py-0.5 whitespace-nowrap`}>
                              {option.label}
                            </Badge>
                          ) : (
                            <span className="whitespace-nowrap overflow-hidden text-ellipsis" title={option.label}>
                              {option.label.replace('Manager: ', '')}
                            </span>
                          )}
                          {activeFilters.includes(option.value) && (
                            <Check className="w-3 h-3 flex-shrink-0 animate-in zoom-in duration-200" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
