# NBA player directory

`/players` is a static directory. The page does not call a live stats API.

## Sources

- **Wikidata Query Service** (CC0 1.0). Humans whose league is the NBA (`P118` = `Q155223`) and whose occupation is basketball player. Wikidata treats the NBA as continuous with the BAA from 1946-47. When search returns a separate Basketball Association of America item, those humans are merged in. Fields: name, team memberships, position, height, college (high-school labels dropped), citizenship, and membership years. A field is omitted when Wikidata has no value.
- **ESPN NBA site API** (`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/{id}/roster`). Same public roster feed as `scripts/fetch-player-headshots.mjs`. A player is **active** only when this feed lists them on a current roster. ESPN fills the current team abbreviation and, when present, position, display height, college, and birth country.

Team abbreviations are the site's canonical codes (`BRK`, `UTA`, `NOP`) when ESPN or an exact franchise name supplies one. Wikidata often keeps one item for a whole franchise, so an older stint can show the franchise's current abbreviation. Historical clubs with no matching name are left off the teams list rather than given a guessed code. Roster names that differ only by initials spacing (`T.J.` / `T. J.`) or a generational suffix are one person when that core name is unique, or when the team or college confirms which person it is. A blank year, position, college, country, or height means the source did not provide one.

## Regen

```bash
node scripts/fetch-player-directory.mjs
```

`npm run players:directory` is the same command. It rewrites `client/src/data/nba-directory/`. The build reads those files only. Pass `--refresh` to ignore the gitignored SPARQL cache under `scripts/.cache/player-directory/`.

This command is not on a cron. Daily workflows are unchanged.
