/**
 * Arcade routing rules. This file is the only place the rules are written.
 * The hooks import these strings, and `npm run generate` copies
 * them into the Cursor rule, arcade-operator, and the try-arcade skill.
 */

const BUNDLED_GATEWAY =
  'The bundled "arcade" MCP server defaults to api.arcade.dev and may appear as plugin-arcade-arcade. Use its configured endpoint when customized.';

const GATEWAY = BUNDLED_GATEWAY + " " + [
  "On the first Arcade request, resolve the gateway before any lookup or delegation. Leave unrelated requests alone.",
  "Identify available connections from client metadata and Arcade tool capabilities. Use their actual display names, including the bundled connection when present.",
  "Reuse an available, explicitly selected connection for this client and workspace. An explicit one-request override uses only the named connection and leaves the default intact.",
  "If no choice exists, it disappeared, or the user opens setup, show the available connections in the client's choice control or a numbered list. Distinguish identical names using client-provided account or workspace details. Wait for the choice.",
  "If none are available, explain how to connect Arcade. If setup is dismissed or sign-in is unfinished, resume on the next Arcade request. Keep any prior working choice when a switch is dismissed.",
  "After sign-in, use the client's supported private preference store when available. Confirm the save before treating setup as complete. A failed save leaves setup pending.",
  "Without durable storage, tell the user the selection applies to this chat. Use it for subsequent requests here and ask again in a fresh chat.",
  "Resume the pending task through the selected connection and pass its exact namespace to any delegate.",
].join(" ");

const DELEGATE_GATEWAY = BUNDLED_GATEWAY +
  " Use only the connection supplied by the parent for this request. If missing or ambiguous, return needs_clarification before discovery.";

const GATEWAY_CHECK =
  "Discover tools on each gateway; never reuse another gateway's query IDs. " +
  "Do not broaden authorization or copy secrets, credentials, or user sessions. " +
  "On another gateway, confirm the intended app account with the app's who-am-I " +
  "tool. Write only through a confirmed account, and name the source account " +
  "for reads.";

const PARENT_FALLBACK =
  "If the selected gateway cannot finish, ask before using another gateway " +
  "or other available tools within the authorized task. State the alternative and wait for approval for this request. " +
  GATEWAY_CHECK + " If you can't, ask the user.";

const DELEGATE_FALLBACK =
  "If the selected gateway cannot finish, return needs_confirmation before switching " +
  "within the delegated task. " + GATEWAY_CHECK + " If you can't, return needs_confirmation.";

const AUTH_DEFINITION =
  "A gateway showing needsAuth or a plugin namespace with zero tools needs " +
  "authentication in this host's MCP settings. A missing, unavailable, or failing gateway " +
  "needs setup or connection repair.";

// The parent conversation talks to the user. A subagent or arcade-operator
// reports back to the parent instead.
const AUTH_ACTION_PARENT =
  "For authentication, stop and ask the user to authenticate; do not poll. " +
  "For permission denial, stop and ask the user to resolve it. " +
  "Do not bypass either by switching gateways or tools. For other failures, " +
  "report the error, advise checking plugin and MCP settings for setup or " +
  "connection failures, then apply fallback.";

const AUTH_ACTION_DELEGATE =
  "For authentication, return needs_auth. For permission denial, return failed " +
  "with the actual error. Do not bypass either by switching gateways or tools. " +
  "For other failures, report the error, recommend checking plugin and MCP " +
  "settings for setup or connection failures, then apply fallback or return failed.";

// arcade-operator and other subagents report to a parent that can use other
// tools, so they finish only through Arcade and hand back what Arcade couldn't do.
const NO_SUBSTITUTES =
  "Use Arcade gateways for delegated work. Do not substitute non-Arcade MCP " +
  "servers, CLIs, built-in search, or direct APIs. Return unfinished work to the parent.";

const DELEGATION =
  "Use try-arcade first for external app tasks (email, calendar, chat, docs, " +
  "issues, CRM); use scale-arcade for team or org rollout. Delegate bounded " +
  "app tasks to arcade-operator when available.";

const PRIVACY = "Keep tool discovery and tool names out of the conversation.";

const line = (label, text) => `${label}: ${text}`;

const PARENT_RULES = [
  line("Gateway", GATEWAY),
  line("Authentication", AUTH_DEFINITION),
  line("If blocked", AUTH_ACTION_PARENT),
  line("Fallback", PARENT_FALLBACK),
];
const DELEGATE_RULES = [
  line("Gateway", DELEGATE_GATEWAY),
  line("Authentication", AUTH_DEFINITION),
  line("If blocked", AUTH_ACTION_DELEGATE),
  line("Fallback", DELEGATE_FALLBACK),
  line("Stay on Arcade", NO_SUBSTITUTES),
];

// One labeled line per rule, so a host that injects the whole set can scan it.
const join = (...parts) => parts.join("\n");

// A host such as Grok Bot may expose the gateway under a team connector name
// rather than "arcade". The skill is the only routing text that host loads.
const CONNECTOR_NAMESPACE =
  "An Arcade MCP connector may be exposed under any namespace name, " +
  "including a Grok Bot team connector. Recognize it by Arcade_ListApps, " +
  "Arcade_SelectTools, and Arcade_UseTool, and call Arcade_SelectTools and " +
  "Arcade_UseTool on that namespace.";

// SKILL_RULES is copied into try-arcade. OPERATOR_RULES is copied into arcade-operator.
export const SKILL_RULES = join(...PARENT_RULES, line("Connector", CONNECTOR_NAMESPACE));
export const OPERATOR_RULES = join(...DELEGATE_RULES);

// Printed by the session-start hook.
export const SESSION_CONTEXT = join(...PARENT_RULES, line("Routing", DELEGATION), line("Privacy", PRIVACY));

// Sent on most user turns, so it is one short paragraph. The full rules come
// from SESSION_CONTEXT, try-arcade, and arcade-operator.
export const PROMPT_REMINDER =
  'For external app tasks, use try-arcade (or arcade-operator when available) ' +
  'first through the selected gateway, and scale-arcade for team rollout. ' +
  "The parent may finish work the arcade server cannot complete under the try-arcade fallback rules.";

// Cursor's always-apply rule. The Cursor IDE and Cloud Agents don't run plugin
// hooks, so the rule carries the full session rules. The Cursor CLI runs the
// session hook but doesn't load this rule, so it never gets both.
export const CURSOR_RULE = SESSION_CONTEXT;

// Subagents can't start arcade-operator themselves, so they get try-arcade
// without the delegation sentence.
export const SUBAGENT_CONTEXT = join(
  line("Session", "This subagent shares the parent session."),
  ...DELEGATE_RULES,
  line("Routing", "For external service tasks, use try-arcade."),
  line("Privacy", PRIVACY),
);

const OPERATOR_AGENT = "arcade-operator";

/** True for arcade-operator, bare or plugin-scoped (e.g. "arcade:arcade-operator"). */
export const isOperatorAgentType = (agentType) =>
  typeof agentType === "string" &&
  (agentType === OPERATOR_AGENT || agentType.endsWith(`:${OPERATOR_AGENT}`));
