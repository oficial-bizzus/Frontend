export const ADMIN_EMAIL = 'admin@bizzus.com';
export const ADMIN_ROLE_ID = 1;
export const DEFAULT_USER_ROLE_ID = 2;

// El administrador se valida por el rol entregado por el backend.
// El correo se mantiene como respaldo para el administrador del prototipo.
export function isAdmin(user) {
  if (!user) return false;
  return Number(user.role_fk ?? user.role?.id ?? user.roleId) === ADMIN_ROLE_ID ||
    user.email?.toLowerCase() === ADMIN_EMAIL;
}
