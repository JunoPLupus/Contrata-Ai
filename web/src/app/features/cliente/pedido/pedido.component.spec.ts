import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';

import { PedidoComponent } from './pedido.component';
import { provideLocalePtBr } from '../../../core/locale';
import { simularDialogoNoJsdom } from '../../../shared/components/janela/janela.testing';

const pedido = (status = 'aberta', idCategoria = 'sub-muros') => ({
  id: 'p1', idCliente: 'eu', idCategoria, tipo: 'geral', status,
  descricao: 'Levantar um muro de 10 metros no fundo do quintal.\nO material já está comprado.',
  dataSolicitacao: '2026-12-04T12:00:00.000Z',
});

const orcamento = (
  id: string, nomePrestador: string | undefined, status: string, dataCriacao: string,
  valorEstimado = 1800, prazoEstimadoHoras = 72, descricao: string | null = 'Inclui cimento, areia e blocos.',
) => ({
  id, idSolicitacao: 'p1', idPrestador: `prest-${id}`, valorEstimado, prazoEstimadoHoras, descricao, status,
  dataCriacao: `${dataCriacao}T12:00:00.000Z`, nomePrestador,
});

const categorias = [
  { _id: 'c-eletricista', nome: 'Eletricista', subcategorias: [{ id: 'sub-chuveiro', nome: 'Chuveiro' }] },
  { _id: 'c-pedreiro', nome: 'Pedreiro', subcategorias: [{ id: 'sub-muros', nome: 'Muros e paredes' }] },
];

