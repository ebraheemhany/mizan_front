// lib/team/hooks.ts
// Team management (owner only) and invite links, on top of the backend's
// /api/users and /api/invitations endpoints.
'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, api, type Role } from '@/lib/api/client';
import type { InvitableRole, Permission } from '@/lib/auth/permissions';
import { queryKeys } from '@/lib/query/keys';

export type TeamMember = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  /** The owner's own role, while role = custom. */
  customRole: { id: string; name: string } | null;
  createdAt: string;
};

/** One of the owner's own roles: a name and what it may do. */
export type CustomRole = {
  id: string;
  name: string;
  permissions: Permission[];
  members: number;
  pendingInvitations: number;
  createdAt: string;
};

/** A built-in role, or "custom" with the owner's role id. */
export type RoleChoice = { role: InvitableRole; customRoleId?: string };

export type PendingInvitation = {
  id: string;
  email: string;
  name: string;
  role: InvitableRole;
  customRole: { id: string; name: string } | null;
  expiresAt: string;
  createdAt: string;
  invitedBy: { id: string; fullName: string } | null;
};

export type InvitationPreview = {
  email: string;
  name: string;
  role: InvitableRole;
  customRole: { name: string } | null;
  expiresAt: string;
  company: { name: string };
};

// ---------------------------------------------------------------------------
// Owner: team and pending invites
// ---------------------------------------------------------------------------

export function useTeamMembers(enabled = true) {
  return useQuery({
    queryKey: queryKeys.team.members,
    queryFn: async () => (await api<{ users: TeamMember[] }>('/api/users')).users,
    enabled,
  });
}

export function usePendingInvitations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.team.invitations,
    queryFn: async () => (await api<{ invitations: PendingInvitation[] }>('/api/invitations')).invitations,
    enabled,
  });
}

export function useInviteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RoleChoice & { name: string; email: string; locale: 'ar' | 'en' }) =>
      // emailSent: false when the invitation email couldn't go (the link can still be copied).
      api<{ invitation: PendingInvitation; inviteUrl: string; emailSent: boolean }>('/api/invitations', {
        method: 'POST',
        body: input,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.invitations });
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.roles });
      // Pending invitations take a seat of the plan.
      void queryClient.invalidateQueries({ queryKey: queryKeys.billing.all });
    },
  });
}

export function useRevokeInvitationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/invitations/${id}`, { method: 'DELETE' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.team.invitations }),
  });
}

export function useChangeRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...choice }: RoleChoice & { id: string }) =>
      api<{ user: TeamMember }>(`/api/users/${id}`, { method: 'PATCH', body: choice }),
    // Show the new role right away, without refetching the list.
    onSuccess: ({ user }) => {
      queryClient.setQueryData<TeamMember[]>(queryKeys.team.members, (list) =>
        list?.map((member) => (member.id === user.id ? user : member)),
      );
      // The roles' member counts.
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.roles });
    },
  });
}

export function useRemoveMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/users/${id}`, { method: 'DELETE' }),
    onSuccess: (_data, id) =>
      queryClient.setQueryData<TeamMember[]>(queryKeys.team.members, (list) =>
        list?.filter((member) => member.id !== id),
      ),
  });
}

// ---------------------------------------------------------------------------
// Owner: the company's own roles
// ---------------------------------------------------------------------------

export function useCustomRoles(enabled = true) {
  return useQuery({
    queryKey: queryKeys.team.roles,
    queryFn: async () => (await api<{ roles: CustomRole[] }>('/api/roles')).roles,
    enabled,
  });
}

/** Creates a role, or changes one (with its id). */
export function useSaveRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id?: string; name: string; permissions: Permission[] }) =>
      id
        ? api<{ role: CustomRole }>(`/api/roles/${id}`, { method: 'PATCH', body: input })
        : api<{ role: CustomRole }>('/api/roles', { method: 'POST', body: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.roles });
      // Members and invitations show the role's (new) name.
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.members });
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.invitations });
    },
  });
}

/** Only a role nobody has can go (409 ROLE_IN_USE otherwise). */
export function useDeleteRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/roles/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.team.roles }),
  });
}

// ---------------------------------------------------------------------------
// Public: the invited person (no account yet)
// ---------------------------------------------------------------------------

export function useInvitationPreview(token: string) {
  return useQuery({
    queryKey: queryKeys.invitationPreview(token),
    queryFn: async () =>
      (
        await api<{ invitation: InvitationPreview }>('/api/invitations/preview', {
          method: 'POST',
          auth: false,
          body: { token },
        })
      ).invitation,
    // An invalid or used link stays invalid: no point retrying it.
    retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status < 500 && error.status > 0),
    staleTime: Infinity,
  });
}

export function useAcceptInvitationMutation() {
  return useMutation({
    mutationFn: (input: { token: string; password: string; fullName?: string; locale: 'ar' | 'en' }) =>
      api('/api/invitations/accept', { method: 'POST', auth: false, body: input }),
  });
}
