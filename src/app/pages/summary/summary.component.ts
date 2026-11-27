import { Component, OnInit } from '@angular/core';
import { VisitTrackerService } from '../../services/visit-tracker.service';
import { AuthService } from '../../services/auth.service';
import { UserVisitSummary, PageVisit } from '../../models/visit-log.model';
import { User, Role } from '../../models/user.model';

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.css']
})
export class SummaryComponent implements OnInit {
  userSummaries: UserVisitSummary[] = [];
  allVisits: PageVisit[] = [];
  allUsers: User[] = [];
  selectedUserSummary: UserVisitSummary | null = null;

  // Form model for creating a new visit record (CRUD - Create)
  newVisitUser: string = 'user1@localhost';
  newVisitPage: string = '/home';

  // Form model for creating a new user (CRUD - Create)
  showAddUserModal: boolean = false;
  newUserUsername: string = '';
  newUserPassword: string = '';
  newUserRole: Role = 'member';
  userFormError: string = '';

  // Success message toast
  actionMessage: string = '';

  constructor(
    private visitTracker: VisitTrackerService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.refreshData();
  }

  /**
   * Refreshes summary data, users, and visits from localStorage
   */
  refreshData(): void {
    this.userSummaries = this.visitTracker.getUserSummaries();
    this.allVisits = this.visitTracker.getAllVisits();
    this.allUsers = this.authService.getUsers();

    if (this.allUsers.length > 0 && !this.newVisitUser) {
      this.newVisitUser = this.allUsers[0].username;
    }

    // Keep selected user summary in sync if already selected
    if (this.selectedUserSummary) {
      const updated = this.userSummaries.find(
        s => s.username.toLowerCase() === this.selectedUserSummary!.username.toLowerCase()
      );
      this.selectedUserSummary = updated || null;
    }
  }

  viewUserVisits(summary: UserVisitSummary): void {
    this.selectedUserSummary = summary;
  }

  closeUserVisitsModal(): void {
    this.selectedUserSummary = null;
  }

  /**
   * CRUD: Create Page Visit in Local Storage
   */
  onCreateVisit(): void {
    if (!this.newVisitUser || !this.newVisitPage) {
      return;
    }

    const targetUser = this.allUsers.find(
      u => u.username.toLowerCase() === this.newVisitUser.toLowerCase()
    );
    const role = targetUser ? targetUser.role : 'member';

    this.visitTracker.addVisit({
      username: this.newVisitUser,
      role: role,
      page: this.newVisitPage,
      visitedAt: new Date().toISOString()
    });

    this.showFeedback(`Recorded visit to "${this.newVisitPage}" for ${this.newVisitUser}`);
    this.refreshData();
  }

  /**
   * CRUD: Delete Page Visit from Local Storage
   */
  onDeleteVisit(visitId: string): void {
    if (confirm('Are you sure you want to delete this visit record from local storage?')) {
      this.visitTracker.deleteVisit(visitId);
      this.showFeedback('Visit record successfully deleted from local storage.');
      this.refreshData();
    }
  }

  /**
   * CRUD: Clear All Visits for a specific user
   */
  onClearUserVisits(username: string): void {
    if (confirm(`Clear all tracked visits for ${username} from local storage?`)) {
      this.visitTracker.clearVisits(username);
      this.showFeedback(`Cleared visits for ${username}.`);
      this.refreshData();
    }
  }

  /**
   * CRUD: Clear ALL Visits in Local Storage
   */
  onClearAllVisits(): void {
    if (confirm('Are you sure you want to delete ALL page visits across all users from local storage?')) {
      this.visitTracker.clearVisits();
      this.showFeedback('All page visits cleared from local storage.');
      this.refreshData();
    }
  }

  /**
   * CRUD: Add New User to Local Storage
   */
  onAddUser(): void {
    this.userFormError = '';
    if (!this.newUserUsername.trim() || !this.newUserPassword.trim()) {
      this.userFormError = 'Username and password are required.';
      return;
    }

    const success = this.authService.createUser({
      username: this.newUserUsername.trim(),
      password: this.newUserPassword.trim(),
      role: this.newUserRole
    });

    if (!success) {
      this.userFormError = 'A user with this username already exists.';
      return;
    }

    this.showFeedback(`User ${this.newUserUsername} created in local storage.`);
    this.newUserUsername = '';
    this.newUserPassword = '';
    this.newUserRole = 'member';
    this.showAddUserModal = false;
    this.refreshData();
  }

  /**
   * CRUD: Delete User from Local Storage
   */
  onDeleteUser(username: string): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser?.username.toLowerCase() === username.toLowerCase()) {
      alert('You cannot delete your own currently logged in account.');
      return;
    }

    if (confirm(`Delete user "${username}" from local storage? Associated visits will also be removed.`)) {
      this.authService.deleteUser(username);
      this.visitTracker.clearVisits(username);
      this.showFeedback(`User ${username} and their visit records removed from local storage.`);
      this.refreshData();
    }
  }

  /**
   * Reset data to initial requirements
   */
  onResetDefaultData(): void {
    if (confirm('Reset users and local storage to default assignment specifications?')) {
      this.authService.resetUsersToDefault();
      this.visitTracker.clearVisits();
      this.showFeedback('Reset to default assignment credentials in local storage.');
      this.refreshData();
    }
  }

  private showFeedback(msg: string): void {
    this.actionMessage = msg;
    setTimeout(() => {
      this.actionMessage = '';
    }, 4000);
  }
}
