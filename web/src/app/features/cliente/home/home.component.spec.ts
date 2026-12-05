import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';

import { HomeComponent } from './home.component';

const pedido = (id: string, descricao: string, status: string, data: string, qtdOrcamentos: number) => ({
  id, idCliente: 'eu', idCategoria: 'sub-eletricista', descricao, status,
  dataSolicitacao: `${data}T12:00:00.000Z`, qtdOrcamentos,
});

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('HomeComponent (Meus pedidos)', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let http: HttpTestingController;
  let tela: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomeComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  async function responder(pedidos: unknown[]) {
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/solicitacoes')).flush(pedidos);
    await fixture.whenStable();
  }

  async function abrirAba(rotulo: string) {
    const aba = Array.from(tela.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
      .find(b => b.textContent!.trim() === rotulo)!;
    aba.click();
    await fixture.whenStable();
  }

  const cards = () => Array.from(tela.querySelectorAll<HTMLAnchorElement>('.pedido-card'));
  const descricoes = () => cards().map(c => c.querySelector('.card__descricao')!.textContent!.trim());
  const contador = (card: Element) => card.querySelector('.pedido-card__orcamentos')!;

  it('deve listar os abertos em Em aberto e os aceitos e cancelados em Encerrados (CA-01)', async () => {
    await responder([
      pedido('p1', 'Instalar chuveiro elétrico', 'aberta', '2026-12-04', 0),
      pedido('p2', 'Pintar a sala e o corredor', 'encerrada', '2026-11-24', 2),
      pedido('p3', 'Consertar o telhado', 'cancelada', '2026-10-13', 2),
    ]);

    expect(descricoes()).toEqual(['Instalar chuveiro elétrico']);

    await abrirAba('Encerrados');
    expect(descricoes()).toEqual(['Pintar a sala e o corredor', 'Consertar o telhado']);
  });

  it('deve mostrar a descrição, o status, a data e a quantidade de orçamentos de cada pedido (CA-01)', async () => {
    await responder([pedido('p1', 'Consertar o telhado', 'aberta', '2026-12-03', 3)]);

    const [card] = cards();
    expect(card.querySelector('.card__descricao')!.textContent!.trim()).toBe('Consertar o telhado');
    expect(card.querySelector('.etiqueta')!.textContent!.trim()).toBe('Aberto');
    expect(card.querySelector('.pedido-card__data')!.textContent!.trim()).toBe('03/12/26');
    expect(contador(card).textContent!.trim()).toBe('3');
    expect(contador(card).getAttribute('aria-label')).toBe('3 orçamentos');
  });

  it('deve levar o card à tela do pedido (CA-01)', async () => {
    await responder([pedido('p-telhado', 'Consertar o telhado', 'aberta', '2026-12-03', 3)]);

    expect(cards()[0].tagName).toBe('A');
    expect(cards()[0].getAttribute('href')).toBe('/cliente/pedidos/p-telhado');
  });

  it('deve mostrar o estado vazio da aba sem pedidos, com o atalho de novo pedido visível (CA-02)', async () => {
    await responder([pedido('p1', 'Pintar a sala', 'encerrada', '2026-11-24', 2)]);

    const vazio = tela.querySelector('app-estado-vazio')!;
    expect(cards()).toHaveLength(0);
    expect(vazio.querySelector('.estado-vazio__titulo')!.textContent!.trim()).toBe('Nenhum pedido por aqui ainda');
    expect(vazio.querySelector('.estado-vazio__texto')!.textContent!.trim()).toBe('Que tal solicitar seu primeiro orçamento?');
    const botaoVazio = vazio.querySelector('a')!;
    expect(botaoVazio.textContent!.trim()).toBe('Solicitar novo orçamento');
    expect(botaoVazio.getAttribute('href')).toBe('/cliente/solicitar-orcamento');

    const flutuante = tela.querySelector('.btn--flutuante')!;
    expect(flutuante.getAttribute('aria-label')).toBe('Fazer novo pedido');
    expect(flutuante.getAttribute('href')).toBe('/cliente/solicitar-orcamento');
  });

  it('mostra o estado vazio de Encerrados sem botão, com o atalho flutuante visível (CA-02)', async () => {
    await responder([pedido('p1', 'Consertar o telhado', 'aberta', '2026-12-03', 3)]);
    await abrirAba('Encerrados');

    const vazio = tela.querySelector('app-estado-vazio')!;
    expect(vazio.querySelector('.estado-vazio__titulo')!.textContent!.trim()).toBe('Nenhum pedido encerrado');
    expect(vazio.querySelector('a, button')).toBeNull();
    expect(tela.querySelector('.btn--flutuante')).not.toBeNull();
  });

  it('deve mostrar o pedido cancelado em Encerrados com o status e a quantidade de orçamentos (CA-16)', async () => {
    await responder([pedido('p3', 'Consertar o telhado', 'cancelada', '2026-10-13', 2)]);
    expect(cards()).toHaveLength(0);

    await abrirAba('Encerrados');
    const [card] = cards();
    expect(card.querySelector('.etiqueta')!.textContent!.trim()).toBe('Cancelado');
    expect(card.querySelector('.etiqueta')!.classList).toContain('etiqueta--erro');
    expect(contador(card).textContent!.trim()).toBe('2');
    expect(contador(card).classList).toContain('pedido-card__orcamentos--erro');
  });

  it('troca a aba na URL ao trocar de aba, sem entrada nova no histórico', async () => {
    const router = TestBed.inject(Router);
    const navegar = vi.spyOn(router, 'navigate');
    await responder([pedido('p1', 'Pintar a sala', 'encerrada', '2026-11-24', 2)]);
    expect(navegar).not.toHaveBeenCalled();

    await abrirAba('Encerrados');

    expect(navegar).toHaveBeenLastCalledWith(
      [], expect.objectContaining({ queryParams: { aba: 'encerrados' }, replaceUrl: true }),
    );
    await fixture.whenStable();
    expect(router.url).toBe('/?aba=encerrados');
  });

  it('ordena os pedidos do mais recente para o mais antigo', async () => {
    await responder([
      pedido('p-antigo', 'Trocar a fiação', 'aberta', '2026-11-02', 0),
      pedido('p-novo', 'Instalar chuveiro elétrico', 'aberta', '2026-12-04', 0),
      pedido('p-meio', 'Consertar o telhado', 'aberta', '2026-12-03', 3),
    ]);

    expect(descricoes()).toEqual(['Instalar chuveiro elétrico', 'Consertar o telhado', 'Trocar a fiação']);
  });

  it('pinta o contador pelo status e deixa cinza o aberto sem orçamento', async () => {
    await responder([
      pedido('p-zero', 'Instalar chuveiro elétrico', 'aberta', '2026-12-04', 0),
      pedido('p-um', 'Consertar o telhado', 'aberta', '2026-12-03', 1),
      pedido('p-aceito', 'Pintar a sala', 'encerrada', '2026-11-24', 2),
    ]);

    const [zero, um] = cards();
    expect(contador(zero).classList).toContain('pedido-card__orcamentos--nenhum');
    expect(contador(zero).getAttribute('aria-label')).toBe('0 orçamentos');
    expect(contador(um).classList).toContain('pedido-card__orcamentos--info');
    expect(contador(um).getAttribute('aria-label')).toBe('1 orçamento');

    await abrirAba('Encerrados');
    expect(contador(cards()[0]).classList).toContain('pedido-card__orcamentos--sucesso');
    expect(cards()[0].querySelector('.etiqueta')!.textContent!.trim()).toBe('Orçamento aceito');
  });

  it('avisa quando os pedidos não carregam e tenta de novo', async () => {
    http.expectOne(r => r.url.endsWith('/solicitacoes')).flush(null, { status: 500, statusText: 'Erro' });
    await fixture.whenStable();

    expect(tela.querySelector('[role="alert"]')!.textContent!.trim()).toBe('Não foi possível carregar seus pedidos.');
    const tentar = tela.querySelector<HTMLButtonElement>('.error-state button')!;
    expect(tentar.textContent!.trim()).toBe('Tentar novamente');

    tentar.click();
    await responder([pedido('p1', 'Consertar o telhado', 'aberta', '2026-12-03', 3)]);
    expect(descricoes()).toEqual(['Consertar o telhado']);
  });

  // Classes globais de src/styles/: a tela não redefine cabeçalho, card, etiqueta e botão no próprio SCSS.
  it('usa as classes globais de página, card, etiqueta e botão (CA-01)', async () => {
    await responder([pedido('p1', 'Consertar o telhado', 'aberta', '2026-12-03', 3)]);

    expect(tela.querySelector('.pagina__sobretitulo')!.textContent!.trim()).toBe('Minha central');
    expect(tela.querySelector('h1')!.className).toBe('pagina__titulo');
    expect(tela.querySelector('h1')!.textContent!.trim()).toBe('Meus Pedidos');
    const [card] = cards();
    expect(card.classList).toContain('card');
    expect(card.classList).toContain('card--interativo');
    expect(card.querySelector('.etiqueta')!.className).toBe('etiqueta etiqueta--info');
    expect(tela.querySelector('.btn--flutuante')!.className).toBe('btn btn--primario btn--flutuante');
    expect(/\p{Extended_Pictographic}/u.test(tela.textContent ?? '')).toBe(false);
  });
});

