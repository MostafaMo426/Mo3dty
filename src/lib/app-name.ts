// The single source of truth for the product's working name lives in
// app-name.json (plain data so the brand generator script can read it
// too). «مُعدتي» is temporary: renaming means editing that JSON,
// re-running scripts/brand/generate-brand-assets.mjs, and nothing else.
import nameData from './app-name.json';

export const APP_NAME = nameData.name;

/** Romanised slug-safe form used in package names, URLs and file names. */
export const APP_NAME_LATIN = nameData.nameLatin;
