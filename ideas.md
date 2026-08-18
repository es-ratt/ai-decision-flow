# AI Decision Flow — Design Direction

## Three stylistic approaches

### Theme Name: Signal Desk
Very light editorial tooling with a warm paper canvas, dark ink typography, and restrained orange signals for active decisions. It makes workflow logic feel inspectable, calm, and deliberate.

**Probability:** 0.07

### Theme Name: Night Circuit
A dark systems console with electric cyan and acid green states, tuned for long sessions and high-contrast execution monitoring.

**Probability:** 0.03

### Theme Name: Soft Logic
A quiet blue-gray workspace with rounded cards, soft lavender shadows, and a friendly onboarding tone for non-technical operators.

**Probability:** 0.09

## Chosen approach: Signal Desk

### Design Movement
Swiss editorial systems design translated into a modern developer workspace: precise alignment, typographic hierarchy, visible structure, and a few high-intent color signals.

### Core Principles
1. **Make the graph the instrument.** The canvas gets the most visual breathing room; chrome stays quiet and useful.
2. **Use contrast as semantics.** Ink means structure, cream means workspace, orange means attention, green and red mean the two decision outcomes.
3. **Expose state without noise.** Execution state is legible through compact labels, node borders, edge animation, and a focused log rail.
4. **Prefer crafted asymmetry.** The header, inspector, and log rail create a directional reading path rather than a centered dashboard grid.

### Color Philosophy
Warm paper reduces the feeling of an opaque engineering console. Deep ink navy grounds the graph and gives text authority. Signal orange is reserved for actions and currently executing work. Decision paths use clear green and coral red so the meaning of YES and NO is immediately recognizable.

### Layout Paradigm
A fixed editorial header frames a three-part working surface: slim navigation rail, expansive graph canvas, and a contextual inspector/log rail. The graph starts from an explicit entry node and reads left-to-right like a visual argument.

### Signature Elements
- Tiny uppercase section labels paired with monospaced metadata.
- Orange slashes and rule lines that mark the current execution context.
- Paper-like canvas texture with faint routing coordinates.

### Interaction Philosophy
Editing should feel direct: select a node, edit its prompt, and see the branch structure around it. Adding a node inserts it into the working language of the graph, while run actions are explicit and stateful rather than hidden behind automation.

### Animation
Use quick 160–220ms ease-out transitions for controls and inspector changes. Active edges use a restrained moving dash. Nodes enter with a subtle opacity-and-translate reveal. Never animate layout or create distracting ambient motion; respect reduced motion preferences.

### Typography System
Display and UI headings use Space Grotesk with firm weight contrast. Body copy uses IBM Plex Sans for high legibility. IDs, timestamps, and status labels use IBM Plex Mono. Headings are compact and slightly tight; metadata is uppercase with generous tracking.

### Brand Essence
A visual debugger for AI decisions — for builders who need to see why an automation chose a path, not just whether it finished.

**Personality:** exacting, calm, transparent.

### Brand Voice
Headlines are concise and operational. CTAs describe the action and its consequence. Microcopy explains the system without pretending it is magic.

- “Run the path. Inspect the why.”
- “Every branch leaves a trace.”

### Wordmark & Logo
The mark is a branching diamond interrupted by a forward slash: a decision point becoming a route. The wordmark pairs a compact uppercase “DECISION FLOW” label with a small orange rule, never a default logo lockup.

### Signature Brand Color
**Signal Orange — #F26B3A**, used sparingly for execution, primary actions, and the active route.