// O Angular põe um espaço que não quebra (U+00A0) depois do "R$"; o teste compara com o espaço comum.
const texto = (el: Element | null) => (el?.textContent ?? '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('PedidoComponent (tela do pedido)', () => {
  let fixture: ComponentFixture<PedidoComponent>;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  beforeAll(() => simularDialogoNoJsdom());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PedidoComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideLocalePtBr(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'p1' }) } } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(PedidoComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  async function responder(
    dadosPedido: object, orcs: object[], cats: object[] | 'falha' = categorias,
  ) {
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/solicitacoes/p1')).flush(dadosPedido);
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/solicitacoes/p1/orcamentos')).flush(orcs);
    const reqCategorias = http.expectOne(r => r.method === 'GET' && r.url.endsWith('/categorias'));
    if (cats === 'falha') reqCategorias.flush(null, { status: 500, statusText: 'Erro' });
    else reqCategorias.flush(cats);
    await fixture.whenStable();
  }

  const cards = () => Array.from(tela.querySelectorAll<HTMLElement>('article.orcamento'));
  const nomes = () => cards().map(c => texto(c.querySelector('.orcamento__nome')));
  const etiquetaDe = (card: Element) => card.querySelector('.orcamento__identificacao .etiqueta')!;
  const janela = () => tela.querySelector<HTMLDialogElement>('dialog')!;

  // O botão de abrir cobre o card inteiro: clicar nele é clicar em qualquer lugar do card.
  async function abrirJanela(card: HTMLElement) {
    card.querySelector<HTMLButtonElement>('.orcamento__abrir')!.click();
    await fixture.whenStable();
  }

  it('deve mostrar o pedido com a descrição completa, a categoria, o status e a data (CA-03)', async () => {
    await responder(pedido(), []);

    expect(texto(tela.querySelector('.pagina__sobretitulo'))).toBe('Meu pedido');
    expect(texto(tela.querySelector('h1'))).toBe('Detalhes do pedido');
    const status = tela.querySelector('.pedido__titulo .etiqueta')!;
    expect(texto(status)).toBe('Aberto');
    expect(status.classList).toContain('etiqueta--info');
    expect(texto(tela.querySelector('.pedido__categoria'))).toBe('Pedreiro › Muros e paredes');
    expect(texto(tela.querySelector('.pedido__data'))).toBe('04/12/26');
    expect(tela.querySelector('.pedido__descricao')!.textContent).toBe(
      'Levantar um muro de 10 metros no fundo do quintal.\nO material já está comprado.',
    );
  });

  it('deve mostrar cada orçamento disponível com o nome do prestador, o valor e o prazo (CA-03)', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-04', 1800, 72)]);

    const [card] = cards();
    expect(texto(card.querySelector('.orcamento__inicial'))).toBe('H');
    expect(texto(etiquetaDe(card))).toBe('Disponível');
    expect(etiquetaDe(card).classList).toContain('etiqueta--info');
    expect(texto(card.querySelector('.orcamento__nome'))).toBe('Hidrofix Soluções');
    expect(texto(card.querySelector('.orcamento__resumo'))).toBe('Inclui cimento, areia e blocos.');
    expect(texto(card.querySelector('.orcamento__prazo'))).toBe('3 dias');
    expect(texto(card.querySelector('.orcamento__valor'))).toBe('R$ 1.800,00');
  });

  it('deve abrir a janela do orçamento com a descrição completa e a data de envio (CA-03)', async () => {
    const descricao = 'Inclui cimento, areia e blocos. Acabamento com reboco dos dois lados e limpeza no fim.';
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03', 280, 24, descricao)]);
    expect(janela().open).toBe(false);

    await abrirJanela(cards()[0]);

    expect(janela().open).toBe(true);
    expect(janela().getAttribute('aria-label')).toBe('Orçamento de Hidrofix Soluções');
    expect(texto(janela().querySelector('.orcamento__nome'))).toBe('Hidrofix Soluções');
    expect(texto(janela().querySelector('.etiqueta'))).toBe('Disponível');
    expect(texto(janela().querySelector('.orcamento__prazo'))).toBe('1 dia');
    expect(texto(janela().querySelector('.orcamento__valor'))).toBe('R$ 280,00');
    expect(texto(janela().querySelector('.orcamento-janela__descricao'))).toBe(descricao);
    expect(texto(janela().querySelector('.orcamento-janela__envio'))).toBe('Enviado em 03/12/26');
  });

  it('fecha a janela pelo "X" e deixa abrir outro orçamento', async () => {
    await responder(pedido(), [
      orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03'),
      orcamento('o2', 'AquaTech Reparos', 'pendente', '2026-12-04'),
    ]);

    await abrirJanela(cards()[0]);
    janela().querySelector<HTMLButtonElement>('.janela__fechar')!.click();
    await fixture.whenStable();
    expect(janela().open).toBe(false);
    expect(janela().querySelector('.orcamento__nome')).toBeNull();

    await abrirJanela(cards()[1]);
    expect(janela().open).toBe(true);
    expect(texto(janela().querySelector('.orcamento__nome'))).toBe('AquaTech Reparos');
  });

  it('mostra na janela o aviso de orçamento sem descrição', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03', 280, 24, null)]);

    expect(cards()[0].querySelector('.orcamento__resumo')).toBeNull();
    await abrirJanela(cards()[0]);
    expect(texto(janela().querySelector('.orcamento-janela__descricao'))).toBe('O prestador não escreveu uma descrição.');
  });

  it('deve avisar que ainda não chegou nenhum orçamento (CA-04)', async () => {
    await responder(pedido(), []);

    expect(cards()).toHaveLength(0);
    const vazio = tela.querySelector('app-estado-vazio')!;
    expect(texto(vazio.querySelector('.estado-vazio__titulo'))).toBe('Nenhum orçamento ainda');
    expect(texto(vazio.querySelector('.estado-vazio__texto'))).toBe(
      'Assim que um prestador enviar um orçamento, ele aparece aqui.',
    );
  });

  it('deve destacar o orçamento aceito no topo e marcar os outros como encerrados (CA-18)', async () => {
    await responder(pedido('encerrada'), [
      orcamento('o1', 'AquaTech Reparos', 'encerrado', '2026-12-02'),
      orcamento('o2', 'Hidrofix Soluções', 'aceito', '2026-12-03'),
      orcamento('o3', 'Muro Forte', 'encerrado', '2026-12-04'),
    ]);

    expect(texto(tela.querySelector('.pedido__titulo .etiqueta'))).toBe('Orçamento aceito');
    expect(nomes()).toEqual(['Hidrofix Soluções', 'AquaTech Reparos', 'Muro Forte']);

    const [aceito, ...encerrados] = cards();
    expect(texto(etiquetaDe(aceito))).toBe('Aceito');
    expect(etiquetaDe(aceito).classList).toContain('etiqueta--sucesso');
    expect(aceito.classList).toContain('card--destaque-sucesso');
    expect(aceito.classList).not.toContain('card--esmaecido');
    expect(aceito.querySelector('.orcamento__inicial')!.classList).toContain('orcamento__inicial--sucesso');
    for (const card of encerrados) {
      expect(texto(etiquetaDe(card))).toBe('Encerrado');
      expect(etiquetaDe(card).classList).toContain('etiqueta--neutra');
      expect(card.classList).toContain('card--esmaecido');
      expect(card.classList).not.toContain('card--destaque-sucesso');
    }
  });

  it('deve mostrar os orçamentos recebidos do pedido cancelado como encerrados (CA-18)', async () => {
    await responder(pedido('cancelada'), [
      orcamento('o1', 'Hidrofix Soluções', 'encerrado', '2026-12-02'),
      orcamento('o2', 'AquaTech Reparos', 'encerrado', '2026-12-03'),
    ]);

    const status = tela.querySelector('.pedido__titulo .etiqueta')!;
    expect(texto(status)).toBe('Cancelado');
    expect(status.classList).toContain('etiqueta--erro');
    expect(nomes()).toEqual(['Hidrofix Soluções', 'AquaTech Reparos']);
    expect(cards().map(c => texto(etiquetaDe(c)))).toEqual(['Encerrado', 'Encerrado']);
    expect(cards().every(c => c.classList.contains('card--esmaecido'))).toBe(true);
  });

  it('não deve oferecer aceite em nenhum orçamento do pedido encerrado (CA-18)', async () => {
    await responder(pedido('encerrada'), [
      orcamento('o1', 'Hidrofix Soluções', 'aceito', '2026-12-02'),
      orcamento('o2', 'AquaTech Reparos', 'encerrado', '2026-12-03'),
    ]);

    const aceitar = (raiz: Element) =>
      Array.from(raiz.querySelectorAll('button, a')).filter(b => /aceitar/i.test(b.textContent ?? ''));
    expect(aceitar(tela)).toHaveLength(0);

    for (const card of cards()) {
      await abrirJanela(card);
      expect(aceitar(janela())).toHaveLength(0);
      janela().close();
      await fixture.whenStable();
    }
  });

  it('ordena os orçamentos por ordem de chegada, com o aceito sempre no topo', async () => {
    await responder(pedido(), [
      orcamento('o-novo', 'Muro Forte', 'pendente', '2026-12-05', 100),
      orcamento('o-antigo', 'AquaTech Reparos', 'pendente', '2026-12-01', 9000),
      orcamento('o-meio', 'Hidrofix Soluções', 'pendente', '2026-12-03', 500),
    ]);

    expect(nomes()).toEqual(['AquaTech Reparos', 'Hidrofix Soluções', 'Muro Forte']);
  });

  it('mostra "Prestador" e a inicial "P" quando a API não traz o nome', async () => {
    await responder(pedido(), [orcamento('o1', undefined, 'pendente', '2026-12-03')]);

    expect(nomes()).toEqual(['Prestador']);
    expect(texto(cards()[0].querySelector('.orcamento__inicial'))).toBe('P');
  });

  it('mostra o pedido sem a categoria quando ela não é achada ou a lista falha', async () => {
    await responder(pedido('aberta', 'sub-que-nao-existe'), []);
    expect(tela.querySelector('.pedido__categoria')).toBeNull();
    expect(texto(tela.querySelector('.pedido__data'))).toBe('04/12/26');
  });

  it('volta para a aba de Meus pedidos em que o pedido aparece', async () => {
    const voltar = () => tela.querySelector<HTMLButtonElement>('.btn--voltar')!.click();

    await responder(pedido('aberta'), []);
    voltar();
    expect(router.navigate).toHaveBeenLastCalledWith(['/cliente/home'], { queryParams: { aba: 'em-aberto' } });

    for (const status of ['encerrada', 'cancelada']) {
      fixture.componentInstance.carregar();
      await responder(pedido(status), []);
      voltar();
      expect(router.navigate).toHaveBeenLastCalledWith(['/cliente/home'], { queryParams: { aba: 'encerrados' } });
    }
  });

  it('mostra o pedido quando só a lista de categorias falha', async () => {
    await responder(pedido(), [], 'falha');

    expect(tela.querySelector('[role="alert"]')).toBeNull();
    expect(tela.querySelector('.pedido__categoria')).toBeNull();
    expect(tela.querySelector('.pedido__descricao')).not.toBeNull();
  });

  it('avisa quando o pedido não carrega (inexistente ou de outra cliente) e tenta de novo', async () => {
    // As outras duas respondem antes: com o forkJoin, a falha de uma cancelaria as que ainda estão abertas.
    http.expectOne(r => r.url.endsWith('/solicitacoes/p1/orcamentos')).flush([]);
    http.expectOne(r => r.url.endsWith('/categorias')).flush(categorias);
    http.expectOne(r => r.url.endsWith('/solicitacoes/p1')).flush(null, { status: 403, statusText: 'Proibido' });
    await fixture.whenStable();

    expect(texto(tela.querySelector('[role="alert"]'))).toBe('Não foi possível carregar o pedido.');
    expect(tela.querySelector('.pedido__card')).toBeNull();
    const tentar = tela.querySelector<HTMLButtonElement>('.error-state button')!;
    expect(texto(tentar)).toBe('Tentar novamente');

    tentar.click();
    await responder(pedido(), []);
    expect(tela.querySelector('[role="alert"]')).toBeNull();
    expect(texto(tela.querySelector('h1'))).toBe('Detalhes do pedido');
    expect(tela.querySelector('.pedido__descricao')).not.toBeNull();
  });

  // Classes globais de src/styles/: a tela não redefine cabeçalho, card, etiqueta e botão no próprio SCSS.
  // ── Aceite (task 12) ────────────────────────────────────────────────────────
  const MENSAGEM_422 = "Só é possível aceitar um orçamento com status 'pendente'.";
  const aviso = () => tela.querySelector<HTMLDialogElement>('dialog[aria-label="Aviso de pagamento"]')!;
  const botoes = (raiz: Element, rotulo: string) =>
    Array.from(raiz.querySelectorAll<HTMLButtonElement>('button')).filter(b => texto(b) === rotulo);
  const aceitarDe = (raiz: Element) => botoes(raiz, 'Aceitar orçamento');
  const confirmar = () => botoes(aviso(), 'Confirmar aceite')[0];
  const ciencia = () => aviso().querySelector<HTMLInputElement>('input[type="checkbox"]')!;
  const faixa = () => tela.querySelector('.aviso.aviso--info');
  const pedidoDoAceite = () => http.match(r => r.method === 'PATCH');

  async function clicar(botao: HTMLElement) {
    botao.click();
    await fixture.whenStable();
  }

  async function pedirAceitePeloCard(card: HTMLElement) {
    await clicar(aceitarDe(card)[0]);
  }

  it('deve mostrar o aviso de pagamento ao aceitar e só confirmar com a ciência marcada (CA-05)', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);
    expect(aviso().open).toBe(false);

    await pedirAceitePeloCard(cards()[0]);

    expect(aviso().open).toBe(true);
    expect(texto(aviso().querySelector('h2'))).toBe('Antes de aceitar');
    expect(texto(aviso().querySelector('.aviso'))).toBe(
      'O pagamento do serviço é combinado diretamente entre você e o prestador. O ContrataAí não intermedeia nem garante pagamentos.',
    );
    expect(texto(ciencia().closest('label'))).toBe(
      'Estou ciente de que o pagamento é combinado só entre mim e o prestador.',
    );
    expect(ciencia().checked).toBe(false);
    expect(confirmar().disabled).toBe(true);

    await clicar(confirmar());
    expect(pedidoDoAceite()).toHaveLength(0);

    await clicar(ciencia());
    expect(confirmar().disabled).toBe(false);
    await clicar(ciencia());
    expect(confirmar().disabled).toBe(true);
  });

  it('deve abrir o aviso de pagamento pelo aceite da janela de detalhes, fechando a de detalhes (CA-05)', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);
    await abrirJanela(cards()[0]);

    await clicar(aceitarDe(janela())[0]);

    expect(janela().open).toBe(false);
    expect(aviso().open).toBe(true);
    expect(confirmar().disabled).toBe(true);
  });

  it('deve aceitar o orçamento com a ciência marcada (CA-05)', async () => {
    await responder(pedido(), [
      orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03'),
      orcamento('o2', 'AquaTech Reparos', 'pendente', '2026-12-04'),
    ]);
    await pedirAceitePeloCard(cards()[1]);
    await clicar(ciencia());
    await clicar(confirmar());

    const [aceite] = pedidoDoAceite();
    expect(aceite.request.url).toMatch(/\/orcamentos\/o2\/aceitar$/);
    expect(confirmar().disabled).toBe(true);  // enquanto a API responde, não dá para confirmar de novo

    aceite.flush({ ...orcamento('o2', 'AquaTech Reparos', 'aceito', '2026-12-04'), idContrato: 'c-77' });
    await fixture.whenStable();
  });

  it('deve levar ao detalhe do contrato criado depois do aceite (CA-06)', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);
    await pedirAceitePeloCard(cards()[0]);
    await clicar(ciencia());
    await clicar(confirmar());

    pedidoDoAceite()[0].flush({ ...orcamento('o1', 'Hidrofix Soluções', 'aceito', '2026-12-03'), idContrato: 'c-77' });
    await fixture.whenStable();

    expect(router.navigate).toHaveBeenCalledWith(['/cliente/contratos', 'c-77']);
    expect(aviso().open).toBe(false);
    // Vai ao contrato sem recarregar o pedido (o afterEach confere que não sobrou pedido à API).
    expect(http.match(r => r.method === 'GET')).toHaveLength(0);
  });

  it('recarrega o pedido quando o aceite volta sem o idContrato', async () => {
    await responder(pedido(), [
      orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03'),
      orcamento('o2', 'AquaTech Reparos', 'pendente', '2026-12-04'),
    ]);
    await pedirAceitePeloCard(cards()[1]);
    await clicar(ciencia());
    await clicar(confirmar());

    pedidoDoAceite()[0].flush(orcamento('o2', 'AquaTech Reparos', 'aceito', '2026-12-04'));
    await fixture.whenStable();
    await responder(pedido('encerrada'), [
      orcamento('o1', 'Hidrofix Soluções', 'encerrado', '2026-12-03'),
      orcamento('o2', 'AquaTech Reparos', 'aceito', '2026-12-04'),
    ]);

    expect(aviso().open).toBe(false);
    expect(texto(tela.querySelector('.pedido__titulo .etiqueta'))).toBe('Orçamento aceito');
    expect(nomes()).toEqual(['AquaTech Reparos', 'Hidrofix Soluções']);
    expect(aceitarDe(tela)).toHaveLength(0);
    expect(faixa()).toBeNull();
    expect(tela.querySelector('[role="alert"]')).toBeNull();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('deve mostrar a mensagem da API quando o aceite é recusado e recarregar o pedido (CA-07)', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);
    await pedirAceitePeloCard(cards()[0]);
    await clicar(ciencia());
    await clicar(confirmar());

    pedidoDoAceite()[0].flush({ message: MENSAGEM_422 }, { status: 422, statusText: 'Unprocessable Entity' });
    await fixture.whenStable();
    await responder(pedido('encerrada'), [
      orcamento('o1', 'Hidrofix Soluções', 'encerrado', '2026-12-03'),
      orcamento('o2', 'AquaTech Reparos', 'aceito', '2026-12-04'),
    ]);

    expect(aviso().open).toBe(false);
    const alerta = tela.querySelector('[role="alert"]')!;
    expect(texto(alerta)).toBe(MENSAGEM_422);
    expect(alerta.className).toBe('aviso aviso--erro');
    expect(tela.querySelector('.pedido__descricao')).not.toBeNull();  // continua na tela do pedido
    const hidrofix = cards().find(c => texto(c.querySelector('.orcamento__nome')) === 'Hidrofix Soluções')!;
    expect(texto(etiquetaDe(hidrofix))).toBe('Encerrado');
    expect(aceitarDe(tela)).toHaveLength(0);
  });

  it('mostra a mensagem padrão quando o aceite falha sem a mensagem da API', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);
    await pedirAceitePeloCard(cards()[0]);
    await clicar(ciencia());
    await clicar(confirmar());

    pedidoDoAceite()[0].flush(null, { status: 500, statusText: 'Erro' });
    await fixture.whenStable();
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);

    expect(texto(tela.querySelector('[role="alert"]'))).toBe('Não foi possível aceitar o orçamento. Tente novamente.');
  });

  it('oferece o aceite e a faixa só nos orçamentos disponíveis do pedido aberto', async () => {
    await responder(pedido(), [
      orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03'),
      orcamento('o2', 'AquaTech Reparos', 'pendente', '2026-12-04'),
    ]);

    expect(cards().map(c => aceitarDe(c).length)).toEqual([1, 1]);
    expect(texto(faixa())).toBe(
      'Apenas um orçamento pode ser aceito por pedido. Ao aceitar um, os demais orçamentos disponíveis são encerrados automaticamente.',
    );

    fixture.componentInstance.carregar();
    await responder(pedido(), []);
    expect(faixa()).toBeNull();
  });

  it('fecha o aviso pelo "Cancelar" sem aceitar e reabre com a ciência desmarcada', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);
    await pedirAceitePeloCard(cards()[0]);
    await clicar(ciencia());

    await clicar(botoes(aviso(), 'Cancelar')[0]);
    expect(aviso().open).toBe(false);
    expect(pedidoDoAceite()).toHaveLength(0);

    await pedirAceitePeloCard(cards()[0]);
    expect(ciencia().checked).toBe(false);
    expect(confirmar().disabled).toBe(true);
  });

  // ── Ver contrato (task 22) ──────────────────────────────────────────────────
  const verContratoDe = (raiz: Element) =>
    Array.from(raiz.querySelectorAll<HTMLAnchorElement>('a')).filter(a => texto(a) === 'Ver contrato');

  it('deve mostrar no card do aceito o link Ver contrato, que leva ao contrato do pedido (CA-08)', async () => {
    await responder(pedido('encerrada'), [
      orcamento('o1', 'AquaTech Reparos', 'encerrado', '2026-12-02'),
      { ...orcamento('o2', 'Hidrofix Soluções', 'aceito', '2026-12-03'), idContrato: 'c-77' },
    ]);

    const [aceito, encerrado] = cards();
    const [link] = verContratoDe(aceito);
    expect(link.getAttribute('href')).toBe('/cliente/contratos/c-77');
    expect(link.className).toBe('btn btn--primario orcamento__acao');
    expect(aceito.classList).toContain('orcamento--com-acao');
    expect(verContratoDe(encerrado)).toHaveLength(0);
    expect(verContratoDe(tela)).toHaveLength(1);
  });

  it('deve mostrar o link Ver contrato na janela de detalhes do aceito (CA-08)', async () => {
    await responder(pedido('encerrada'), [
      { ...orcamento('o2', 'Hidrofix Soluções', 'aceito', '2026-12-03'), idContrato: 'c-77' },
    ]);
    await abrirJanela(cards()[0]);

    const [link] = verContratoDe(janela());
    expect(link.getAttribute('href')).toBe('/cliente/contratos/c-77');
    expect(aceitarDe(janela())).toHaveLength(0);
  });

  it('não mostra Ver contrato no aceito sem o idContrato nem nos orçamentos que não foram aceitos', async () => {
    await responder(pedido('encerrada'), [
      orcamento('o1', 'AquaTech Reparos', 'encerrado', '2026-12-02'),
      orcamento('o2', 'Hidrofix Soluções', 'aceito', '2026-12-03'),
    ]);
    expect(verContratoDe(tela)).toHaveLength(0);
    expect(cards()[0].classList).not.toContain('orcamento--com-acao');
    await abrirJanela(cards()[0]);
    expect(verContratoDe(janela())).toHaveLength(0);
  });

  it('não mostra Ver contrato nos orçamentos disponíveis do pedido aberto', async () => {
    await responder(pedido(), [
      { ...orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03'), idContrato: 'c-77' },
    ]);
    expect(verContratoDe(tela)).toHaveLength(0);
    expect(aceitarDe(cards()[0])).toHaveLength(1);
  });

  it('usa as classes globais de página, card e etiqueta (CA-03)', async () => {
    await responder(pedido(), [orcamento('o1', 'Hidrofix Soluções', 'pendente', '2026-12-03')]);

    expect(tela.querySelector('.pagina__cabecalho .btn')!.className).toBe('btn btn--voltar');
    expect(tela.querySelector('h1')!.className).toBe('pagina__titulo');
    expect(tela.querySelector('.pedido__card')!.classList).toContain('card');
    expect(tela.querySelector('.pedido__titulo .etiqueta')!.className).toBe('etiqueta etiqueta--info');
    const [card] = cards();
    expect(card.classList).toContain('card');
    expect(card.classList).toContain('card--interativo');
    expect(etiquetaDe(card).className).toBe('etiqueta etiqueta--info');
    expect(tela.querySelector('app-janela')).not.toBeNull();
    expect(/\p{Extended_Pictographic}/u.test(tela.textContent ?? '')).toBe(false);
  });
});
