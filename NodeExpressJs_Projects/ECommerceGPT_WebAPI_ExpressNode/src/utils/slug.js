/** SEO-friendly slugs: lower case, ASCII, hyphen separated ("Home & Kitchen" -> "home-kitchen"). */
export const slugify = (s) =>
  String(s)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-and-/g, "-")
    .slice(0, 180);
/** Finds a free slug by appending -2, -3 ... `exists` is an async predicate. */
export async function uniqueSlug(base, exists) {
  let slug = slugify(base) || "item";
  let n = 1;
  while (await exists(slug)) slug = `${slugify(base)}-${++n}`;
  return slug;
}
