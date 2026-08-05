export const PERMISSIONS = {
  // Super Admin
  '*': 'Super Admin - All Permissions',

  // Bookings
  'bookings:create': 'Create bookings',
  'bookings:read-own': 'View own bookings',
  'bookings:read-all': 'View all bookings',
  'bookings:update': 'Update booking status',
  'bookings:delete': 'Cancel/delete bookings',

  // Users
  'users:create': 'Create employees',
  'users:read': 'View employees',
  'users:update': 'Edit employees',
  'users:delete': 'Deactivate employees',

  // Roles
  'roles:create': 'Create roles',
  'roles:read': 'View roles',
  'roles:update': 'Edit roles',
  'roles:delete': 'Delete roles',

  // Services
  'services:create': 'Create services',
  'services:read': 'View services',
  'services:update': 'Edit services',
  'services:delete': 'Delete services',

  // Shifts
  'shifts:create': 'Create shifts',
  'shifts:read': 'View shifts',
  'shifts:update': 'Edit shifts',
  'shifts:delete': 'Delete shifts',

  // Company settings
  'company:read': 'View company settings',
  'company:update': 'Edit company settings',

  // Branches
  'branches:create': 'Create branches',
  'branches:read': 'View branches',
  'branches:update': 'Edit branches',
  'branches:delete': 'Delete branches',

  // Customers
  'customers:create': 'Create customers',
  'customers:read': 'View customers',
  'customers:update': 'Edit customers',
  'customers:delete': 'Delete customers',

  // Notifications
  'notifications:read': 'View notifications',
} as const;

export type Permission = keyof typeof PERMISSIONS;

/** Derives category from action string: "bookings:create" → "bookings", "*" → "admin" */
function deriveCategory(action: string): string {
  if (action === '*') return 'admin';
  return action.split(':')[0];
}

/** Full permission catalog ready for DB upsert — single source of truth */
export const PERMISSION_CATALOG: { action: string; description: string; category: string }[] =
  (Object.entries(PERMISSIONS) as [string, string][]).map(([action, description]) => ({
    action,
    description,
    category: deriveCategory(action),
  }));

export function hasPermission(userPermissions: string[], required: Permission): boolean {
  if (userPermissions.includes('*')) return true;
  return userPermissions.includes(required);
}

export function hasAnyPermission(userPermissions: string[], required: Permission[]): boolean {
  if (userPermissions.includes('*')) return true;
  return required.some((p) => userPermissions.includes(p));
}