// O "Voltar" da tela do pedido manda a aba na URL (`/cliente/home?aba=encerrados`).
describe('HomeComponent (Meus pedidos) com a aba na URL', () => {
  async function abrirCom(aba: string | null) {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(aba ? { aba } : {}) } } },
      ],
    }).compileComponents();

    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();
    http.expectOne(r => r.url.endsWith('/solicitacoes')).flush([
      pedido('p1', 'Instalar chuveiro elétrico', 'aberta', '2026-12-04', 0),
      pedido('p2', 'Pintar a sala e o corredor', 'encerrada', '2026-11-24', 2),
    ]);
    await fixture.whenStable();
    http.verify();

    const tela = fixture.nativeElement as HTMLElement;
    return {
      ativa: tela.querySelector('[role="tab"][aria-selected="true"]')!.textContent!.trim(),
      descricoes: Array.from(tela.querySelectorAll('.pedido-card .card__descricao')).map(d => d.textContent!.trim()),
    };
  }

  it('abre na aba que vem na URL, e em "Em aberto" sem ela ou com um valor desconhecido', async () => {
    expect(await abrirCom('encerrados')).toEqual({ ativa: 'Encerrados', descricoes: ['Pintar a sala e o corredor'] });
    expect(await abrirCom('em-aberto')).toEqual({ ativa: 'Em aberto', descricoes: ['Instalar chuveiro elétrico'] });
    expect(await abrirCom(null)).toEqual({ ativa: 'Em aberto', descricoes: ['Instalar chuveiro elétrico'] });
    expect(await abrirCom('qualquer')).toEqual({ ativa: 'Em aberto', descricoes: ['Instalar chuveiro elétrico'] });
  });
});
