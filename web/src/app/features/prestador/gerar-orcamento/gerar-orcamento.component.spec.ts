import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';

import { GerarOrcamentoComponent } from './gerar-orcamento.component';

const SOLICITACAO = {
  id: 'sol-1', idCliente: 'cli', idCategoria: 'sub-pedreiro',
  descricao: 'Preciso construir um muro', status: 'aberta', dataSolicitacao: '2026-12-01T12:00:00.000Z',
};

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('GerarOrcamentoComponent', () => {
  let fixture: ComponentFixture<GerarOrcamentoComponent>;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GerarOrcamentoComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ idSolicitacao: 'sol-1' }) } } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(GerarOrcamentoComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  async function carregarSolicitacao() {
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/solicitacoes/sol-1')).flush(SOLICITACAO);
    await fixture.whenStable();
  }

  async function digitar(id: string, valor: string) {
    const el = tela.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!;
    el.value = valor;
    el.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  // Unidade do prazo (ng-select sem pesquisa): abre com mousedown e escolhe clicando no item.
  const campoUnidade = () => tela.querySelector<HTMLElement>('.prazo-row__unidade ng-select')!;
  const unidadeEscolhida = () => campoUnidade().querySelector('.ng-value-label')?.textContent!.trim() ?? '';

  async function escolherUnidade(unidade: 'horas' | 'dias') {
    campoUnidade().querySelector('.ng-select-container')!
      .dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await fixture.whenStable();
    Array.from(tela.querySelectorAll<HTMLElement>('.ng-dropdown-panel .ng-option'))
      .find(el => el.textContent!.trim() === unidade)!.click();
    await fixture.whenStable();
  }

  async function enviar() {
    tela.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
  }

  const post = () => http.expectOne(r => r.method === 'POST' && r.url.endsWith('/orcamentos'));

  it('deve mostrar a descrição e a data da solicitação (CA-01)', async () => {
    await carregarSolicitacao();

    const coluna = tela.querySelector('.solicitacao-card')!.textContent!;
    expect(coluna).toContain('Preciso construir um muro');
    expect(coluna).toContain('01/12/2026');
    for (const inventado of ['Localização', 'Preferência de período', 'Fotos', '#001']) {
      expect(coluna).not.toContain(inventado);
    }
  });

  it('deve enviar no contrato da API e voltar para Pedidos (CA-02)', async () => {
    await carregarSolicitacao();
    await digitar('valorEstimado', '1500');
    await digitar('prazo', '3');
    await digitar('observacoes', 'Material por conta da cliente.');
    await enviar();

    const req = post();
    expect(req.request.body).toEqual({
      idSolicitacao: 'sol-1',
      valorEstimado: 1500,
      prazoEstimadoHoras: 72,
      descricao: 'Material por conta da cliente.',
    });
    req.flush({ id: 'orc-1' });
    await fixture.whenStable();
    expect(router.navigate).toHaveBeenCalledWith(['/prestador/hub']);

    // Sem observações, o corpo não leva `descricao`.
    await digitar('observacoes', '');
    await enviar();
    const semObs = post();
    expect(semObs.request.body).not.toHaveProperty('descricao');
    semObs.flush({ id: 'orc-2' });
  });

  it('deve converter o prazo em dias ou horas para horas (CA-03)', async () => {
    await carregarSolicitacao();
    expect(unidadeEscolhida()).toBe('dias');
    await digitar('valorEstimado', '200');
    await digitar('prazo', '3');
    expect(tela.querySelector('#prazo-total')!.textContent).toContain('3 dias');

    await escolherUnidade('horas');
    await digitar('prazo', '5');
    expect(tela.querySelector('#prazo-total')!.textContent).toContain('5 h');
    await enviar();

    const req = post();
    expect(req.request.body.prazoEstimadoHoras).toBe(5);
    req.flush({ id: 'orc-1' });
  });

  it('deve barrar valor, prazo e observações inválidos (CA-04)', async () => {
    await carregarSolicitacao();
    const casos: [string, string, string][] = [
      ['valorEstimado', '', 'Valor é obrigatório.'],
      ['valorEstimado', '0.5', 'O valor mínimo é R$ 1,00.'],
      ['prazo', '', 'Informe um prazo inteiro, a partir de 1.'],
      ['prazo', '0', 'Informe um prazo inteiro, a partir de 1.'],
      ['prazo', '1.5', 'Informe um prazo inteiro, a partir de 1.'],
      ['observacoes', 'abc', 'Use de 5 a 500 caracteres, ou deixe em branco.'],
      ['observacoes', 'x'.repeat(501), 'Use de 5 a 500 caracteres, ou deixe em branco.'],
    ];
    for (const [campo, valor, mensagem] of casos) {
      await digitar('valorEstimado', '200');
      await digitar('prazo', '2');
      await digitar('observacoes', '');
      await digitar(campo, valor);
      await enviar();
      http.expectNone(r => r.method === 'POST');
      expect(tela.textContent, `${campo}="${valor.slice(0, 10)}"`).toContain(mensagem);
    }
  });

  it('deve mostrar a mensagem da API quando o envio falha (CA-05)', async () => {
    await carregarSolicitacao();
    await digitar('valorEstimado', '200');
    await digitar('prazo', '2');
    await enviar();
    post().flush(
      { message: "Só é possível enviar orçamento para solicitações com status 'aberta'." },
      { status: 422, statusText: 'Unprocessable Entity' },
    );
    await fixture.whenStable();
    expect(tela.textContent).toContain("Só é possível enviar orçamento para solicitações com status 'aberta'.");

    await enviar();
    post().flush(null, { status: 500, statusText: 'Erro' });
    await fixture.whenStable();
    expect(tela.textContent).toContain('Erro ao enviar orçamento. Tente novamente.');
  });

  it('deve mostrar só o que existe na tela (CA-06)', async () => {
    await carregarSolicitacao();

    expect(tela.querySelector('h1')!.textContent!.trim()).toBe('Fazer orçamento');
    expect(tela.textContent).toContain('Voltar para Pedidos');
    for (const inventado of ['Gerar Orçamento', 'Salvar Rascunho', 'ServiFlow', 'Amanhã', 'Próximos 2 dias', 'Data Prevista']) {
      expect(tela.textContent).not.toContain(inventado);
    }
    expect(tela.querySelector('.page-header__breadcrumb')).toBeNull();

    tela.querySelector<HTMLButtonElement>('.btn--voltar')!.click();
    expect(router.navigate).toHaveBeenCalledWith(['/prestador/hub']);
  });

  // Ícones do Font Awesome viram <svg data-icon="nome">; emoji não pode sobrar na tela.
  const icones = () => Array.from(tela.querySelectorAll('fa-icon svg')).map(s => s.getAttribute('data-icon'));
  const temEmoji = () => /\p{Extended_Pictographic}/u.test(tela.textContent ?? '');

  it('usa os ícones do Font Awesome, sem emoji (CA-15)', async () => {
    await carregarSolicitacao();

    expect(icones()).toEqual(expect.arrayContaining(['angle-left', 'file-lines', 'calendar-days', 'clock']));
    expect(temEmoji()).toBe(false);
  });

  // Classes globais de src/styles/: as telas não redefinem botão, campo e card no próprio SCSS.
  it('usa as classes globais de página, botão, campo e card (CA-15)', async () => {
    await carregarSolicitacao();

    expect(tela.querySelector('h1')!.classList).toContain('pagina__titulo');
    expect(tela.querySelector('.btn.btn--voltar')).not.toBeNull();
    expect(tela.querySelector('button[type="submit"]')!.className).toBe('btn btn--primario btn--bloco');
    expect(tela.querySelectorAll('.card')).toHaveLength(2);
    expect(tela.querySelectorAll('.campo')).toHaveLength(3);
    expect(tela.querySelectorAll('.campo__caixa .campo__controle')).toHaveLength(3);
    expect(tela.querySelectorAll('.campo__caixa ng-select')).toHaveLength(1);
  });

  it('deve escolher a unidade do prazo no campo de seleção e enviar em horas (CA-15)', async () => {
    await carregarSolicitacao();
    await digitar('valorEstimado', '200');
    await digitar('prazo', '2');

    // Sem pesquisa: o campo não tem onde digitar, só a lista.
    expect(campoUnidade().querySelector<HTMLInputElement>('input')?.readOnly ?? true).toBe(true);
    await escolherUnidade('horas');
    expect(unidadeEscolhida()).toBe('horas');
    await escolherUnidade('dias');
    expect(unidadeEscolhida()).toBe('dias');
    await enviar();

    const req = post();
    expect(req.request.body.prazoEstimadoHoras).toBe(48);
    req.flush({ id: 'orc-1' });
  });
});
