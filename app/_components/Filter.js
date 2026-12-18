"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const filters = [
  { value: "all", label: "Toutes" },
  { value: "small", label: "2—3 pers." },
  { value: "medium", label: "4—7 pers." },
  { value: "large", label: "8—12 pers." },
];

function Filter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const activeFilter = searchParams.get("capacity") ?? "all";

  function handleFilter(filter) {
    const params = new URLSearchParams(searchParams);
    params.set("capacity", filter);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-primary-950/60 p-1.5">
      {filters.map((filter) => {
        const isActive = filter.value === activeFilter;

        return (
          <button
            key={filter.value}
            type="button"
            onClick={() => handleFilter(filter.value)}
            className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-all ${
              isActive
                ? "bg-accent-500 text-primary-950 shadow-md"
                : "text-primary-300 hover:bg-white/5 hover:text-accent-200"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

export default Filter;
