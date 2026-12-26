import { expect, it } from "vitest";

import { assertConfirmed } from "./confirm";

it("asks for confirmation only for remote targets", () => {
  expect(() => assertConfirmed(true, [])).not.toThrow();
  expect(() => assertConfirmed(false, ["exports/first"])).toThrow("--yes");
  expect(() => assertConfirmed(false, ["--yes"])).not.toThrow();
});
