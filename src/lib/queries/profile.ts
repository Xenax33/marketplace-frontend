import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import { publicApi } from "@/lib/api/public-client";
import type { components } from "@/lib/api/schema";

export type MyProfile = components["schemas"]["MyProfile"];
export type ProfileChanges = components["schemas"]["PatchedMyProfileRequest"];

export const myProfileQueryKey = ["profile", "me"] as const;

export function useMyProfile() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: myProfileQueryKey,
    queryFn: () => unwrap(api.GET("/api/users/me/")),
    enabled: isAuthenticated,
  });
}

export function usePublicProfile(username: string) {
  return useQuery({
    queryKey: ["profile", "public", username],
    queryFn: () =>
      unwrap(
        publicApi.GET("/api/users/{username}/", {
          params: { path: { username } },
        }),
      ),
  });
}

function useSaveProfileResult() {
  const queryClient = useQueryClient();

  return (profile: MyProfile) => {
    queryClient.setQueryData(myProfileQueryKey, profile);
  };
}

export function useUpdateProfile() {
  const saveResult = useSaveProfileResult();

  return useMutation({
    mutationFn: (changes: Omit<ProfileChanges, "avatar">) =>
      unwrap(api.PATCH("/api/users/me/", { body: changes })),
    onSuccess: saveResult,
  });
}

export function useUploadAvatar() {
  const saveResult = useSaveProfileResult();

  return useMutation({
    mutationFn: (avatar: File) =>
      unwrap(
        api.PATCH("/api/users/me/", {
          body: {},
          bodySerializer: () => {
            const formData = new FormData();
            formData.append("avatar", avatar);
            return formData;
          },
        }),
      ),
    onSuccess: saveResult,
  });
}

export function useRemoveAvatar() {
  const saveResult = useSaveProfileResult();

  return useMutation({
    mutationFn: () =>
      unwrap(api.PATCH("/api/users/me/", { body: { avatar: null } })),
    onSuccess: saveResult,
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: () => unwrap(api.DELETE("/api/users/me/")),
  });
}
