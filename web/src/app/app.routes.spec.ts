import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { routes } from './app.routes';

// JWT de mentira: o front só lê o payload (o meio), sem conferir a assinatura.
const tokenDeTeste = (payload: object) => `cabecalho.${btoa(JSON.stringify(payload))}.assinatura`;

// URL desconhecida não pode deixar a tela em branco (NG04002): cada área volta para a sua tela inicial.
describe('rotas do app', () => {
  let router: Router;

  beforeEach(() => {
    // Com idPrestador: a área do prestador tem guard (prestadorGuard).
    localStorage.setItem('token', tokenDeTeste({ idCliente: 'c1', idPrestador: 'p1' }));
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    });
    router = TestBed.inject(Router);
  });

  afterEach(() => localStorage.clear());

  it('URL desconhecida da área do prestador volta para o hub', async () => {
    await router.navigateByUrl('/prestador/financas');
    expect(router.url).toBe('/prestador/hub');
  });

  it('URL desconhecida da área da cliente volta para a home', async () => {
    await router.navigateByUrl('/cliente/qualquer-coisa');
    expect(router.url).toBe('/cliente/home');
  });

  it('a tela do pedido abre em /cliente/pedidos/:id', async () => {
    await router.navigateByUrl('/cliente/pedidos/p1');
    expect(router.url).toBe('/cliente/pedidos/p1');
  });

  it('o detalhe do contrato abre em /cliente/contratos/:id', async () => {
    await router.navigateByUrl('/cliente/contratos/k1');
    expect(router.url).toBe('/cliente/contratos/k1');
  });

  it('o detalhe do contrato abre em /prestador/contratos/:id', async () => {
    await router.navigateByUrl('/prestador/contratos/k1');
    expect(router.url).toBe('/prestador/contratos/k1');
  });

  it('URL desconhecida fora das áreas vai para o login', async () => {
    await router.navigateByUrl('/qualquer-coisa');
    expect(router.url).toBe('/login');
  });

  it('a vitrine abre sem login em desenvolvimento', async () => {
    localStorage.clear();

    await router.navigateByUrl('/vitrine');
    expect(router.url).toBe('/vitrine');
  });

  it('contrato na área do prestador, sem idPrestador no token, abre na área da cliente', async () => {
    localStorage.setItem('token', tokenDeTeste({ idCliente: 'c1' }));

    await router.navigateByUrl('/prestador/contratos/k1');
    expect(router.url).toBe('/cliente/contratos/k1');
  });

  it('área do prestador sem idPrestador no token volta para a home da cliente', async () => {
    localStorage.setItem('token', tokenDeTeste({ idCliente: 'c1' }));

    await router.navigateByUrl('/prestador/hub');
    expect(router.url).toBe('/cliente/home');
  });
});
