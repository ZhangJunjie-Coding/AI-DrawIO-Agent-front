export interface Response<T> {
  code: string;
  info: string;
  data: T;
}

export interface AgentConfig {
  agentId: string;
  agentName: string;
  agentDesc?: string;
}

export interface CreateSessionRequest {
  agentId: string;
  userId: string;
}

export interface CreateSessionResponse {
  sessionId: string;
}

export interface ChatRequest {
  agentId: string;
  userId: string;
  sessionId: string;
  message: string;
}

export interface ChatResponse {
  content: string;
}
