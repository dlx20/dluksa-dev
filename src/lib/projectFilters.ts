export type View = "grid" | "list";

export type ProjectParams = { query?: string; view?: string; lang?: string };

export const toView = (value?: string): View =>
  value === "list" ? "list" : "grid";

export const projectsHref = ({ query, view, lang }: ProjectParams) => {
  const params = new URLSearchParams();
  if (query) params.set("query", query);
  if (lang) params.set("lang", lang);
  if (toView(view) === "list") params.set("view", "list");
  const qs = params.toString();
  return qs ? `/projects?${qs}` : "/projects";
};
