const slugify = (value = "") =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizeSlug = (value = "") => slugify(value);

module.exports = {
  slugify,
  normalizeSlug,
};
