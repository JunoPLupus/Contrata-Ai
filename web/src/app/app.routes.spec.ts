import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { routes } from './app.routes';

// URL desconhecida não pode deixar a tela em branco (NG04002): cada área volta para a sua tela inicial.
describe('rotas do app', () => {
  let router: Router;

  beforeEach(() => {
    localStorage.setItem('token', 'token-de-teste');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)],
    });
    router = TestBed.inject(Router);
  });

  afterEach(() => localStorage.removeItem('token'));

  it('URL desconhecida da área do prestador volta para o hub', async () => {
    await router.navigateByUrl('/prestador/financas');
    expect(router.url).toBe('/prestador/hub');
  });

  it('URL desconhecida da área da cliente volta para a home', async () => {
    await router.navigateByUrl('/cliente/qualquer-coisa');
    expect(router.url).toBe('/cliente/home');
  });

  it('URL desconhecida fora das áreas vai para o login', async () => {
    await router.navigateByUrl('/qualquer-coisa');
    expect(router.url).toBe('/login');
  });
});
