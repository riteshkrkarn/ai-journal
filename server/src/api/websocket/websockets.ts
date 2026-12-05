import { Server as HTTPServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { journalAgent } from "../../agents/assistant/journalAgent";
import { teamAgent } from "../../agents/assistant/teamAgent";
import { supabaseAdmin } from "../../services/supabase";
import { Conversation } from "./conversation";
import { dateInZone, validTimeZone } from "../../services/timezone";
import { clearAuthentication } from "./authState";
import { validateChatMessage } from "../../agents/assistant/guardrails";

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  teamId?: string;
  isAuthenticated?: boolean;
}

export function setupWebSocket(server: HTTPServer) {
  const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 65536 });

  wss.on("connection", (ws: AuthenticatedWebSocket) => {
    console.log("[WS] New connection established");
    let conversation: Conversation<{ ask(message: string): Promise<string> }> | undefined;
    let pending = Promise.resolve();
    let currentMessage = "";

    ws.on("message", (data: Buffer) => {
      pending = pending.then(async () => {
      try {
        const message = JSON.parse(data.toString());
        console.log("[WS] Received message:", message.type);

        // Handle authentication
        if (message.type === "auth") {
          const { token, teamId, timeZone } = message;
          // A failed reauthentication must not leave the previous identity usable.
          clearAuthentication(ws);
          conversation = undefined;

          if (!token) {
            ws.send(
              JSON.stringify({
                type: "error",
                message: "Token is required",
              })
            );
            return;
          }

          try {
            // Verify JWT token with Supabase
            const {
              data: { user },
              error,
            } = await supabaseAdmin.auth.getUser(token);

            if (error || !user) {
              ws.send(
                JSON.stringify({
                  type: "error",
                  message: "Invalid or expired token",
                })
              );
              return;
            }

            // Store userId and optional teamId in WebSocket connection
            ws.userId = user.id;
            ws.teamId = teamId || undefined;
            ws.isAuthenticated = true;
            // Never carry a session across authentication or team changes.
            const authenticatedUserId = user.id;
            const authenticatedTeamId = ws.teamId;
            conversation = new Conversation(async () => {
              const { runner } = authenticatedTeamId
                ? await teamAgent(authenticatedUserId, authenticatedTeamId)
                : await journalAgent(authenticatedUserId, timeZone, () => currentMessage);
              return runner;
            }, 20, validTimeZone(timeZone) ? () => dateInZone(new Date(), timeZone) : undefined);

            const context = teamId ? ` for team ${teamId}` : "";
            console.log(`[WS] User authenticated: ${user.id}${context}`);
            ws.send(
              JSON.stringify({
                type: "auth",
                status: "authenticated",
                userId: user.id,
                teamId: teamId || null,
              })
            );
          } catch (authError: any) {
            console.error("[WS] Auth error:", authError);
            ws.send(
              JSON.stringify({
                type: "error",
                message: "Authentication failed",
              })
            );
          }
          return;
        }

        // Handle chat messages
        if (message.type === "chat") {
          // Check authentication
          if (!ws.isAuthenticated || !ws.userId) {
            ws.send(
              JSON.stringify({
                type: "error",
                message: "Not authenticated. Send auth message first.",
              })
            );
            return;
          }

          const { message: userMessage } = message;

          const inputError = validateChatMessage(userMessage);
          if (inputError) {
            ws.send(
              JSON.stringify({
                type: "error",
                message: inputError,
              })
            );
            return;
          }

          try {
            currentMessage = userMessage;
            const response = ws.teamId
              ? await (await teamAgent(ws.userId, ws.teamId)).runner.ask(userMessage)
              : await conversation!.ask(userMessage);


            // Send response back
            ws.send(
              JSON.stringify({
                type: "message",
                content: response,
                timestamp: new Date().toISOString(),
              })
            );
          } catch (agentError: any) {
            console.error("[WS] Agent request failed");
            ws.send(
              JSON.stringify({
                type: "error",
                error: "Agent request failed. Please try again.",
              })
            );
            return;
          } finally {
            currentMessage = "";
          }
        }
      } catch (error: any) {
        console.error("[WS] Message handling failed");
        ws.send(
          JSON.stringify({
            type: "error",
            message: "Message could not be processed.",
          })
        );
      }
      });
    });

    ws.on("close", () => {
      conversation = undefined;
      console.log(
        `[WS] Connection closed${ws.userId ? ` for user ${ws.userId}` : ""}`
      );
    });

    ws.on("error", (error) => {
      console.error("[WS] WebSocket error:", error);
    });
  });

  console.log("[WS] WebSocket server initialized on /ws");
}
