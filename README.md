# fahh-agent

The terminal coding agent from Fahh Editor: a Claude Code-style agent you run in any terminal.

Landing page: https://arnav1771.github.io/fahh-agent/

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

## Install

Linux and macOS:

```
curl -fsSL https://arnav1771.github.io/fahh-agent/install.sh | sh
```

Windows (PowerShell):

```
irm https://arnav1771.github.io/fahh-agent/install.ps1 | iex
```

Then run `fahh-agent` (Linux and macOS also accept `fahh agent`) in any project folder. Set a provider key first, for example `GROQ_API_KEY`
(also `GEMINI_API_KEY`, `NVIDIA_API_KEY`, `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`); `fahh-agent models list`
shows what your key can use. The installer downloads Fahh Editor from the
[fahh-ide releases](https://github.com/Arnav1771/fahh-ide/releases); the agent ships inside it. The Linux
script was tested here; the macOS and Windows paths follow the editor installers and were not run.
