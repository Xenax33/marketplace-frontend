import { getCountries } from "libphonenumber-js";
import { z } from "zod";

import type { components } from "@/lib/api/schema";

type CountryCode = components["schemas"]["CountryEnum"];

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

export const countryOptions = getCountries()
  .map((code) => ({ code, name: regionNames.of(code) ?? code }))
  .sort((first, second) => first.name.localeCompare(second.name));

const countryCodes = new Set<string>(getCountries());

export const countrySchema = z.custom<CountryCode>(
  (value) => typeof value === "string" && countryCodes.has(value),
  "Choose a country.",
);

export function countryName(code: string) {
  return regionNames.of(code) ?? code;
}
