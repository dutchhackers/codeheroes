import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  {
    path: '',
    redirectTo: 'hq',
    pathMatch: 'full',
  },
  {
    path: 'hq',
    loadComponent: () => import('./pages/hq/hq.component').then((m) => m.HqComponent),
  },
  {
    path: 'onboarding',
    loadComponent: () => import('./pages/onboarding/onboarding.component').then((m) => m.OnboardingComponent),
  },
  {
    path: 'leaderboard/heroes',
    loadComponent: () =>
      import('./pages/leaderboard/full-leaderboard.component').then((m) => m.FullLeaderboardComponent),
    data: { type: 'heroes' },
  },
  {
    path: 'leaderboard/bots',
    loadComponent: () =>
      import('./pages/leaderboard/full-leaderboard.component').then((m) => m.FullLeaderboardComponent),
    data: { type: 'bots' },
  },
  {
    path: 'leaderboard/projects',
    loadComponent: () =>
      import('./pages/leaderboard/full-leaderboard.component').then((m) => m.FullLeaderboardComponent),
    data: { type: 'projects' },
  },
  {
    path: 'leaderboard',
    loadComponent: () => import('./pages/leaderboard/leaderboard.component').then((m) => m.LeaderboardComponent),
  },
  {
    path: 'projects/:id',
    loadComponent: () => import('./pages/projects/project-detail.component').then((m) => m.ProjectDetailComponent),
  },
  {
    path: 'projects',
    loadComponent: () => import('./pages/projects/projects-list.component').then((m) => m.ProjectsListComponent),
  },
  {
    path: 'activity',
    loadComponent: () => import('./pages/activity-wall/activity-wall.component').then((m) => m.ActivityWallComponent),
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: 'repositories',
    loadComponent: () => import('./pages/repositories/repositories.component').then((m) => m.RepositoriesComponent),
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
  },
  {
    path: 'notifications',
    loadComponent: () => import('./pages/notifications/notifications.component').then((m) => m.NotificationsComponent),
  },
  {
    path: 'search',
    loadComponent: () => import('./pages/user-search/user-search.component').then((m) => m.UserSearchComponent),
  },
  {
    path: 'users/:id',
    loadComponent: () => import('./pages/user-profile/user-profile.component').then((m) => m.UserProfileComponent),
  },
  {
    path: '**',
    redirectTo: 'hq',
  },
];
