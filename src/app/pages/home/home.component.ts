import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { VisitTrackerService } from '../../services/visit-tracker.service';
import { User } from '../../models/user.model';
import { PageVisit } from '../../models/visit-log.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  currentUser: User | null = null;
  memberVisits: PageVisit[] = [];
  lastRecordedVisit: PageVisit | null = null;

  constructor(
    public authService: AuthService,
    private visitTracker: VisitTrackerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();

    // Problem statement requirement:
    // "Design a service which keeps track of page visits by a user with role 'member'."
    // If current user is a member, record the page visit upon visiting /home
    if (this.currentUser && this.currentUser.role === 'member') {
      this.lastRecordedVisit = this.visitTracker.trackVisit('/home');
      this.loadMemberVisits();
    }
  }

  loadMemberVisits(): void {
    if (this.currentUser) {
      this.memberVisits = this.visitTracker.getVisitsByUser(this.currentUser.username);
    }
  }

  recordAnotherVisit(): void {
    if (this.currentUser && this.currentUser.role === 'member') {
      this.lastRecordedVisit = this.visitTracker.trackVisit('/home');
      this.loadMemberVisits();
    }
  }

  goToSummary(): void {
    this.router.navigate(['/summary']);
  }
}
