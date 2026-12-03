import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Área `/prestador`: só para quem tem `idPrestador` no token. Sem ele, a API devolveria 403 no hub;
 * aqui a pessoa volta para a área de cliente. Roda depois do `authGuard` (que cuida de quem não está logado).
 */
export const prestadorGuard: CanActivateFn = () => {
  if (inject(AuthService).getTipoUsuario() === 'prestador') return true;
  return inject(Router).createUrlTree(['/cliente/home']);
};
