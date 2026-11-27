import { Injectable } from '@angular/core';
import { PageVisit, UserVisitSummary } from '../models/visit-log.model';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';

const VISITS_STORAGE_KEY = 'app_page_visits';

@Injectable({
  providedIn: 'root'
})
export class VisitTrackerService {
  constructor(
    private authService: AuthService,
    private storage: StorageService
  ) {}

  /**
   * Tracks a page visit ONLY if the current authenticated user has role 'member',
   * as required by the problem statement:
   * "Design a service which keeps track of page visits by a user with role 'member'."
   */
  trackVisit(page: string): PageVisit | null {
    const currentUser = this.authService.getCurrentUser();

    // Only track if user is authenticated and has role 'member'
    if (!currentUser || currentUser.role !== 'member') {
      return null;
    }

    const newVisit: PageVisit = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 7)}`,
      username: currentUser.username,
      role: currentUser.role,
      page: page,
      visitedAt: new Date().toISOString()
    };

    const visits = this.getAllVisits();
    visits.push(newVisit);
    this.storage.setItem(VISITS_STORAGE_KEY, visits);

    return newVisit;
  }

  /**
   * CRUD: Read all visits
   */
  getAllVisits(): PageVisit[] {
    return this.storage.getItem<PageVisit[]>(VISITS_STORAGE_KEY) || [];
  }

  /**
   * CRUD: Read visits for a specific user
   */
  getVisitsByUser(username: string): PageVisit[] {
    return this.getAllVisits().filter(
      v => v.username.toLowerCase() === username.toLowerCase()
    );
  }

  /**
   * CRUD: Create a visit directly
   */
  addVisit(visit: Omit<PageVisit, 'id'>): PageVisit {
    const newVisit: PageVisit = {
      ...visit,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 7)}`
    };
    const visits = this.getAllVisits();
    visits.push(newVisit);
    this.storage.setItem(VISITS_STORAGE_KEY, visits);
    return newVisit;
  }

  /**
   * CRUD: Delete a specific visit log entry
   */
  deleteVisit(id: string): boolean {
    const visits = this.getAllVisits();
    const filtered = visits.filter(v => v.id !== id);
    if (filtered.length === visits.length) {
      return false;
    }
    this.storage.setItem(VISITS_STORAGE_KEY, filtered);
    return true;
  }

  /**
   * CRUD: Clear all visits or visits for a specific user
   */
  clearVisits(username?: string): void {
    if (username) {
      const visits = this.getAllVisits().filter(
        v => v.username.toLowerCase() !== username.toLowerCase()
      );
      this.storage.setItem(VISITS_STORAGE_KEY, visits);
    } else {
      this.storage.setItem(VISITS_STORAGE_KEY, []);
    }
  }

  /**
   * Generates aggregated summary for every user with count and timestamps.
   * Requirement: "Summary page should list the count and time of page visit for every user."
   */
  getUserSummaries(): UserVisitSummary[] {
    const allUsers = this.authService.getUsers();
    const allVisits = this.getAllVisits();

    return allUsers.map(user => {
      const userVisits = allVisits
        .filter(v => v.username.toLowerCase() === user.username.toLowerCase())
        .sort((a, b) => new Date(b.visitedAt).getTime() - new Date(a.visitedAt).getTime());

      return {
        username: user.username,
        role: user.role,
        totalVisits: userVisits.length,
        lastVisitTime: userVisits.length > 0 ? userVisits[0].visitedAt : undefined,
        visitDetails: userVisits
      };
    });
  }
}
