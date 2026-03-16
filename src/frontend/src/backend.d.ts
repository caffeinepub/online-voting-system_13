import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Candidate {
    id: bigint;
    votes: bigint;
    name: string;
    photoUrl: string;
    party: string;
}
export interface UserProfile {
    voted: boolean;
    name: string;
    role: string;
    email: string;
    voterId: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCandidate(name: string, party: string, photoUrl: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    castVote(candidateId: bigint): Promise<void>;
    deleteCandidate(id: bigint): Promise<void>;
    editCandidate(id: bigint, name: string, party: string, photoUrl: string): Promise<void>;
    getAllCandidates(): Promise<Array<Candidate>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCandidate(id: bigint): Promise<Candidate | null>;
    getResults(): Promise<Array<Candidate>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserVotingStatus(userPrincipal: Principal): Promise<{
        voted: boolean;
        candidateId?: bigint;
    } | null>;
    getVoteCount(candidateId: bigint): Promise<bigint>;
    getWinner(): Promise<Candidate | null>;
    isCallerAdmin(): Promise<boolean>;
    login(email: string, password: string): Promise<string>;
    register(name: string, email: string, password: string, voterId: string, role: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
