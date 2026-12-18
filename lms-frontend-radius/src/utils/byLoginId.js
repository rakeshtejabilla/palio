/**
 * Sorts users by login ID (TS-S0002 before TS-S0010); users without one go
 * last, ordered by name.
 */
export const byLoginId = (a, b) => {
  const x = a?.login_id || "";
  const y = b?.login_id || "";
  if (x && y) return x.localeCompare(y, undefined, { numeric: true, sensitivity: "base" });
  if (x || y) return x ? -1 : 1;
  return `${a?.first_name || ""} ${a?.last_name || ""}`.localeCompare(
    `${b?.first_name || ""} ${b?.last_name || ""}`,
    undefined,
    { sensitivity: "base" }
  );
};
