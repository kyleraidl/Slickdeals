# Signal — Conversational Systems Demo

A recruiter-facing, interactive portfolio project that demonstrates customer-facing UI craft and explores conversational product patterns: scripted chat, message delivery states, session continuity, cloud architecture mapping, and SDK integration considerations.

## Run it

No build step, package installation, API key, or backend is needed. Open `index.html` in a modern browser, or serve this folder with any static file server. For example:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Try the demo

- Send a suggested prompt or ask Scout about product discovery, real-time updates, SDKs, AWS/GCP, or the project.
- Use **Connected** in the message lifecycle panel to disconnect and reconnect the simulated transport. Messages sent while offline are not queued or replayed.
- Reset the conversation or clear the event log.
- Browse the integration and cloud sections for the design notes and experience boundaries.

## Project scope and experience boundaries

This is an independent, client-side portfolio demonstration. Chat replies are scripted in `app.js`; conversation events are local browser events; session continuity uses a browser-generated ID in `sessionStorage`. There is no AI model, backend, live WebSocket connection, third-party chat SDK, external service, or cloud deployment in this project. The GCP section is a concept mapping, not a claim of hands-on GCP experience.

The project is intended to demonstrate transferable full-stack product thinking—not to imply prior production chatbot ownership, specific chat SDK integrations, or production GCP work. Professional experience described in the project is limited to the candidate's stated background.

## Files

- `index.html` — accessible single-page portfolio layout and demo
- `styles.css` — responsive visual system and motion
- `app.js` — scripted chat, local lifecycle simulation, and session/event handling
