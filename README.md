# pi-coding-agent-config

This repository serves as the central configuration and development hub for custom enhancements to the Pi Coding Agent. It contains project-local extensions, custom skills, and configuration settings designed to extend the agent's capabilities and safety boundaries.

## 🛡️ Extensions

Extensions are TypeScript modules that hook into Pi's lifecycle events to modify behavior.

### Bash Security Middleware (`.pi/extensions/security_middleware.ts`)
A security-focused middleware that prevents the LLM from executing arbitrary bash commands without explicit user consent.

- **Purpose**: Implements a "Human-in-the-Loop" gate for all shell executions.
- **Behavior**: 
  - Intercepts every `bash` tool call initiated by the agent.
  - Prompts the user with a confirmation dialog displaying the full command.
  - If declined, it blocks execution and provides a specific nudge to the LLM to discourage retrying the same command.
  - If accepted, the command proceeds normally.
- **Scope**: Applies strictly to agent-initiated tool calls (does not affect user-typed `!` commands).

## 🛠️ Development Workflow

New enhancements are developed in the `.pi-dev/` sandbox before being promoted to the active `.pi/` configuration.

1. **Sandbox**: Develop and iterate in `.pi-dev/`.
2. **Validation**: Test using `pi -e <path_to_extension.ts>`.
3. **Deployment**: Move finalized files to `.pi/extensions/` (project-local) or `~/.pi/agent/extensions/` (global).
4. **Reload**: Use `/reload` in the Pi TUI to apply changes.
