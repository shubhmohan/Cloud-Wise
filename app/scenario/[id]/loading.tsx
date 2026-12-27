export default function ScenarioLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <div className="marble-card animate-pulse rounded-[2rem] p-8">
        <div className="h-3 w-40 rounded bg-[#E7E0D5]" />
        <div className="mt-4 h-10 w-72 rounded bg-[#E7E0D5]" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-[#F4F0E8]" />
          ))}
        </div>
      </div>
    </div>
  );
}
