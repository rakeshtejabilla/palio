/** Full address of an uploaded file, e.g. "/uploads/subject-pdfs/a.pdf" */
export const uploadUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  return `${import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || "http://localhost:3502"}${path}`;
};
