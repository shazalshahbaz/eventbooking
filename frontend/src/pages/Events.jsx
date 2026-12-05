import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EventCard from "../components/events/EventCard.jsx";
import EventCardSkeleton from "../components/events/EventCardSkeleton.jsx";
import FilterPanel from "../components/events/FilterPanel.jsx";
import FilterDrawer from "../components/events/FilterDrawer.jsx";
import SortSelect from "../components/events/SortSelect.jsx";
import ActiveFilters from "../components/events/ActiveFilters.jsx";
import useEventFilters from "../hooks/useEventFilters.js";
import useEvents from "../hooks/useEvents.js";
import useFilterOptions from "../hooks/useFilterOptions.js";
import useDebounce from "../hooks/useDebounce.js";

export default function Events() {
  const { filters, apiParams, setFilter, setPage, clearFilters, activeCount } = useEventFilters();
  const { events, pagination, loading, error, refetch } = useEvents(apiParams);
  const { options, loading: optionsLoading } = useFilterOptions();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Search box: user likhta hai, 400ms ruk kar URL mein jata hai
  const [query, setQuery] = useState(filters.search);
  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (debouncedQuery.trim() !== filters.search) setFilter({ search: debouncedQuery.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  // URL se search badle (chip hatane ya Clear all par) to box bhi badle
  useEffect(() => {
    setQuery(filters.search);
  }, [filters.search]);

  // Page badle to upar scroll
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [filters.page]);

  const panel = (
    <FilterPanel
      filters={filters}
      setFilter={setFilter}
      clearFilters={clearFilters}
      activeCount={activeCount}
      options={options}
      optionsLoading={optionsLoading}
    />
  );

  const from = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const to = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <>
      <section className="bg-gradient-to-br from-navy-950 via-navy-900 to-[#2a1466] py-12 text-white">
        <Container>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">All events</h1>
          <p className="mt-2 text-slate-300">Search, filter and find the perfect event for you.</p>
        </Container>
      </section>

      <Container className="py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <label className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 dark:border-white/10 dark:bg-navy-900">
            <Search size={18} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />
            <span className="sr-only">Search events by title</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events by title..."
              className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-white"
            />
          </label>

          <div className="flex gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 dark:border-white/10 dark:bg-navy-900 dark:text-slate-200 lg:hidden"
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-xs text-white">
                  {activeCount}
                </span>
              )}
            </button>
            <SortSelect value={filters.sort} onChange={(sort) => setFilter({ sort })} />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900/60">
              {panel}
            </div>
          </aside>

          <div>
            <ActiveFilters
              filters={filters}
              setFilter={setFilter}
              clearFilters={clearFilters}
              activeCount={activeCount}
            />

            {pagination && !loading && !error && pagination.total > 0 && (
              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
                Showing {from}-{to} of {pagination.total} events
              </p>
            )}

            {error ? (
              <ErrorState message={error} onRetry={refetch} />
            ) : loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
                {Array.from({ length: 9 }).map((_, i) => (
                  <EventCardSkeleton key={i} />
                ))}
              </div>
            ) : events.length === 0 ? (
              <EmptyState
                title="No events found"
                text="We could not find any events matching your filters. Try changing or clearing them."
                onAction={activeCount > 0 ? clearFilters : undefined}
              />
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {events.map((event, i) => (
                    <motion.div
                      key={event._id}
                      className="h-full"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: i * 0.04 }}
                    >
                      <EventCard event={event} />
                    </motion.div>
                  ))}
                </div>
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onChange={setPage}
                />
              </>
            )}
          </div>
        </div>
      </Container>

      <FilterDrawer open={drawerOpen} onClose={closeDrawer} total={pagination?.total}>
        {panel}
      </FilterDrawer>
    </>
  );
}