import { expect, test } from "@playwright/test";
import { callSign, flagSvg } from "../src/lib/flags";

test("call sign: initials of the meaningful words, no accents", () => {
  expect(callSign("Entre la idea y la ejecución")).toBe("EIE");
  expect(callSign("Por qué las startups deberían contratar indie hackers")).toBe("SDC");
  expect(callSign("Tarta de queso La Viña")).toBe("TQV");
  expect(callSign("BREACHPOINT")).toBe("B");
  expect(callSign("Ñoquis al pesto")).toBe("NP");
});

test("call sign falls back to the monogram", () => {
  expect(callSign("2024")).toBe("JOR");
  expect(callSign("")).toBe("JOR");
});

test("every letter has its own flag", () => {
  const svgs = new Set("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((c) => flagSvg(c)));
  expect(svgs.size).toBe(26);
});
