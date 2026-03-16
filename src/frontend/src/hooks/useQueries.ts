import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Candidate, UserProfile } from "../backend.d";
import { useActor } from "./useActor";

// ─── Auth Queries ──────────────────────────────────────────────────────────

export function useGetCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Candidate Queries ─────────────────────────────────────────────────────

export function useGetAllCandidates() {
  const { actor, isFetching } = useActor();
  return useQuery<Candidate[]>({
    queryKey: ["candidates"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCandidates();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetResults() {
  const { actor, isFetching } = useActor();
  return useQuery<Candidate[]>({
    queryKey: ["results"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getResults();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useGetWinner() {
  const { actor, isFetching } = useActor();
  return useQuery<Candidate | null>({
    queryKey: ["winner"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getWinner();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useGetAllUsers() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile[]>({
    queryKey: ["allUsers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Mutations ─────────────────────────────────────────────────────────────

export function useRegister() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      name,
      email,
      password,
      voterId,
    }: {
      name: string;
      email: string;
      password: string;
      voterId: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.register(name, email, password, voterId, "user");
    },
  });
}

export function useLogin() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: { email: string; password: string }) => {
      if (!actor) throw new Error("Not connected");
      const token = await actor.login(email, password);
      localStorage.setItem("voting_token", token);
      const isAdmin = await actor.isCallerAdmin();
      localStorage.setItem("is_admin", String(isAdmin));
      return { isAdmin };
    },
  });
}

export function useCastVote() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (candidateId: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.castVote(candidateId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerProfile"] });
      qc.invalidateQueries({ queryKey: ["results"] });
      qc.invalidateQueries({ queryKey: ["winner"] });
      qc.invalidateQueries({ queryKey: ["candidates"] });
    },
  });
}

export function useAddCandidate() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      party,
      photoUrl,
    }: {
      name: string;
      party: string;
      photoUrl: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.addCandidate(name, party, photoUrl);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["candidates"] }),
  });
}

export function useEditCandidate() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      name,
      party,
      photoUrl,
    }: {
      id: bigint;
      name: string;
      party: string;
      photoUrl: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.editCandidate(id, name, party, photoUrl);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["candidates"] }),
  });
}

export function useDeleteCandidate() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteCandidate(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["candidates"] }),
  });
}
