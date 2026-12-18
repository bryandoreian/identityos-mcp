# identityOS MCP server

Give any AI assistant the identityOS reading tools: **cardology** (birth cards, spreads, daily pulls, compatibility) and a free reading and daily for **astrology, Human Design, Gene Keys, numerology, polarity, elemental, feng shui, BaZi and dreams**, all on one server.

- Hosted MCP server: `https://www.identityos.xyz/mcp` (Streamable HTTP, no key needed for the free tier)
- Docs: https://www.identityos.xyz/docs
- REST API and OpenAPI 3.1: https://www.identityos.xyz/docs/rest

All readings are computed by the hosted identityOS service. This repository is only a small, dependency-free bridge for clients that run local (stdio) MCP servers. It contains no engine code.

## Connect

Most clients can use the hosted URL directly. No install needed.

**Claude Code**
```bash
claude mcp add --transport http identityos https://www.identityos.xyz/mcp
```

**Cursor** (`~/.cursor/mcp.json`) / **Windsurf** (`serverUrl`) / **VS Code** (`.vscode/mcp.json`, `"type": "http"`)
```json
{ "mcpServers": { "identityos": { "url": "https://www.identityos.xyz/mcp" } } }
```

**Claude and ChatGPT apps**: add a custom connector with the URL `https://www.identityos.xyz/mcp`.

**Clients that only run local servers**: use this package.
```json
{
  "mcpServers": {
    "identityos": {
      "command": "npx",
      "args": ["-y", "identityos-mcp"],
      "env": { "IDENTITYOS_API_KEY": "optional" }
    }
  }
}
```

Setup for every client: https://www.identityos.xyz/docs/mcp

## Tools

| Tool | What it does | Status |
|---|---|---|
| `cardology_birth_card` | Birth card and planetary ruling card from month and day | Live |
| `cardology_card_meaning` | Meaning of any playing card | Live |
| `cardology_card_pull` | Card of the day, week or month by a three-cut pull | Live |
| `cardology_spreads` | Life, spiritual and cosmic spreads, karma cards, yearly spreads | Live |
| `cardology_compatibility` | Two birthdays or two cards, both directions | Live |
| `<realm>_reading` | A free reading for astrology, Human Design, Gene Keys, numerology, polarity, elemental, feng shui, BaZi and dreams (`astrology_reading`, `human_design_reading`, `bazi_reading`, `dreams_reading`…) | Live, no key |
| `<realm>_daily` | Today's reading for the same realms: the Moon, the gate, the key, the number, the pillar of the day, tonight's dream seeds | Live, no key |
| `<realm>_profile` | Everything the engine computes for one realm | Live, needs a plan |
| `natal_chart`, `sky_now`, `astro_transits`, `hd_chart`, `hd_gate`, `hd_center`, `hd_transits`, `gene_keys_text`, `numerology_personal_year`, `feng_shui_kua`, `feng_shui_flying_stars`, `bazi_chart`, `bazi_luck_pillars`, `elemental_balance` | Deeper tools per realm | Planned |

The reading and the daily of every realm are free. A `_profile` tool needs an API key whose plan includes that realm, or the identityOS Pass for all nine: https://www.identityos.xyz/docs/plans

Every tool is read-only (`readOnlyHint: true`). Full reference: https://www.identityos.xyz/docs/tools

## Keys and limits

No key: 20 calls per minute. A free key: 60. A standard key: 600. Send it as `Authorization: Bearer <key>` (or set `IDENTITYOS_API_KEY` for this bridge). Ask for a key at hello@identityos.xyz.

## Privacy

Send only what a tool needs (a birth card needs month and day). The gateway does not log the inputs to a call. Readings are for reflection and entertainment, not medical, legal, financial or psychological advice. Privacy: https://www.identityos.xyz/privacy · Terms: https://www.identityos.xyz/terms

## Environment

| Variable | Default | |
|---|---|---|
| `IDENTITYOS_API_KEY` | none | Optional; raises the rate limit |
| `IDENTITYOS_MCP_URL` | `https://www.identityos.xyz/mcp` | Override for testing |

## License

MIT
