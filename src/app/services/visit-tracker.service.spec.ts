import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { VisitTrackerService } from './visit-tracker.service';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';

describe('VisitTrackerService', () => {
  let tracker: VisitTrackerService;
  let authService: AuthService;
  let mockRouter: any;

  beforeEach(() => {
    localStorage.clear();
    mockRouter = {
      navigate: jasmine.createSpy('navigate')
    };

    TestBed.configureTestingModule({
      providers: [
        VisitTrackerService,
        AuthService,
        StorageService,
        { provide: Router, useValue: mockRouter }
      ]
    });

    tracker = TestBed.inject(VisitTrackerService);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should track page visits for a user with role "member"', () => {
    // Login as member
    authService.login('user1@localhost', 'user1@12345678');

    const recorded = tracker.trackVisit('/home');
    expect(recorded).not.toBeNull();
    expect(recorded?.username).toBe('user1@localhost');
    expect(recorded?.page).toBe('/home');
    expect(recorded?.visitedAt).toBeDefined();

    const allVisits = tracker.getAllVisits();
    expect(allVisits.length).toBe(1);
    expect(allVisits[0].username).toBe('user1@localhost');
  });

  it('should NOT track page visits for a user with role "admin"', () => {
    // Login as admin
    authService.login('admin1@localhost', 'admin1@87651234');

    const recorded = tracker.trackVisit('/home');
    expect(recorded).toBeNull();
    expect(tracker.getAllVisits().length).toBe(0);
  });

  it('should generate summary listing count and visit times for every user', () => {
    authService.login('user1@localhost', 'user1@12345678');
    tracker.trackVisit('/home');
    tracker.trackVisit('/home');

    authService.login('user2@localhost', 'user2@12345678');
    tracker.trackVisit('/home');

    const summaries = tracker.getUserSummaries();
    expect(summaries.length).toBe(3); // user1, user2, admin1

    const user1Summary = summaries.find(s => s.username === 'user1@localhost');
    expect(user1Summary?.totalVisits).toBe(2);
    expect(user1Summary?.visitDetails.length).toBe(2);
    expect(user1Summary?.lastVisitTime).toBeDefined();

    const user2Summary = summaries.find(s => s.username === 'user2@localhost');
    expect(user2Summary?.totalVisits).toBe(1);

    const adminSummary = summaries.find(s => s.username === 'admin1@localhost');
    expect(adminSummary?.totalVisits).toBe(0);
  });

  it('should support CRUD operations on visits in localStorage', () => {
    authService.login('user1@localhost', 'user1@12345678');
    const visit1 = tracker.trackVisit('/home');
    const visit2 = tracker.trackVisit('/home');

    expect(tracker.getAllVisits().length).toBe(2);

    // Delete one
    if (visit1) {
      tracker.deleteVisit(visit1.id);
      expect(tracker.getAllVisits().length).toBe(1);
    }

    // Clear all
    tracker.clearVisits();
    expect(tracker.getAllVisits().length).toBe(0);
  });
});
