import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { LogadoLayoutComponent } from './logado-layout.component';
import { UsuarioLogadoService } from '../../../core/services/usuario-logado.service';

@Component({ standalone: true, template: '<p>tela da área</p>' })
class TelaDaArea {}

// JWT de mentira: o front só lê o payload (o meio), sem conferir a assinatura.
const tokenDeTeste = (payload: object) => `cabecalho.${btoa(JSON.stringify(payload))}.assinatura`;
const CLIENTE_E_PRESTADOR = tokenDeTeste({ idCliente: 'c1', idPrestador: 'p1' });
const SO_CLIENTE = tokenDeTeste({ idCliente: 'c1' });

// As duas áreas como em app.routes.ts: o mesmo layout, com o perfil no data da rota.
const ROTAS = [
  { path: 'cliente', component: LogadoLayoutComponent, data: { perfil: 'cliente' },
    children: [{ path: '**', component: TelaDaArea }] },
  { path: 'prestador', component: LogadoLayoutComponent, data: { perfil: 'prestador' },
    children: [{ path: '**', component: TelaDaArea }] },
];

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('LogadoLayoutComponent', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  async function abrirArea(url: string, token = CLIENTE_E_PRESTADOR, nome = 'Juno Piazza') {
    localStorage.setItem('token', token);
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/clientes')).flush({ nome });
    await harness.fixture.whenStable();
    tela = harness.fixture.nativeElement as HTMLElement;
  }

  const itensDoMenu = () =>
    Array.from(tela.querySelectorAll<HTMLAnchorElement>('.topo__menu a')).map(a => ({
      rotulo: a.textContent!.trim(),
      rota: a.getAttribute('href'),
    }));
  const avatar = () => tela.querySelector<HTMLElement>('.avatar')!;
  const botaoDaConta = () => tela.querySelector<HTMLButtonElement>('.menu-suspenso__botao')!;
  const painel = () => tela.querySelector<HTMLElement>('.menu-suspenso__painel')!;
  const itensDoPainel = () =>
    Array.from(painel().querySelectorAll<HTMLElement>('.menu-suspenso__item')).map(i => i.textContent!.trim());

  async function abrirMenuDaConta() {
    botaoDaConta().click();
    await harness.fixture.whenStable();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(ROTAS)],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('mostra os itens da cliente e o avatar laranja com a inicial do nome (CA-13)', async () => {
    await abrirArea('/cliente/home');

    expect(itensDoMenu()).toEqual([
      { rotulo: 'Meus Pedidos', rota: '/cliente/home' },
      { rotulo: 'Meus Contratos', rota: '/cliente/contratos' },
    ]);
    expect(tela.querySelector('.topo__menu fa-icon')).not.toBeNull();
    expect(avatar().textContent!.trim()).toBe('J');
    expect(avatar().classList).toContain('avatar--cliente');
    expect(avatar().classList).not.toContain('avatar--prestador');
    expect(tela.querySelector('.conteudo')!.textContent).toContain('tela da área');
  });

  it('mostra os itens do prestador no mesmo layout, com o avatar azul (CA-13)', async () => {
    await abrirArea('/prestador/hub');

    expect(itensDoMenu()).toEqual([
      { rotulo: 'Pedidos', rota: '/prestador/hub' },
      { rotulo: 'Meus Contratos', rota: '/prestador/contratos' },
    ]);
    expect(avatar().textContent!.trim()).toBe('J');
    expect(avatar().classList).toContain('avatar--prestador');
    expect(avatar().classList).not.toContain('avatar--cliente');
    expect(tela.querySelector('aside')).toBeNull();
  });

  it('abre o menu suspenso do avatar com o nome, o perfil atual, Mudar perfil e Sair (CA-13)', async () => {
    await abrirArea('/cliente/home');
    expect(painel().hidden).toBe(true);

    await abrirMenuDaConta();

    expect(painel().hidden).toBe(false);
    expect(painel().querySelector('.conta__saudacao')!.textContent!.trim()).toBe('Olá, Juno!');
    expect(painel().querySelector('.avatar--grande')!.textContent!.trim()).toBe('J');
    expect(painel().querySelector('.avatar--grande')!.classList).toContain('avatar--cliente');
    expect(painel().querySelector('.conta__perfil')!.textContent!.trim()).toBe('Cliente');
    expect(painel().querySelector('.conta__perfil')!.classList).toContain('etiqueta');
    expect(itensDoPainel()).toEqual(['Mudar perfil', 'Sair']);
    expect(painel().querySelector('a')!.getAttribute('href')).toBe('/prestador/hub');
  });

  it('no prestador, Mudar perfil leva à área da cliente', async () => {
    await abrirArea('/prestador/hub');
    await abrirMenuDaConta();

    expect(painel().querySelector('.conta__perfil')!.textContent!.trim()).toBe('Prestador');
    expect(painel().querySelector('a')!.getAttribute('href')).toBe('/cliente/home');
  });

  it('esconde Mudar perfil quando o token não tem idPrestador (CA-13)', async () => {
    await abrirArea('/cliente/home', SO_CLIENTE);
    await abrirMenuDaConta();

    expect(itensDoPainel()).toEqual(['Sair']);
  });

  it.each(['/cliente/home', '/prestador/hub'])('não mostra Finanças, Mensagens, Perfil nem Meus serviços em %s (CA-13)', async url => {
    await abrirArea(url);
    await abrirMenuDaConta();

    const textos = [...itensDoMenu().map(i => i.rotulo), ...itensDoPainel()];
    for (const inventado of ['Finanças', 'Mensagens', 'Perfil', 'Meus serviços', 'Cadastrar Serviço', 'Configurações', 'Explorar', 'Favoritos']) {
      expect(textos).not.toContain(inventado);
    }
  });

  it('Sair limpa a sessão e vai para o login (CA-13)', async () => {
    await abrirArea('/cliente/home');
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    await abrirMenuDaConta();

    painel().querySelector<HTMLButtonElement>('button')!.click();

    expect(localStorage.getItem('token')).toBeNull();
    expect(TestBed.inject(UsuarioLogadoService).nome()).toBeNull();
    expect(navegar).toHaveBeenCalledWith(['/login']);
  });

  it('mostra o ícone de usuário enquanto o nome não chega', async () => {
    localStorage.setItem('token', CLIENTE_E_PRESTADOR);
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/cliente/home');
    tela = harness.fixture.nativeElement as HTMLElement;

    expect(avatar().querySelector('fa-icon')).not.toBeNull();
    expect(avatar().textContent!.trim()).toBe('');
    expect(tela.querySelector('.conta__saudacao')!.textContent!.trim()).toBe('Olá!');

    http.expectOne(r => r.url.endsWith('/clientes')).flush({ nome: 'juno' });
    await harness.fixture.whenStable();
    expect(avatar().textContent!.trim()).toBe('J');
  });

  it('trocar de área não busca o nome de novo', async () => {
    await abrirArea('/cliente/home');

    await harness.navigateByUrl('/prestador/hub');
    await harness.fixture.whenStable();

    http.expectNone(r => r.url.endsWith('/clientes'));
    expect(avatar().classList).toContain('avatar--prestador');
    expect(avatar().textContent!.trim()).toBe('J');
  });
});
