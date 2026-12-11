export function AppBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/background_body.jpeg')" }}
    >
      <div className="absolute inset-0 bg-slate-910/500" />
    </div>
  );
}
