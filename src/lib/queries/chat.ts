import type { InfiniteData } from "@tanstack/react-query";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { z } from "zod";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { ApiError, unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { nextPageNumber } from "@/lib/queries/listings";
import { notificationsQueryKey } from "@/lib/queries/notifications";

export type Conversation = components["schemas"]["Conversation"];
export type Message = components["schemas"]["Message"];
type MessagePage = components["schemas"]["PaginatedMessageList"];
export type MessageHistory = InfiniteData<MessagePage, number>;

export const chatsQueryKey = ["chats"] as const;

const inboxPollMs = 15_000;
const messagePollMs = 4_000;

function messagesQueryKey(conversationId: number) {
  return [...chatsQueryKey, conversationId, "messages"] as const;
}

export function withNewerMessages(
  history: MessageHistory | undefined,
  newerFirst: Message[],
): MessageHistory | undefined {
  const [firstPage, ...olderPages] = history?.pages ?? [];

  if (!history || !firstPage) {
    return history;
  }

  const knownIds = new Set(firstPage.results.map(({ id }) => id));
  const unseen = newerFirst.filter(({ id }) => !knownIds.has(id));

  if (unseen.length === 0) {
    return history;
  }

  return {
    ...history,
    pages: [
      {
        ...firstPage,
        count: firstPage.count + unseen.length,
        results: [...unseen, ...firstPage.results],
      },
      ...olderPages,
    ],
  };
}

function withOthersMessagesRead(history: MessageHistory | undefined) {
  if (!history) {
    return history;
  }

  return {
    ...history,
    pages: history.pages.map((page) => ({
      ...page,
      results: page.results.map((message) =>
        message.is_mine ? message : { ...message, is_read: true },
      ),
    })),
  };
}

export function useConversations() {
  const isAuthenticated = useIsAuthenticated();

  return useInfiniteQuery({
    queryKey: [...chatsQueryKey, "inbox"],
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET("/api/conversations/", {
          params: { query: { page: pageParam } },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
    enabled: isAuthenticated,
    refetchInterval: inboxPollMs,
  });
}

export function useConversation(id: number) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: [...chatsQueryKey, id, "details"],
    queryFn: () =>
      unwrap(api.GET("/api/conversations/{id}/", { params: { path: { id } } })),
    enabled: isAuthenticated,
  });
}

export function useMessageHistory(conversationId: number) {
  const isAuthenticated = useIsAuthenticated();

  return useInfiniteQuery({
    queryKey: messagesQueryKey(conversationId),
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET("/api/conversations/{conversation_pk}/messages/", {
          params: {
            path: { conversation_pk: conversationId },
            query: { page: pageParam },
          },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
    enabled: isAuthenticated,
  });
}

export function useNewMessagePolling(
  conversationId: number,
  newestId: number | undefined,
) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [...messagesQueryKey(conversationId), "after", newestId],
    queryFn: async () => {
      const page = await unwrap(
        api.GET("/api/conversations/{conversation_pk}/messages/", {
          params: {
            path: { conversation_pk: conversationId },
            query: { after: newestId },
          },
        }),
      );

      if (page.results.length > 0) {
        queryClient.setQueryData<MessageHistory>(
          messagesQueryKey(conversationId),
          (history) => withNewerMessages(history, page.results),
        );
        await queryClient.invalidateQueries({
          queryKey: [...chatsQueryKey, "inbox"],
        });
      }

      return page.results.length;
    },
    enabled: newestId !== undefined,
    refetchInterval: messagePollMs,
    refetchIntervalInBackground: false,
    gcTime: 0,
  });
}

export function useSendMessage(conversationId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: string) =>
      unwrap(
        api.POST("/api/conversations/{conversation_pk}/messages/", {
          params: { path: { conversation_pk: conversationId } },
          body: { body },
        }),
      ),
    onSuccess: async (message) => {
      queryClient.setQueryData<MessageHistory>(
        messagesQueryKey(conversationId),
        (history) => withNewerMessages(history, [message]),
      );
      await queryClient.invalidateQueries({
        queryKey: [...chatsQueryKey, "inbox"],
      });
    },
  });
}

export function useMarkConversationRead(conversationId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      unwrap(
        api.POST("/api/conversations/{conversation_pk}/read/", {
          params: { path: { conversation_pk: conversationId } },
        }),
      ),
    onSuccess: () => {
      queryClient.setQueryData<MessageHistory>(
        messagesQueryKey(conversationId),
        withOthersMessagesRead,
      );
      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...chatsQueryKey, "inbox"],
        }),
        queryClient.invalidateQueries({ queryKey: notificationsQueryKey }),
      ]);
    },
  });
}

const startedConversationSchema = z.object({ id: z.number() });

export function useStartConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      listingId,
      body,
    }: {
      listingId: number;
      body: string;
    }) => {
      const { data, error, response } = await api.POST("/api/conversations/", {
        body: { listing: listingId, body },
      });

      if (!response.ok) {
        throw new ApiError(response.status, error);
      }

      return startedConversationSchema.parse(data);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...chatsQueryKey, "inbox"] }),
  });
}
