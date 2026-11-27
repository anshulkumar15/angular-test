export interface PageVisit {
  id: string;
  username: string;
  role: string;
  page: string;
  visitedAt: string; // ISO 8601 string
}

export interface UserVisitSummary {
  username: string;
  role: string;
  totalVisits: number;
  lastVisitTime?: string;
  visitDetails: PageVisit[];
}
