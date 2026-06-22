export default function DashboardLoading(): JSX.Element {
  return (
    <div className="w-full min-h-[calc(100vh-71px)] bg-canvas cm-root">
      <div className="pt-[26px] px-10 pb-9 flex flex-col gap-6 max-lg:pt-6 max-lg:px-6 max-lg:pb-8">
        <div
          className="flex items-center justify-center min-h-[40vh] rounded-2xl border border-line bg-surface"
          role="status"
          aria-label="Loading dashboard"
        >
          <div className="w-8 h-8 rounded-full border-2 border-terra border-t-transparent animate-spin" />
        </div>
      </div>
    </div>
  );
}
