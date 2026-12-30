export type DeliverableStatus = "In Review" | "Changes Requested" | "Approved";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export interface Agency {
  id: string;
  name: string;
  slug: string;
}

export interface ClientAccount {
  id: string;
  agencyId?: string;
  name: string;
  contactName: string;
  contactEmail: string;
  includedRounds: number;
  createdAt?: string;
}

export interface DeliverableVersion {
  id: string;
  versionNumber: number;
  imageUrl: string;
  releaseNote: string;
  createdAt: string;
  pins:number
}

export interface Deliverable {
  id: string;
  agencyId?: string;
  clientId?: string;
  clientName: string;
  title: string;
  status: DeliverableStatus;
  currentRound: number;
  maxRounds: number;
  imageUrl: string;
  versions?: DeliverableVersion[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityItem {
  id: string;
  agencyId?: string;
  deliverableId?: string;
  message: string;
  actorName: string;
  createdAt: string;
}

// --- API Request Payloads ---

export interface CreateClientPayload {
  name: string;
  contactName: string;
  contactEmail: string;
  includedRounds: number;
}

export interface CreateDeliverablePayload {
  title: string;
  clientName: string;
  imageUrl: string;
  releaseNote: string;
  maxRounds: number;
}

export interface UploadVersionPayload {
  imageUrl: string;
  releaseNote: string;
}

export interface RegisterPayload {
  agencyName: string;
  fullName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

// --- API Responses ---

export interface AuthResponse {
  user: User;
  agency: Agency;
  clients: ClientAccount[];
  token?: string;
}