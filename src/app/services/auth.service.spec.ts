import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService, INITIAL_USERS } from './auth.service';
import { StorageService } from './storage.service';

describe('AuthService', () => {
  let service: AuthService;
  let storage: StorageService;
  let mockRouter: any;

  beforeEach(() => {
    localStorage.clear();
    mockRouter = {
      navigate: jasmine.createSpy('navigate')
    };

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        StorageService,
        { provide: Router, useValue: mockRouter }
      ]
    });

    service = TestBed.inject(AuthService);
    storage = TestBed.inject(StorageService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with the 3 required users in localStorage', () => {
    const users = service.getUsers();
    expect(users.length).toBe(3);
    expect(users.find(u => u.username === 'user1@localhost')?.role).toBe('member');
    expect(users.find(u => u.username === 'user2@localhost')?.role).toBe('member');
    expect(users.find(u => u.username === 'admin1@localhost')?.role).toBe('admin');
  });

  it('should authenticate user1@localhost successfully and redirect to /home', () => {
    const res = service.login('user1@localhost', 'user1@12345678');
    expect(res.success).toBeTrue();
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.isMember()).toBeTrue();
    expect(service.isAdmin()).toBeFalse();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
  });

  it('should authenticate admin1@localhost successfully and redirect to /home', () => {
    const res = service.login('admin1@localhost', 'admin1@87651234');
    expect(res.success).toBeTrue();
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.isAdmin()).toBeTrue();
    expect(service.isMember()).toBeFalse();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
  });

  it('should fail login with wrong credentials', () => {
    const res = service.login('user1@localhost', 'wrongpass');
    expect(res.success).toBeFalse();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('should clear session and redirect to /login on logout', () => {
    service.login('admin1@localhost', 'admin1@87651234');
    expect(service.isAuthenticated()).toBeTrue();

    service.logout();
    expect(service.isAuthenticated()).toBeFalse();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should support user CRUD operations in localStorage', () => {
    // Create
    const created = service.createUser({
      username: 'newmember@localhost',
      password: 'password123',
      role: 'member'
    });
    expect(created).toBeTrue();
    expect(service.getUsers().length).toBe(4);

    // Update
    service.updateUser('newmember@localhost', { role: 'admin' });
    const updated = service.getUsers().find(u => u.username === 'newmember@localhost');
    expect(updated?.role).toBe('admin');

    // Delete
    const deleted = service.deleteUser('newmember@localhost');
    expect(deleted).toBeTrue();
    expect(service.getUsers().length).toBe(3);
  });
});
