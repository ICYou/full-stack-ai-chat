export type Role = "user" | "assistant" | "system";

export type WsMsg =
  | { type: "hello"; message: string }
  | { type: "assistant_start" }
  | { type: "assistant_chunk"; delta: string }
  | { type: "assistant_end" }
  | { type: "error"; message: string };

export type ChatMessage = {
  id: string;
  role: Role;
  content: string;
  streaming?: boolean;
};
