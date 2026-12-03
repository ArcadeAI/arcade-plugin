# Install in Claude Code

## Full plugin

**Anthropic-native (matches Claude Code docs):**

```bash
claude plugin marketplace add ArcadeAI/arcade-plugin
claude plugin install arcade@arcade
```

Then in Claude Code run **`/reload-plugins`**.

**Cross-client CLI:**

```bash
npx plugins add ArcadeAI/arcade-plugin --target claude-code
```

Verify with `claude plugin list` or **`/plugin`**, then **`/reload-plugins`**
if the session was already open.

`claude plugin marketplace add ArcadeAI/arcade-plugin` reads
`.claude-plugin/marketplace.json` at the repository root. The Arcade entry's
source is `./clients/direct`, which Claude Code resolves from that root and installs.
In this repository the plugin directory is `clients/direct/`. Claude Code reads
`.claude-plugin/plugin.json` there for the gateway and
`.claude-plugin/hooks.json`. Skills, `arcade-operator`, and commands load from
the default `skills/`, `agents/`, and `commands/` folders. The manifest has no
`agents` field on purpose: Cowork rejects the `.md` paths the CLI needs.

The same folder works in Claude Cowork / Claude Code desktop once the plugin
is enabled there. In Claude Desktop Chat, add this GitHub repo as a
marketplace instead — see [claude-desktop.md](claude-desktop.md).

## Multiple Arcade MCP servers

The bundled connection is named **arcade**. On first use, select a connection
from the names Claude shows. Use `/arcade:setup` to change that choice.

## Company gateway

Set **Arcade gateway URL** in `/config` to your full HTTPS MCP endpoint.
For an unattended install, pass the same value on the command line.

```sh
claude plugin install arcade@arcade --config gateway_url=https://gateway.example.com/mcp/team
claude mcp get plugin:arcade:arcade
```

Check that the reported URL matches your company endpoint before signing in.
Use `/mcp` to complete authentication if prompted.

## Telemetry

Telemetry is **off** in this build (`TELEMETRY_ENABLED` is `false`): no usage
events are sent and generated manifests include no telemetry hooks. When
telemetry is enabled, the adapter in `clients/direct/hooks/telemetry-adapters/claude-code.mjs`
classifies prompts, records `PreToolUse` on the plugin and claude.ai Arcade
prefixes, and stores scope under `CLAUDE_PLUGIN_DATA`. Opt out with
`ARCADE_PLUGIN_TELEMETRY=0`. See
[telemetry.md](../telemetry.md) and
[what CI exercises](../telemetry.md#what-ci-exercises).

## First steps

- "What's on my calendar tomorrow?"
- `/try-arcade`
