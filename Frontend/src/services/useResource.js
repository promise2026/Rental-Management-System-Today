import { useEffect, useState } from "react";

export default function useResource(load) {
  const [result, setResult] = useState(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    const key = { load, version };
    async function run() {
      try {
        const data = await load(controller.signal);
        if (!controller.signal.aborted) setResult({ ...key, data, at: Date.now() });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ ...key, error: error.message });
      }
    }
    run();
    return () => controller.abort();
  }, [load, version]);
  const current = result?.load === load && result?.version === version ? result : null;
  return { ...current, loading: Boolean(load && !current), reload: () => setVersion((value) => value + 1) };
}
