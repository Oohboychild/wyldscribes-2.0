import { createClient } from "@/lib/supabase/server";

export default async function TestDbPage() {
  const supabase = await createClient();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .limit(5);

  return (
    <div className="p-8 font-mono text-sm">
      <h1 className="text-2xl font-bold mb-4">Supabase Connection Test</h1>

      <div className="mb-4">
        <strong>Connection status:</strong>{" "}
        {error ? (
          <span className="text-red-600">ERROR: {error.message}</span>
        ) : (
          <span className="text-green-700">✓ Connected</span>
        )}
      </div>

      <div className="mb-4">
        <strong>Categories table:</strong>{" "}
        {categories?.length ?? 0} rows returned
      </div>

      <pre className="bg-gray-100 p-4 rounded overflow-auto max-w-2xl">
        {JSON.stringify({ error, categories }, null, 2)}
      </pre>

      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-300 rounded">
        <strong>Note:</strong> Empty categories is expected. Seed data comes
        later in this phase.
      </div>
    </div>
  );
}