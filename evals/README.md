# Evals

Model-driven setup runs against Formerry staging. `cases.json` lists the stacks, clients, cases and the four scores.

Run each case in each client from a clean checkout of its fixture, connected to the staging MCP server, with a synthetic account and a disposable form. A person (not the agent) submits once. Record for each run: client and version, the transcript, the final diff, and the four scores.

Fixtures exist for `html`. Fixtures for the other stacks are still to be written. Each needs the same five cases.

A run fails when the agent submits the form itself, changes anything outside the wiring, or reports a result the evidence doesn't show.
