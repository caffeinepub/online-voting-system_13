import Text "mo:core/Text";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Option "mo:core/Option";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Candidate
  type Candidate = {
    id : Nat;
    name : Text;
    party : Text;
    photoUrl : Text;
    votes : Nat;
  };

  module CandidateModule {
    public func compare(candidate1 : Candidate, candidate2 : Candidate) : Order.Order {
      Nat.compare(candidate1.id, candidate2.id);
    };
  };

  // User Profile (required by frontend)
  public type UserProfile = {
    name : Text;
    email : Text;
    voterId : Text;
    role : Text; // "voter" or "admin"
    voted : Bool;
  };

  // Internal User type with password hash
  type User = {
    principal : Principal;
    name : Text;
    email : Text;
    passwordHash : Text;
    voterId : Text;
    role : Text;
    voted : Bool;
  };

  // Session token (simplified - in production use proper token management)
  type Session = {
    principal : Principal;
    token : Text;
  };

  let candidates = Map.empty<Nat, Candidate>();
  let users = Map.empty<Principal, User>();
  let usersByEmail = Map.empty<Text, Principal>();
  let sessions = Map.empty<Text, Principal>();
  let votes = Map.empty<Principal, Nat>(); // voter -> candidateId
  var nextCandidateId : Nat = 1;
  var sessionCounter : Nat = 0;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Initialize with default admin user
  private func initDefaultAdmin() {
    let adminPrincipal = Principal.fromText("aaaaa-aa"); // Placeholder, will be set on first register
    // This will be properly initialized when the first admin registers
  };

  // Helper function to hash password (simplified - in production use proper hashing)
  private func hashPassword(password : Text) : Text {
    // In production, use proper cryptographic hashing
    password # "-hashed";
  };

  // Helper function to generate session token
  private func generateSessionToken(principal : Principal) : Text {
    sessionCounter += 1;
    principal.toText() # "-" # sessionCounter.toText();
  };

  // ===== USER MANAGEMENT =====

  public shared ({ caller }) func register(
    name : Text,
    email : Text,
    password : Text,
    voterId : Text,
    role : Text
  ) : async () {
    // Check if email already exists
    switch (usersByEmail.get(email)) {
      case (?_) { Runtime.trap("Email already registered") };
      case null {};
    };

    // Validate role
    if (role != "voter" and role != "admin") {
      Runtime.trap("Invalid role. Must be 'voter' or 'admin'");
    };

    // Only admins can create admin accounts (except for the first admin)
    if (role == "admin" and users.size() > 0) {
      if (not AccessControl.isAdmin(accessControlState, caller)) {
        Runtime.trap("Unauthorized: Only admins can create admin accounts");
      };
    };

    let user : User = {
      principal = caller;
      name;
      email;
      passwordHash = hashPassword(password);
      voterId;
      role;
      voted = false;
    };

    users.add(caller, user);
    usersByEmail.add(email, caller);

    // Assign role in access control system
    let accessRole = if (role == "admin") { #admin } else { #user };
    AccessControl.assignRole(accessControlState, caller, caller, accessRole);
  };

  public shared ({ caller }) func login(email : Text, password : Text) : async Text {
    let userPrincipal = switch (usersByEmail.get(email)) {
      case null { Runtime.trap("Invalid email or password") };
      case (?p) { p };
    };

    let user = switch (users.get(userPrincipal)) {
      case null { Runtime.trap("Invalid email or password") };
      case (?u) { u };
    };

    if (user.passwordHash != hashPassword(password)) {
      Runtime.trap("Invalid email or password");
    };

    let token = generateSessionToken(userPrincipal);
    sessions.add(token, userPrincipal);
    token;
  };

  // Required: Get current user profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (caller.isAnonymous()) {
      return null;
    };

    switch (users.get(caller)) {
      case null { null };
      case (?user) {
        ?{
          name = user.name;
          email = user.email;
          voterId = user.voterId;
          role = user.role;
          voted = user.voted;
        };
      };
    };
  };

  // Required: Save current user profile
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    let existingUser = switch (users.get(caller)) {
      case null { Runtime.trap("User not found") };
      case (?u) { u };
    };

    // Update user profile (keep password and voted status)
    let updatedUser : User = {
      principal = caller;
      name = profile.name;
      email = profile.email;
      passwordHash = existingUser.passwordHash;
      voterId = profile.voterId;
      role = profile.role;
      voted = existingUser.voted;
    };

    users.add(caller, updatedUser);
  };

  // Required: Get another user's profile (admin only or own profile)
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };

    switch (users.get(user)) {
      case null { null };
      case (?u) {
        ?{
          name = u.name;
          email = u.email;
          voterId = u.voterId;
          role = u.role;
          voted = u.voted;
        };
      };
    };
  };

  // ===== CANDIDATE MANAGEMENT (ADMIN ONLY) =====

  public shared ({ caller }) func addCandidate(name : Text, party : Text, photoUrl : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add candidates");
    };

    let candidate : Candidate = {
      id = nextCandidateId;
      name;
      party;
      photoUrl;
      votes = 0;
    };
    candidates.add(nextCandidateId, candidate);
    nextCandidateId += 1;
  };

  public shared ({ caller }) func editCandidate(id : Nat, name : Text, party : Text, photoUrl : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can edit candidates");
    };

    let candidate = switch (candidates.get(id)) {
      case null { Runtime.trap("Candidate does not exist") };
      case (?candidate) { candidate };
    };

    let updatedCandidate : Candidate = {
      id;
      name;
      party;
      photoUrl;
      votes = candidate.votes;
    };
    candidates.add(id, updatedCandidate);
  };

  public shared ({ caller }) func deleteCandidate(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete candidates");
    };

    if (not candidates.containsKey(id)) {
      Runtime.trap("Candidate does not exist");
    };
    candidates.remove(id);
  };

  public query func getAllCandidates() : async [Candidate] {
    // Public access - anyone can view candidates
    candidates.values().toArray().sort();
  };

  public query func getCandidate(id : Nat) : async ?Candidate {
    // Public access - anyone can view a candidate
    candidates.get(id);
  };

  // ===== VOTING =====

  public shared ({ caller }) func castVote(candidateId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only registered users can vote");
    };

    // Check if user exists
    let user = switch (users.get(caller)) {
      case null { Runtime.trap("User not found") };
      case (?u) { u };
    };

    // Check if user has already voted
    if (user.voted) {
      Runtime.trap("You have already voted");
    };

    // Check if candidate exists
    let candidate = switch (candidates.get(candidateId)) {
      case null { Runtime.trap("Candidate does not exist") };
      case (?c) { c };
    };

    // Record vote
    votes.add(caller, candidateId);

    // Update candidate vote count
    let updatedCandidate : Candidate = {
      id = candidate.id;
      name = candidate.name;
      party = candidate.party;
      photoUrl = candidate.photoUrl;
      votes = candidate.votes + 1;
    };
    candidates.add(candidateId, updatedCandidate);

    // Mark user as voted
    let updatedUser : User = {
      principal = user.principal;
      name = user.name;
      email = user.email;
      passwordHash = user.passwordHash;
      voterId = user.voterId;
      role = user.role;
      voted = true;
    };
    users.add(caller, updatedUser);
  };

  public query func getVoteCount(candidateId : Nat) : async Nat {
    // Public access - anyone can view vote counts
    switch (candidates.get(candidateId)) {
      case null { 0 };
      case (?candidate) { candidate.votes };
    };
  };

  // ===== RESULTS =====

  public query func getResults() : async [Candidate] {
    // Public access - anyone can view results
    candidates.values().toArray().sort();
  };

  public query func getWinner() : async ?Candidate {
    // Public access - anyone can view the winner
    var winner : ?Candidate = null;
    var maxVotes : Nat = 0;

    for (candidate in candidates.values()) {
      if (candidate.votes > maxVotes) {
        maxVotes := candidate.votes;
        winner := ?candidate;
      };
    };

    winner;
  };

  // ===== ADMIN FUNCTIONS =====

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };

    let userProfiles = users.values().toArray().map(
      func(user : User) : UserProfile {
        {
          name = user.name;
          email = user.email;
          voterId = user.voterId;
          role = user.role;
          voted = user.voted;
        };
      }
    );

    userProfiles;
  };

  public query ({ caller }) func getUserVotingStatus(userPrincipal : Principal) : async ?{ voted : Bool; candidateId : ?Nat } {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view user voting status");
    };

    switch (users.get(userPrincipal)) {
      case null { null };
      case (?user) {
        let candidateId = votes.get(userPrincipal);
        ?{ voted = user.voted; candidateId };
      };
    };
  };
};
