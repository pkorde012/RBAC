/**
 * Client-side navigation & hash-scroll helper shared by Landing Header and Footer.
 */
let routerNavigate = null;

export function registerNavigator(navigateFn) {
  routerNavigate = navigateFn;
}

export function navigateTo(path = '/#') {
  if (!path || path === '/#') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (path.startsWith('/#')) {
    const targetId = path.slice(2);
    const el = targetId ? document.getElementById(targetId) : null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (routerNavigate) {
      routerNavigate('/');
      return;
    }
  }

  if (routerNavigate) {
    routerNavigate(path);
    return;
  }

  window.location.assign(path);
}
