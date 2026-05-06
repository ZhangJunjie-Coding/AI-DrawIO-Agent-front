import { API_CONFIG } from "@/config/api-config";
import { 
  Response, 
  AgentConfig, 
  CreateSessionRequest, 
  CreateSessionResponse, 
  ChatRequest, 
  ChatResponse 
} from "@/types/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_CONFIG.BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }

  const data: Response<T> = await res.json();
  if (data.code !== "0000") {
    throw new Error(data.info || "Unknown error");
  }

  return data.data;
}

export const agentApi = {
  queryAgentList: () => 
    request<AgentConfig[]>(API_CONFIG.ENDPOINTS.QUERY_AGENT_LIST, { method: "GET" }),

  createSession: (params: CreateSessionRequest) => 
    request<CreateSessionResponse>(API_CONFIG.ENDPOINTS.CREATE_SESSION, {
      method: "POST",
      body: JSON.stringify(params),
    }),

  chat: (params: ChatRequest) => 
    request<ChatResponse>(API_CONFIG.ENDPOINTS.CHAT, {
      method: "POST",
      body: JSON.stringify(params),
    }),
};
