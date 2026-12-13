import { appearanceFilterSearchParamKeys, type AppearanceFilters } from "./appearance-filters";

/** Only search conditions cross page boundaries; history/calendar controls stay on home. */
export function createPublicListHref(pathname: string, filters: AppearanceFilters) {
  const params = new URLSearchParams();
  for (const key of appearanceFilterSearchParamKeys) {
    if (pathname === "/news" && (key === "receptionType" || key === "receptionStatus")) continue;
    const value = filters[key];
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function createPublicHomeHref(filters: AppearanceFilters, section: "latest" | "deadlines") {
  return `${createPublicListHref("/", filters)}#${section}`;
}

/** Open one appearance without unrelated search conditions hiding its details. */
export function createAppearanceDetailHref(id: string) {
  const encodedId = encodeURIComponent(id);
  return `/?view=upcoming&appearance=${encodedId}#appearance-${encodedId}`;
}
