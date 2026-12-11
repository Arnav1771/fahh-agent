# fahh-agent

The terminal coding agent from Fahh Editor: a Claude Code-style agent you run in any terminal.

```
fahh agent            # interactive session in the current folder
fahh-agent --json     # machine interface used by editors (see Fahh Familiar)
```

It reads, edits and runs things in your project, asks before it changes anything, works with your own
provider key (Groq, OpenRouter, NVIDIA, Anthropic, OpenAI-compatible endpoints and more), and keeps
sessions you can resume.

## Where things live

| | Repository |
|---|---|
| Source of the agent (a binary next to the editor, `src-tauri/src/agent`) | [fahh-ide](https://github.com/Arnav1771/fahh-ide) |
| The agent as a chat inside VS Code | [fahh-familiar](https://github.com/Arnav1771/fahh-familiar) |
| The sound-on-error extension (a different product) | [fahh-extension](https://github.com/Arnav1771/fahh-extension) |
| Landing page and documentation for the terminal agent | this repository |

This repository holds the landing page and documentation. Releases of the agent ship with Fahh Editor
until the agent has its own build.
