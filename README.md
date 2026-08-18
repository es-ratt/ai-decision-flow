# AI Decision Flow

> A visual AI workflow studio for building, inspecting, and executing binary decision paths with React Flow and Inngest-compatible step orchestration.

## Live Preview

**Live application:** [Open AI Decision Flow](https://3000-ip4lu9fhm9iefidcy8crj-4f7c1358.us2.manus.computer)

The live preview demonstrates an interactive workflow editor where every AI decision node returns either `YES` or `NO`, and the execution engine follows the matching branch until it reaches a terminal route.

## Project Description

AI Decision Flow is a frontend-first visual workflow system designed for developers building AI-powered automations. Instead of hiding workflow logic inside sequential code, the application renders each decision as an editable node on a React Flow canvas. Users can inspect prompts, connect branches, run the workflow, and observe the execution trace as the active path moves through the graph.

The project is designed around an Inngest execution model. In production, each decision node can become an isolated, retryable Inngest step that invokes an LLM, validates a strict `YES` or `NO` response, and selects the next edge dynamically. The current static implementation includes a complete execution simulation so the editor and interaction model can be evaluated without exposing API keys in the browser.

## Core Features

| Area | Capability |
| --- | --- |
| Visual editor | Drag nodes, connect paths, select nodes, and edit labels, prompts, and descriptions. |
| Decision logic | Every AI decision is constrained to a binary `YES` or `NO` result. |
| Dynamic traversal | The runner follows the matching edge and stops at the first terminal route. |
| Execution state | Active nodes, completed nodes, active edges, route answers, and terminal states are visualized. |
| Run logs | Each step records its start, model result, continuation decision, and terminal completion. |
| Persistence | Save the graph to browser local storage and restore the starter workflow with Reset. |
| Portability | Export the complete graph to JSON and import a compatible JSON workflow. |
| UI system | Responsive Signal Desk interface with inspector panel, navigation rail, minimap, and accessible controls. |

## Example Workflow

The starter workflow models a simple support and sales router:

```text
Inbound request
├── YES → Support triage
│   ├── YES → Engineering queue
│   └── NO  → Human review
└── NO  → Sales qualification
    ├── YES → CRM follow-up
    └── NO  → Human review
```

A real Inngest-backed implementation would execute the same graph using one isolated step per AI decision. The step would ask a question such as `Is this request asking for technical support?`, validate the model output, and then continue through the edge whose label matches the result.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based application UI. |
| Vite | Fast development server and production bundling. |
| TypeScript | Static typing for nodes, edges, execution state, and UI logic. |
| React Flow | Interactive node-and-edge graph editor. |
| Tailwind CSS 4 | Utility styling and design-token support. |
| shadcn/ui | Reusable UI primitives for buttons, inputs, textareas, and notifications. |
| Inngest | Intended server-side event and step orchestration layer. |
| OpenAI SDK | Intended server-side LLM integration for decision evaluation. |
| Lucide React | Consistent interface iconography. |

## Repository Structure

```text
ai-decision-flow/
├── client/
│   ├── index.html
│   └── src/
│       ├── components/ui/     # shadcn/ui primitives
│       ├── contexts/          # theme context
│       ├── pages/Home.tsx     # workflow editor and execution UI
│       ├── App.tsx            # application shell
│       └── index.css          # Signal Desk design system
├── server/                    # template compatibility server
├── shared/                    # shared template constants
├── ideas.md                   # design direction and brand decisions
├── README.md
├── package.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

Use Node.js 20 or newer and pnpm. Confirm the installed versions before starting:

```bash
node --version
pnpm --version
```

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/ai-decision-flow.git
cd ai-decision-flow
pnpm install
```

### Development

```bash
pnpm dev
```

The Vite development server starts on port `3000` by default. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Validation and production build

```bash
pnpm check
pnpm build
```

`pnpm check` runs the TypeScript compiler without emitting files. `pnpm build` creates the production frontend bundle and builds the template server entry point.

## Environment Variables

The static editor does not require a secret key to run because its browser demo runner intentionally avoids direct client-side LLM calls. For a production Inngest implementation, create a `.env.local` file and keep all secret values server-side:

```bash
OPENAI_API_KEY=your_openai_api_key
INNGEST_EVENT_KEY=your_inngest_event_key
INNGEST_SIGNING_KEY=your_inngest_signing_key
VITE_APP_TITLE=AI Decision Flow
```

Do not expose `OPENAI_API_KEY`, `INNGEST_EVENT_KEY`, or `INNGEST_SIGNING_KEY` through variables prefixed with `VITE_`. Vite exposes `VITE_` variables to browser code.

## Inngest Execution Design

A backend implementation can model the workflow as an Inngest function triggered by an event containing the workflow graph and input payload. For every decision node, the function should run an isolated step that sends the node prompt to the LLM, validates the result against the allowed output set, records the decision, and returns the next node identifier.

A simplified conceptual flow looks like this:

```ts
const result = await step.run(`decision-${node.id}`, async () => {
  const answer = await evaluateDecision(node.prompt, input);
  return answer === "YES" || answer === "NO" ? answer : "NO";
});

const nextEdge = edges.find(
  (edge) => edge.source === node.id && edge.label === result,
);
```

In production, add schema validation, retries, timeouts, structured execution events, and authorization around workflow execution. The browser should submit an execution request rather than calling OpenAI directly.

## Interaction Model

Select a node on the canvas to edit its label, decision prompt, and description in the Inspector panel. The decision prompt should be phrased as a question that can be answered with only `YES` or `NO`. Use the Run workflow button to execute the current graph. The active node is highlighted in Signal Orange, the selected branch is animated, and each model decision appears in the Run log.

Use Save to persist the current graph in browser local storage. Use Export JSON to download the complete graph definition. Import JSON restores a compatible node and edge structure, while Reset returns to the starter support-and-sales workflow.

## Design Direction

The interface follows the **Signal Desk** design system. Warm paper surfaces create a calm working environment, deep ink navy establishes structure, Signal Orange marks current execution and primary actions, green indicates `YES`, and coral indicates `NO`. Space Grotesk, IBM Plex Sans, and IBM Plex Mono establish a compact developer-tool hierarchy.

> Route the request. Inspect the why.

## Security Notes

This repository is intentionally frontend-first. Never place production LLM credentials in client-side code. Use an authenticated backend or Inngest function to call OpenAI, validate model output, enforce workflow permissions, and persist execution logs. Treat imported workflow JSON as untrusted input and validate node IDs, edge targets, branch labels, and prompt sizes before execution.

## Future Improvements

The next production milestones are a secure Inngest endpoint, real OpenAI decision evaluation with strict structured output, editable edge labels, workflow naming and version history, database persistence, retry controls for failed steps, and execution replay from stored run events.

## License

This project is provided as an educational assignment implementation. Add the license required by your course, organization, or repository policy before public distribution.
