import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { HubPrestadorComponent } from './hub-prestador.component';

const solicitacao = (id: string, descricao: string, idPrestadorDireto?: string) => ({
  id, idCliente: 'cli', idCategoria: 'sub-pedreiro', idPrestadorDireto, descricao,
  status: 'aberta', dataSolicitacao: '2026-12-01T12:00:00.000Z',
});

const orcamento = (id: string, idSolicitacao: string, status: string) => ({
  id, idSolicitacao, idPrestador: 'eu', valorEstimado: 1800, prazoEstimadoHoras: 24, status,
  dataCriacao: '2026-12-01T12:00:00.000Z',
});

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('HubPrestadorComponent', () => {
  let fixture: ComponentFixture<HubPrestadorComponent>;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HubPrestadorComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(HubPrestadorComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  const disponiveis = () => http.expectOne(r => r.url.endsWith('/solicitacoes/disponiveis'));
  const orcamentos = () => http.expectOne(r => r.method === 'GET' && r.url.endsWith('/orcamentos'));

  async function responder(sols: unknown[], orcs: unknown[] = []) {
    disponiveis().flush(sols);
    orcamentos().flush(orcs);
    await fixture.whenStable();
  }

  const secao = (idTitulo: string) => tela.querySelector(`#${idTitulo}`)!.closest('section')!;
  const cards = (idTitulo: string) => Array.from(secao(idTitulo).querySelectorAll('.sol-card'));

  // O pedido direto ficou fora da demo (task 05 da spec do fluxo): a direta que /disponiveis trouxer não aparece.
  it('deve mostrar só as gerais vindas de /disponiveis, sem as diretas (CA-01)', async () => {
    await responder([
      solicitacao('s-geral', 'Levantar um muro'),
      solicitacao('s-direta', 'Trocar o piso da varanda', 'eu'),
    ]);

    expect(cards('gerais-titulo').map(c => c.querySelector('.sol-card__desc')!.textContent!.trim())).toEqual(['Levantar um muro']);
    expect(tela.querySelector('#diretas-titulo')).toBeNull();
    expect(tela.textContent).not.toContain('Trocar o piso da varanda');
    expect(tela.textContent).not.toContain('Direto para você');
    expect(tela.textContent).not.toContain('Exemplo');
    http.expectNone(r => r.url.includes('tipo=direto'));
  });

  it('deve mostrar o estado vazio quando não há pedido geral, mesmo com diretas (CA-02)', async () => {
    await responder([solicitacao('s-direta', 'Trocar o piso da varanda', 'eu')]);

    expect(cards('gerais-titulo')).toHaveLength(0);
    expect(tela.querySelector('.cards-grid')).toBeNull();
    const vazio = secao('gerais-titulo').querySelector('app-estado-vazio')!;
    expect(vazio.querySelector('.estado-vazio__titulo')!.textContent!.trim()).toBe('Nenhum pedido disponível');
    expect(vazio.querySelector('.estado-vazio__texto')!.textContent!.trim())
      .toBe('Nenhuma solicitação disponível nas suas categorias.');
    expect(vazio.querySelector('.estado-vazio__icone fa-icon')).not.toBeNull();
    expect(vazio.querySelector('button')).toBeNull();
  });

  it('não mostra o estado vazio quando há pedido geral', async () => {
    await responder([solicitacao('s-geral', 'Levantar um muro')]);

    expect(tela.querySelector('app-estado-vazio')).toBeNull();
  });

  it('deve marcar a solicitação já orçada e manter o link das outras (CA-03)', async () => {
    await responder(
      [solicitacao('s-orcada', 'Levantar um muro'), solicitacao('s-nova', 'Rebocar a parede')],
      [orcamento('o1', 's-orcada', 'pendente')],
    );

    const [orcada, nova] = cards('gerais-titulo').map(c => c.querySelector('button')!);
    expect(orcada.textContent!.trim()).toBe('Orçamento enviado');
    expect(orcada.disabled).toBe(true);
    expect(nova.textContent!.trim()).toBe('Fazer orçamento');

    nova.click();
    expect(router.navigate).toHaveBeenCalledWith(['/prestador/gerar-orcamento'], { queryParams: { idSolicitacao: 's-nova' } });
  });

  it('deve mostrar a tela Pedidos sem a tabela de orçamentos (CA-04)', async () => {
    await responder(
      [solicitacao('s1', 'Levantar um muro')],
      [orcamento('o1', 's1', 'pendente'), orcamento('o2', 's-encerrada', 'aceito')],
    );

    expect(tela.querySelector('h1')!.textContent!.trim()).toBe('Pedidos');
    expect(tela.textContent).toContain('Pedidos abertos nas categorias dos seus serviços.');
    expect(tela.textContent).not.toContain('Central de Oportunidades');
    expect(tela.textContent).not.toContain('Meus orçamentos enviados');
    expect(tela.querySelector('table')).toBeNull();
    http.expectNone(r => /\/solicitacoes\/(?!disponiveis)[^/]+$/.test(r.url));
  });

  it('deve avisar quando os dados não carregam (CA-06)', async () => {
    const reqOrcamentos = orcamentos();
    disponiveis().flush(null, { status: 500, statusText: 'Erro' });
    await fixture.whenStable();
    expect(reqOrcamentos.cancelled).toBe(true);

    expect(tela.textContent).toContain('Erro ao carregar dados. Tente novamente.');
    expect(tela.querySelector('.error-state button')!.textContent).toContain('Tentar novamente');
  });

  // Ícones do Font Awesome viram <svg data-icon="nome">; emoji não pode sobrar na tela.
  const icones = () => Array.from(tela.querySelectorAll('fa-icon svg')).map(s => s.getAttribute('data-icon'));
  const temEmoji = () => /\p{Extended_Pictographic}/u.test(tela.textContent ?? '');

  it('usa os ícones do Font Awesome, sem emoji (CA-15)', async () => {
    await responder([solicitacao('s1', 'Levantar um muro')]);

    expect(icones()).toContain('calendar-days');
    expect(temEmoji()).toBe(false);
  });

  // Classes globais de src/styles/: as telas não redefinem botão, card e etiqueta no próprio SCSS.
  it('usa as classes globais de página, botão, card e etiqueta (CA-15)', async () => {
    // Um pedido orçado e um não orçado: os dois ramos do botão aparecem.
    await responder(
      [
        solicitacao('s-geral', 'Levantar um muro'),
        solicitacao('s-geral-orcada', 'Rebocar a parede'),
      ],
      [orcamento('o1', 's-geral-orcada', 'pendente')],
    );

    expect(tela.querySelector('h1')!.classList).toContain('pagina__titulo');
    expect(cards('gerais-titulo')).toHaveLength(2);
    for (const card of cards('gerais-titulo')) {
      expect(card.classList).toContain('card');
      expect(card.querySelector('button')!.className).toBe('btn btn--primario');
      expect(card.querySelector('.etiqueta.etiqueta--sucesso')!.textContent!.trim()).toBe('aberta');
    }
  });

  it('usa o botão global no erro de carregamento (CA-15)', async () => {
    orcamentos();
    disponiveis().flush(null, { status: 500, statusText: 'Erro' });
    await fixture.whenStable();

    expect(tela.querySelector('.error-state button')!.className).toBe('btn btn--primario');
  });
});
