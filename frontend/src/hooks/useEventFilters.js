import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

const DEFAULTS = {
  search: "",
  category: [], // array (ek se zyada select ho sakti hain)
  city: [],
  dateFrom: "",
  dateTo: "",
  minPrice: "",
  maxPrice: "",
  sort: "popular",
  page: 1,
};

export default function useEventFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL ko filters object mein badalta hai
  const filters = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      category: searchParams.get("category")?.split(",").filter(Boolean) || [],
      city: searchParams.get("city")?.split(",").filter(Boolean) || [],
      dateFrom: searchParams.get("dateFrom") || "",
      dateTo: searchParams.get("dateTo") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      sort: searchParams.get("sort") || DEFAULTS.sort,
      page: Math.max(parseInt(searchParams.get("page"), 10) || 1, 1),
    }),
    [searchParams]
  );

  // Filters ko wapas URL mein likhta hai (default values URL mein nahi likhta)
  const write = useCallback(
    (next) => {
      const params = new URLSearchParams();
      Object.entries(next).forEach(([key, value]) => {
        const isEmpty = Array.isArray(value) ? value.length === 0 : value === "" || value == null;
        if (isEmpty || value === DEFAULTS[key]) return;
        params.set(key, Array.isArray(value) ? value.join(",") : String(value));
      });
      setSearchParams(params);
    },
    [setSearchParams]
  );

  // Filter badle to page 1 par wapas (warna khali page aa sakta hai)
  const setFilter = useCallback(
    (changes) => write({ ...filters, ...changes, page: changes.page ?? 1 }),
    [filters, write]
  );

  const setPage = useCallback((page) => write({ ...filters, page }), [filters, write]);

  const clearFilters = useCallback(
    () => write({ ...DEFAULTS, sort: filters.sort }),
    [filters.sort, write]
  );

  // Kitne filters lage hain (badge ke liye). Sort aur page ginti mein nahi.
  const activeCount =
    (filters.search ? 1 : 0) +
    filters.category.length +
    filters.city.length +
    (filters.dateFrom || filters.dateTo ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0);

  // API ke liye params
  const apiParams = useMemo(
    () => ({
      search: filters.search,
      category: filters.category.join(","),
      city: filters.city.join(","),
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      sort: filters.sort,
      page: filters.page,
      limit: 9,
    }),
    [filters]
  );

  return { filters, apiParams, setFilter, setPage, clearFilters, activeCount };
}