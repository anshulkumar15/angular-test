import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { StorageService } from '../services/storage.service';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let authService: AuthService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    const routerMock = {
      navigate: jasmine.createSpy('navigate'),
      createUrlTree: jasmine.createSpy('createUrlTree').and.callFake((path: any[], extras: any) => ({
        toString: () => path.join('/'),
        path,
        extras
      }))
    };

    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        AuthService,
        StorageService,
        { provide: Router, useValue: routerMock }
      ]
    });

    guard = TestBed.inject(AuthGuard);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    spyOn(window, 'alert').and.stub();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should redirect unauthenticated users to /login', () => {
    const route = {} as ActivatedRouteSnapshot;
    const state = { url: '/home' } as RouterStateSnapshot;

    const result = guard.canActivate(route, state);
    expect(result).not.toBeTrue();
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/home' }
    });
  });

  it('should allow authenticated member to access /home', () => {
    authService.login('user1@localhost', 'user1@12345678');

    const route = { data: {} } as unknown as ActivatedRouteSnapshot;
    const state = { url: '/home' } as RouterStateSnapshot;

    const result = guard.canActivate(route, state);
    expect(result).toBeTrue();
  });

  it('should block member from accessing /summary (admin only)', () => {
    authService.login('user1@localhost', 'user1@12345678');

    const route = { data: { expectedRole: 'admin' } } as unknown as ActivatedRouteSnapshot;
    const state = { url: '/summary' } as RouterStateSnapshot;

    const result = guard.canActivate(route, state);
    expect(result).not.toBeTrue();
    expect(router.createUrlTree).toHaveBeenCalledWith(['/home']);
  });

  it('should allow admin to access /summary', () => {
    authService.login('admin1@localhost', 'admin1@87651234');

    const route = { data: { expectedRole: 'admin' } } as unknown as ActivatedRouteSnapshot;
    const state = { url: '/summary' } as RouterStateSnapshot;

    const result = guard.canActivate(route, state);
    expect(result).toBeTrue();
  });
});
