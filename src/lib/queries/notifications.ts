import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { nextPageNumber } from "@/lib/queries/products";

export type Notification = components["schemas"]["Notification"];
export type NotificationType = components["schemas"]["NotificationTypeEnum"];

export const notificationsQueryKey = ["notifications"] as const;

const unreadCountPollMs = 30_000;

export function useUnreadNotificationCount() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: [...notificationsQueryKey, "unread-count"],
    queryFn: () => unwrap(api.GET("/api/notifications/unread-count/")),
    enabled: isAuthenticated,
    refetchInterval: unreadCountPollMs,
    refetchIntervalInBackground: false,
  });
}

export function useNotifications(onlyUnread: boolean) {
  const isAuthenticated = useIsAuthenticated();

  return useInfiniteQuery({
    queryKey: [...notificationsQueryKey, "list", onlyUnread ? "unread" : "all"],
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET("/api/notifications/", {
          params: {
            query: {
              page: pageParam,
              is_read: onlyUnread ? "false" : undefined,
            },
          },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
    enabled: isAuthenticated,
  });
}

function useRefreshNotifications() {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({ queryKey: notificationsQueryKey });
}

export function useMarkNotificationRead() {
  const refreshNotifications = useRefreshNotifications();

  return useMutation({
    mutationFn: (id: number) =>
      unwrap(
        api.PATCH("/api/notifications/{id}/", {
          params: { path: { id } },
          body: { is_read: true },
        }),
      ),
    onSuccess: refreshNotifications,
  });
}

export function useMarkAllNotificationsRead() {
  const refreshNotifications = useRefreshNotifications();

  return useMutation({
    mutationFn: () => unwrap(api.POST("/api/notifications/mark-all-read/")),
    onSuccess: refreshNotifications,
  });
}
