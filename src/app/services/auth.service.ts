import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, Role } from '../models/user.model';
import { StorageService } from './storage.service';

const USERS_STORAGE_KEY = 'app_users';
const CURRENT_USER_STORAGE_KEY = 'app_current_user';

export const INITIAL_USERS: User[] = [
  {
    id: '1',
    username: 'user1@localhost',
    password: 'user1@12345678',
    role: 'member'
  },
  {
    id: '2',
    username: 'user2@localhost',
    password: 'user2@12345678',
    role: 'member'
  },
  {
    id: '3',
    username: 'admin1@localhost',
    password: 'admin1@87651234',
    role: 'admin'
  }
];

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  constructor(
    private storage: StorageService,
    private router: Router
  ) {
    this.initUsers();
    const storedUser = this.storage.getItem<User>(CURRENT_USER_STORAGE_KEY);
    this.currentUserSubject = new BehaviorSubject<User | null>(storedUser);
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  /**
   * Initializes users in localStorage with the required initial credentials
   * if not already present.
   */
  private initUsers(): void {
    const existingUsers = this.storage.getItem<User[]>(USERS_STORAGE_KEY);
    if (!existingUsers || existingUsers.length === 0) {
      this.storage.setItem(USERS_STORAGE_KEY, INITIAL_USERS);
    }
  }

  /**
   * Retrieves all users from localStorage (CRUD: Read)
   */
  getUsers(): User[] {
    return this.storage.getItem<User[]>(USERS_STORAGE_KEY) || [];
  }

  /**
   * Creates a new user in localStorage (CRUD: Create)
   */
  createUser(user: User): boolean {
    const users = this.getUsers();
    if (users.some(u => u.username.toLowerCase() === user.username.toLowerCase())) {
      return false; // User already exists
    }
    const newUser: User = {
      ...user,
      id: user.id || Date.now().toString()
    };
    users.push(newUser);
    this.storage.setItem(USERS_STORAGE_KEY, users);
    return true;
  }

  /**
   * Updates an existing user in localStorage (CRUD: Update)
   */
  updateUser(username: string, updatedFields: Partial<User>): boolean {
    const users = this.getUsers();
    const index = users.findIndex(u => u.username.toLowerCase() === username.toLowerCase());
    if (index === -1) {
      return false;
    }
    users[index] = { ...users[index], ...updatedFields };
    this.storage.setItem(USERS_STORAGE_KEY, users);

    // If updating currently logged in user, refresh session
    const current = this.getCurrentUser();
    if (current && current.username.toLowerCase() === username.toLowerCase()) {
      const updatedCurrent = { ...current, ...updatedFields };
      delete updatedCurrent.password;
      this.storage.setItem(CURRENT_USER_STORAGE_KEY, updatedCurrent);
      this.currentUserSubject.next(updatedCurrent);
    }
    return true;
  }

  /**
   * Deletes a user from localStorage (CRUD: Delete)
   */
  deleteUser(username: string): boolean {
    const users = this.getUsers();
    const filtered = users.filter(u => u.username.toLowerCase() !== username.toLowerCase());
    if (filtered.length === users.length) {
      return false;
    }
    this.storage.setItem(USERS_STORAGE_KEY, filtered);

    // If currently logged in user was deleted, logout
    const current = this.getCurrentUser();
    if (current && current.username.toLowerCase() === username.toLowerCase()) {
      this.logout();
    }
    return true;
  }

  /**
   * Resets users to initial default credentials
   */
  resetUsersToDefault(): void {
    this.storage.setItem(USERS_STORAGE_KEY, INITIAL_USERS);
  }

  /**
   * Authenticates user against credentials in localStorage
   * On success: stores session in localStorage, updates subject, and redirects to /home
   */
  login(username: string, password: string): { success: boolean; message?: string } {
    const users = this.getUsers();
    const foundUser = users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );

    if (!foundUser) {
      return { success: false, message: 'Invalid username or password' };
    }

    // Do not store plain text password in current user session object
    const sessionUser: User = {
      id: foundUser.id,
      username: foundUser.username,
      role: foundUser.role
    };

    this.storage.setItem(CURRENT_USER_STORAGE_KEY, sessionUser);
    this.currentUserSubject.next(sessionUser);

    // Redirect to home page after successful authentication as per requirement
    this.router.navigate(['/home']);
    return { success: true };
  }

  /**
   * Logs out user, removes session, and redirects to /login
   */
  logout(): void {
    this.storage.removeItem(CURRENT_USER_STORAGE_KEY);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  /**
   * Returns current authenticated user snapshot
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Checks if a user is currently authenticated
   */
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  /**
   * Checks if current user has a specific role
   */
  hasRole(role: Role): boolean {
    const user = this.getCurrentUser();
    return !!user && user.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  isMember(): boolean {
    return this.hasRole('member');
  }
}
