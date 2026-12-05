<p align="center">
  <img src="frontend/public/favicon.svg" alt="ReflectIQ mark" width="88" height="88" />
</p>

<h1 align="center">ReflectIQ</h1>

<p align="center">A conversational journal for reflection, goals, and shared progress.</p>

<p align="center"><a href="https://reflectiq.r2k.dev">Open the live app</a></p>

ReflectIQ turns natural conversation into a journal workspace. Share a reflection, revisit past entries by topic, track a goal, or collaborate with a team. The assistant can use your existing journal and goals as context when they are relevant to your request.

## What you can do

- **Journal naturally:** Save reflections through chat and look up entries by date or meaning.
- **Track goals:** Create personal goals, check related journal mentions, and mark goals complete.
- **Work with a team:** Share entries, search team journals, and manage team goals. Team goal creation is restricted to team leads.
- **Connect Google Calendar:** Connect or disconnect your calendar and ask the assistant to create or list events. Scheduling requires a date, time, and time zone.
- **Pick up a conversation:** Personal chat retains a bounded session on the current connection, so follow-up questions have context. A new connection starts a new session.

The personal assistant uses the current message to guard shared writes. For example, `Share to team Atlas: We shipped today` supplies both the team and the text to share. A team-goal request must also include its title, description, and deadline in `YYYY-MM-DD` format. See [assistant context boundaries](server/PRIVACY-CONTEXT.md) for details and limitations.

## How it works

The React client connects to the Express server over an authenticated WebSocket. A personal or team agent uses the IQ AI ADK and Gemini to respond and call tools. Personal tools read and write user-scoped journal entries and goals in Supabase; journal search uses Google embeddings and cosine similarity. Google Calendar access is optional and requires OAuth configuration.

```text
Browser → authenticated WebSocket → agent → journal, goal, team, or calendar tools
                                              ↓
                                     Supabase / Google APIs
```

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Server | Express, TypeScript, WebSocket (`ws`) |
| AI | IQ AI ADK, Gemini 2.5 Flash for personal chat, Google text embeddings |
| Data and authentication | Supabase PostgreSQL and Supabase Auth |
| Calendar | Google Calendar API and OAuth 2.0 |

## Getting started

You need Node.js and npm, a Supabase project with the tables and authentication configuration expected by the server, and a Google API key for the model and embeddings. Google OAuth credentials are needed for Calendar. Email authentication also uses Resend; see `server/.env.example`.

1. Clone the repository and install both applications:

   ```bash
   git clone https://github.com/riteshkrkarn/ai-journal.git
   cd ai-journal/server
   npm ci
   cd ../frontend
   npm ci
   ```

2. Copy `server/.env.example` to `server/.env` and fill in the required credentials. The example lists Supabase, Google, Calendar OAuth, and Resend settings. Keep secret keys on the server.

   The repository does not currently include a database schema or migration scripts. The Supabase project must be provisioned with the tables and columns used by the server before the app can operate.

3. Start the API from `server`:

   ```bash
   npm run dev
   ```

4. In a separate terminal, start the frontend from `frontend`:

   ```bash
   npm run dev
   ```

   The API defaults to `http://localhost:3000` and Vite normally serves the frontend at `http://localhost:5173`. For different server addresses, set `VITE_API_BASE_URL` and `VITE_WS_BASE_URL` in the frontend environment.

## Verification

Run the offline assistant regression suite from `server`:

```bash
npm run test:agent
```

Build the frontend from `frontend`:

```bash
npm run build
```

The offline tests do not evaluate live model responses or external integrations. For synthetic, human-scored assistant scenarios, see the [evaluation guide](server/evaluations/README.md).

## Contributors

- **Ritesh Kumar Karn** — [LinkedIn](https://www.linkedin.com/in/riteshkrkarn) · [X](https://x.com/riteshkrkarn) · [GitHub](https://github.com/riteshkrkarn)
- **Khushi Mishra** — [LinkedIn](https://www.linkedin.com/in/khushim1109) · [X](https://x.com/Khushi256) · [GitHub](https://github.com/Khushi256)
