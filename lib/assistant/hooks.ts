// lib/assistant/hooks.ts
// The assistant (backend /api/assistant): whether it's on, the user's conversations, and
// reading a turn's answer as it streams (server-sent events).
'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, apiStream } from '@/lib/api/client';
import { queryKeys } from '@/lib/query/keys';

export type AssistantUsage = {
  month: string;
  used: number;
  limit: number;
  /** Today's share (older servers: missing). */
  today?: { used: number; limit: number };
  plan: string;
};

export type AssistantStatus = { enabled: boolean; usage: AssistantUsage };

/** A change waiting for the user's confirmation (the card). */
export type ActionCard = {
  id: string;
  method: string;
  path: string;
  title: string;
  details: string[];
};

export type ActionStatus = 'pending' | 'done' | 'declined' | 'failed';

/** One thing shown in the conversation. */
export type AssistantItem =
  | { kind: 'user'; text: string }
  | { kind: 'assistant'; text: string }
  | (ActionCard & { kind: 'action'; status: ActionStatus; message?: string });

export type ConversationSummary = { id: string; title: string; updatedAt: string };

export type Conversation = {
  id: string;
  title: string;
  items: AssistantItem[];
  /** The changes waiting for confirmation, if the last turn stopped on them. */
  pending: ActionCard[] | null;
};

/** What the server streams while a turn runs. */
export type AssistantEvent =
  | { type: 'conversation'; id: string; title: string }
  | { type: 'step' }
  | { type: 'text'; delta: string }
  | { type: 'retry' }
  | { type: 'lookup'; path: string }
  /** The free model's per-minute quota is used up: the answer goes on in this many seconds. */
  | { type: 'wait'; seconds: number }
  | { type: 'confirm'; actions: ActionCard[] }
  | { type: 'action'; id: string; title: string; outcome: Exclude<ActionStatus, 'pending'>; message?: string }
  | { type: 'error'; code: string; message: string }
  | { type: 'done'; usage: AssistantUsage | null };

export function useAssistantStatus() {
  return useQuery({
    queryKey: queryKeys.assistant.status,
    queryFn: () => api<AssistantStatus>('/api/assistant/status'),
    staleTime: 60_000,
    // A server without the assistant (or an older one) just hides it.
    retry: false,
  });
}

export function useConversations(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.assistant.conversations,
    queryFn: async () => (await api<{ conversations: ConversationSummary[] }>('/api/assistant/conversations')).conversations,
    enabled,
  });
}

export async function fetchConversation(id: string) {
  return (await api<{ conversation: Conversation }>(`/api/assistant/conversations/${id}`)).conversation;
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/api/assistant/conversations/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.assistant.conversations }),
  });
}

/** Sends a message (a new conversation when there is no id yet) and yields the answer's events. */
export function sendMessage(conversationId: string | null, text: string, page?: string) {
  const path = conversationId ? `/api/assistant/conversations/${conversationId}/messages` : '/api/assistant/conversations';
  return readEvents(apiStream(path, { text, ...(page ? { page } : {}) }));
}

/** Confirms or cancels the waiting changes, then yields the rest of the answer. */
export function decide(conversationId: string, approve: boolean) {
  return readEvents(apiStream(`/api/assistant/conversations/${conversationId}/decision`, { approve }));
}

async function* readEvents(response: Promise<Response>): AsyncGenerator<AssistantEvent> {
  const res = await response;
  if (!res.body) return;
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    let end = buffer.indexOf('\n\n');
    while (end >= 0) {
      const chunk = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      // Lines starting with ":" are keep-alive pings.
      const data = chunk
        .split('\n')
        .filter((line) => line.startsWith('data: '))
        .map((line) => line.slice(6))
        .join('\n');
      if (data) yield JSON.parse(data) as AssistantEvent;
      end = buffer.indexOf('\n\n');
    }
  }
}
