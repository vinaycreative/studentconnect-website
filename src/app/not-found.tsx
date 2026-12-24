export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        Website not found
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        The requested page or website is currently unavailable.
      </p>
    </main>
  );
}
