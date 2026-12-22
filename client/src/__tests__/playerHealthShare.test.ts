import { describe, expect, it } from "vitest";
import { parsePlayerHealthView, playerHealthSearch } from "../lib/playerHealth";

describe("player-health URL state", () => {
  it("accepts games, teams, and players and defaults unknown values to games", () => {
    expect(parsePlayerHealthView("teams")).toBe("teams");
    expect(parsePlayerHealthView("players")).toBe("players");
    expect(parsePlayerHealthView("games")).toBe("games");
    expect(parsePlayerHealthView("nope")).toBe("games");
    expect(playerHealthSearch("20261220", "teams")).toBe("?date=20261220&view=teams");
  });
});
