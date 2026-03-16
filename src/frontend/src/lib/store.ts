// ===== Online Voting System - localStorage State Management =====

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  voterId: string;
  role: "admin" | "voter";
  hasVoted: boolean;
  votedFor: string | null;
  registeredAt: string;
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  description: string;
}

export type Votes = Record<string, string>; // userId -> candidateId

const USERS_KEY = "ovs_users";
const CANDIDATES_KEY = "ovs_candidates";
const VOTES_KEY = "ovs_votes";
const CURRENT_USER_KEY = "ovs_current_user";

const DEFAULT_USERS: User[] = [
  {
    id: "admin-1",
    name: "Admin",
    email: "admin@voting.com",
    password: "rehan123",
    voterId: "ADMIN001",
    role: "admin",
    hasVoted: false,
    votedFor: null,
    registeredAt: new Date().toISOString(),
  },
];

const DEFAULT_CANDIDATES: Candidate[] = [
  {
    id: "c1",
    name: "Rahul Sharma",
    party: "Progressive Party",
    description:
      "Dedicated to education reform and youth empowerment. Committed to building a knowledge-based economy for our future generations.",
  },
  {
    id: "c2",
    name: "Priya Patel",
    party: "Development Alliance",
    description:
      "Champion of infrastructure modernisation and sustainable economic growth. Bringing global best practices to local governance.",
  },
  {
    id: "c3",
    name: "Amit Kumar",
    party: "People's Front",
    description:
      "Universal healthcare and social welfare advocate. Believes every citizen deserves dignity, opportunity, and a fair chance.",
  },
  {
    id: "c4",
    name: "Sunita Verma",
    party: "Green Future Party",
    description:
      "Environmental sustainability and clean energy pioneer. Driving the transition to a green economy that creates jobs.",
  },
];

const DEFAULT_VOTES: Votes = {};

// ===== Initialisation =====

export function initStore() {
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
  }
  if (!localStorage.getItem(CANDIDATES_KEY)) {
    localStorage.setItem(CANDIDATES_KEY, JSON.stringify(DEFAULT_CANDIDATES));
  }
  if (!localStorage.getItem(VOTES_KEY)) {
    localStorage.setItem(VOTES_KEY, JSON.stringify(DEFAULT_VOTES));
  }
}

// ===== Users =====

export function getUsers(): User[] {
  return JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]");
}

export function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function registerUser(
  data: Omit<User, "id" | "role" | "hasVoted" | "votedFor" | "registeredAt">,
): { success: boolean; error?: string } {
  const users = getUsers();
  if (users.find((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
    return { success: false, error: "Email already registered" };
  }
  if (
    users.find((u) => u.voterId.toUpperCase() === data.voterId.toUpperCase())
  ) {
    return { success: false, error: "Voter ID already registered" };
  }
  const newUser: User = {
    ...data,
    id: `voter-${Date.now()}`,
    role: "voter",
    hasVoted: false,
    votedFor: null,
    registeredAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsers(users);
  return { success: true };
}

// ===== Candidates =====

export function getCandidates(): Candidate[] {
  return JSON.parse(localStorage.getItem(CANDIDATES_KEY) ?? "[]");
}

export function saveCandidates(candidates: Candidate[]) {
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidates));
}

export function addCandidate(data: Omit<Candidate, "id">): Candidate {
  const candidates = getCandidates();
  const newCandidate: Candidate = { ...data, id: `c-${Date.now()}` };
  candidates.push(newCandidate);
  saveCandidates(candidates);
  return newCandidate;
}

export function deleteCandidate(id: string) {
  saveCandidates(getCandidates().filter((c) => c.id !== id));
  // Remove votes for this candidate
  const votes = getVotes();
  for (const [userId, candidateId] of Object.entries(votes)) {
    if (candidateId === id) {
      delete votes[userId];
      // Reset user hasVoted
      const users = getUsers();
      const user = users.find((u) => u.id === userId);
      if (user) {
        user.hasVoted = false;
        user.votedFor = null;
        saveUsers(users);
      }
    }
  }
  saveVotes(votes);
}

// ===== Votes =====

export function getVotes(): Votes {
  return JSON.parse(localStorage.getItem(VOTES_KEY) ?? "{}");
}

export function saveVotes(votes: Votes) {
  localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
}

export function castVote(
  userId: string,
  candidateId: string,
): { success: boolean; error?: string } {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) return { success: false, error: "User not found" };
  if (user.hasVoted) return { success: false, error: "You have already voted" };

  const votes = getVotes();
  votes[userId] = candidateId;
  saveVotes(votes);

  user.hasVoted = true;
  user.votedFor = candidateId;
  saveUsers(users);

  // Update sessionStorage current user
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    currentUser.hasVoted = true;
    currentUser.votedFor = candidateId;
    sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
  }

  return { success: true };
}

// ===== Results =====

export interface CandidateResult extends Candidate {
  votes: number;
  percentage: number;
  rank: number;
}

export function getResults(): CandidateResult[] {
  const candidates = getCandidates();
  const votes = getVotes();
  const totalVotes = Object.keys(votes).length;

  const results: CandidateResult[] = candidates.map((c) => {
    const voteCount = Object.values(votes).filter((v) => v === c.id).length;
    return {
      ...c,
      votes: voteCount,
      percentage: totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0,
      rank: 0,
    };
  });

  results.sort((a, b) => b.votes - a.votes);
  results.forEach((r, i) => {
    r.rank = i + 1;
  });

  return results;
}

export function getTotalVotes(): number {
  return Object.keys(getVotes()).length;
}

// ===== Session (current user) =====

export function getCurrentUser(): User | null {
  const raw = sessionStorage.getItem(CURRENT_USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function setCurrentUser(user: User) {
  sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function clearCurrentUser() {
  sessionStorage.removeItem(CURRENT_USER_KEY);
}

export function refreshCurrentUser(): User | null {
  const current = getCurrentUser();
  if (!current) return null;
  const fresh = getUsers().find((u) => u.id === current.id);
  if (fresh) {
    setCurrentUser(fresh);
    return fresh;
  }
  return current;
}
