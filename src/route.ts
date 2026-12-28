// Routes look like `#?id=intro` or `#?n=2` (1-based).
// `ids` is the id of every page in order, "" for pages without one.

const params = (hash: string) =>
  new URLSearchParams(hash.startsWith("#?") ? hash.slice(2) : "");

/** Index of the page a hash points to. Falls back to the first page. */
export const parseRoute = (hash: string, ids: string[]): number => {
  const query = params(hash);
  const id = query.get("id");
  if (id) return Math.max(0, ids.indexOf(id));
  const n = query.get("n") ?? "";
  if (!/^\d+$/.test(n)) return 0;
  return Math.max(0, Math.min(Number(n), ids.length) - 1);
};

/** Hash for the page at `index`, keeping unrelated params from `hash`. */
export const formatRoute = (hash: string, index: number, ids: string[]): string => {
  const query = params(hash);
  query.delete("id");
  query.delete("n");
  if (ids[index]) query.set("id", ids[index]);
  else query.set("n", String(index + 1));
  return `#?${query}`;
};

/** Index a key press moves to, or undefined if the key doesn't navigate. */
export const navigateByKey = (
  key: string,
  current: number,
  count: number,
): number | undefined => {
  const last = count - 1;
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
    case "PageDown":
    case " ":
      return Math.min(current + 1, last);
    case "ArrowLeft":
    case "ArrowUp":
    case "PageUp":
      return Math.max(current - 1, 0);
    case "Home":
      return 0;
    case "End":
      return last;
  }
};
