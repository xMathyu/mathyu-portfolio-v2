import QrCards from "./QrCards";

export default function QrPage() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center gap-6 px-5 py-8">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mathyu Cardozo</h1>
      <QrCards />
    </main>
  );
}
