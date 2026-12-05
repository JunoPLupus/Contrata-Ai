import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** O detalhe do contrato existe nas duas áreas: quem não é prestador o vê pela da cliente. */
const CONTRATO_NA_AREA_DO_PRESTADOR = /^\/prestador\/contratos\/([^/?#]+)/;

/**
 * Área `/prestador`: só para quem tem `idPrestador` no token. Sem ele, a API devolveria 403 no hub;
 * aqui a pessoa volta para a área de cliente (o contrato, para a mesma tela na área da cliente).
 * Roda depois do `authGuard` (que cuida de quem não está logado).
 */
export const prestadorGuard: CanActivateFn = (_route, state) => {
  if (inject(AuthService).getTipoUsuario() === 'prestador') return true;
  const contrato = CONTRATO_NA_AREA_DO_PRESTADOR.exec(state.url);
  return inject(Router).createUrlTree(contrato ? ['/cliente/contratos', contrato[1]] : ['/cliente/home']);
};
