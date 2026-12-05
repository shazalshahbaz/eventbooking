import Container from "../ui/Container.jsx";
import Skeleton from "../ui/Skeleton.jsx";

export default function EventDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading event">
      <div className="bg-navy-900 py-16">
        <Container className="space-y-4">
          <Skeleton className="h-4 w-32 !bg-white/20" />
          <Skeleton className="h-10 w-3/4 max-w-xl !bg-white/20" />
          <Skeleton className="h-5 w-1/2 max-w-md !bg-white/20" />
        </Container>
      </div>
      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <div className="grid grid-cols-2 gap-3 pt-6 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </Container>
    </div>
  );
}