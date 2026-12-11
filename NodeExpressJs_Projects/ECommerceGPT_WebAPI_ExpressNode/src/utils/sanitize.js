import xss from "xss";
/** Strips every HTML tag / script from user text (stored XSS defence in depth; the validate middleware already does this for bodies). */
export const sanitizeText = (v) =>
  typeof v === "string"
    ? xss(v, {
        whiteList: {},
        stripIgnoreTag: true,
        stripIgnoreTagBody: ["script", "style"],
      }).trim()
    : v;
