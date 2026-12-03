import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';

import { prestadorGuard } from './prestador.guard';

// JWT de mentira: o front só lê o payload (o meio), sem conferir a assinatura.
const tokenDeTeste = (payload: object) => `cabecalho.${btoa(JSON.stringify(payload))}.assinatura`;

describe('prestadorGuard', () => {
  const rodar = () =>
    TestBed.runInInjectionContext(() =>
      prestadorGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter([])] });
  });

  afterEach(() => localStorage.clear());

  it('deixa entrar quem tem idPrestador no token', () => {
    localStorage.setItem('token', tokenDeTeste({ idCliente: 'c1', idPrestador: 'p1' }));

    expect(rodar()).toBe(true);
  });

  it('manda para a home da cliente quem não tem idPrestador no token', () => {
    localStorage.setItem('token', tokenDeTeste({ idCliente: 'c1' }));

    const resultado = rodar();

    expect(resultado).toBeInstanceOf(UrlTree);
    expect((resultado as UrlTree).toString()).toBe('/cliente/home');
  });
});
