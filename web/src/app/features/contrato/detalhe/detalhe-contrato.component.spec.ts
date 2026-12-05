import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';

import { DetalheContratoComponent } from './detalhe-contrato.component';
import { provideLocalePtBr } from '../../../core/locale';

const DESCRICAO = 'Preciso levantar um muro de 6 metros no fundo do quintal, com reboco dos dois lados.';

const contrato = (dados: object = {}) => ({
  id: 'k1', idSolicitacao: 's1', idOrcamento: 'o1', idCliente: 'c1', idPrestador: 'p1',
  status: 'aguardando_inicio',
  dataAceite: '2026-12-05T12:00:00.000Z',
  prazoEstimado: '2026-12-08T12:00:00.000Z',
  cienciaPagamento: true, whatsappLiberado: true,
  descricaoSolicitacao: DESCRICAO,
  valorEstimado: 1800,
  nomeCliente: 'Juno Piazza',
  nomePrestador: 'Carlos Pereira',
  whatsappPrestador: '(63) 99999-0002',
  ...dados,
});

// JWT de mentira: o front só lê o payload (o meio), sem conferir a assinatura.
const tokenDeTeste = (payload: object) => `cabecalho.${btoa(JSON.stringify(payload))}.assinatura`;

// O Angular põe um espaço que não quebra (U+00A0) depois do "R$"; o teste compara com o espaço comum.
const texto = (el: Element | null) => (el?.textContent ?? '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('DetalheContratoComponent (detalhe do contrato)', () => {
  let fixture: ComponentFixture<DetalheContratoComponent>;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  // O `data.perfil` fica na rota da área, acima da rota do detalhe (como em `app.routes.ts`).
  async function abrir(perfil: 'cliente' | 'prestador') {
    await TestBed.configureTestingModule({
      imports: [DetalheContratoComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideLocalePtBr(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'k1' }),
              pathFromRoot: [{ data: {} }, { data: { perfil } }, { data: {} }],
            },
          },
        },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(DetalheContratoComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  }

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  async function responder(dados: object = {}) {
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/contratos/k1')).flush(contrato(dados));
    await fixture.whenStable();
  }

  async function falhar(status: number) {
    http.expectOne(r => r.method === 'GET' && r.url.endsWith('/contratos/k1'))
      .flush({ message: 'Erro' }, { status, statusText: 'Erro' });
    await fixture.whenStable();
  }

  const aviso = () => tela.querySelector('.aviso--info');
  const cardWhatsapp = () => tela.querySelector('.contrato__whatsapp');
  const linkWhatsapp = () => tela.querySelector<HTMLAnchorElement>('.contrato__whatsapp a');
  const etiqueta = () => tela.querySelector('.contrato__titulo .etiqueta')!;

  async function clicarVoltar() {
    tela.querySelector<HTMLButtonElement>('.btn--voltar')!.click();
    await fixture.whenStable();
  }

  describe('na área do prestador', () => {
    beforeEach(() => abrir('prestador'));

    it('deve mostrar ao prestador o resumo do contrato e o aviso de contato pelo WhatsApp (CA-09)', async () => {
      await responder();

      expect(texto(tela.querySelector('.pagina__sobretitulo'))).toBe('Meu contrato');
      expect(texto(tela.querySelector('h1'))).toBe('Detalhes do contrato');
      expect(texto(etiqueta())).toBe('Aguardando início');
      expect(texto(tela.querySelector('.contrato__inicial'))).toBe('J');
      expect(texto(tela.querySelector('.contrato__nome'))).toBe('Juno Piazza');
      expect(texto(tela.querySelector('.contrato__descricao'))).toBe(DESCRICAO);
      expect(texto(tela.querySelector('.contrato__valor'))).toBe('R$ 1.800,00');
      const datas = Array.from(tela.querySelectorAll('.contrato__data')).map(texto);
      expect(datas).toEqual(['05/12/26', '08/12/26']);
      expect(texto(aviso())).toBe(
        'A cliente vai entrar em contato pelo WhatsApp para combinar os detalhes do serviço.',
      );
      expect(cardWhatsapp()).toBeNull();
    });

    it('o aviso some no contrato concluído e no cancelado', async () => {
      await responder({ status: 'concluido' });
      expect(aviso()).toBeNull();

      fixture.componentInstance.carregar();
      await responder({ status: 'cancelado' });
      expect(aviso()).toBeNull();
    });

    it('o aviso continua em andamento e aguardando confirmação', async () => {
      await responder({ status: 'em_andamento' });
      expect(aviso()).not.toBeNull();

      fixture.componentInstance.carregar();
      await responder({ status: 'aguardando_confirmacao' });
      expect(aviso()).not.toBeNull();
    });

    it('sem o nome da cliente, mostra "Cliente"', async () => {
      await responder({ nomeCliente: undefined });

      expect(texto(tela.querySelector('.contrato__nome'))).toBe('Cliente');
      expect(texto(tela.querySelector('.contrato__inicial'))).toBe('C');
    });

    it('contrato que não existe (404) leva a "Meus contratos" do prestador', async () => {
      await falhar(404);

      expect(router.navigate).toHaveBeenCalledWith(['/prestador/contratos'], { replaceUrl: true });
    });

    it('"Voltar" leva o prestador ao hub', async () => {
      await responder();
      await clicarVoltar();

      expect(router.navigate).toHaveBeenCalledWith(['/prestador/hub']);
    });
  });

  describe('na área da cliente', () => {
    beforeEach(() => abrir('cliente'));

    it('mostra o prestador, o número e o link do WhatsApp com a mensagem padrão', async () => {
      await responder({ descricaoSolicitacao: 'Levantar um muro de 6 metros, com reboco.' });

      expect(texto(tela.querySelector('.contrato__nome'))).toBe('Carlos Pereira');
      expect(texto(tela.querySelector('.contrato__inicial'))).toBe('C');
      expect(texto(cardWhatsapp()!.querySelector('.contrato__rotulo'))).toBe('WhatsApp do prestador');
      expect(texto(tela.querySelector('.contrato__numero'))).toBe('(63) 99999-0002');
      const link = linkWhatsapp()!;
      expect(texto(link)).toBe('Conversar no WhatsApp');
      expect(link.getAttribute('href')).toBe(
        'https://wa.me/5563999990002?text=Ol%C3%A1%2C%20Carlos%20Pereira!%20Aceitei%20o%20seu%20or%C3%A7amento'
        + '%20no%20ContrataA%C3%AD%20para%3A%20Levantar%20um%20muro%20de%206%20metros%2C%20com%20reboco.',
      );
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(aviso()).toBeNull();
    });

    it('a mensagem corta a descrição nos primeiros 80 caracteres, com "…"', async () => {
      const longa = 'Trocar todo o piso da sala e da cozinha por porcelanato, com rodapé e rejunte, mais o nivelamento.';
      await responder({ descricaoSolicitacao: longa });

      const mensagem = new URL(linkWhatsapp()!.href).searchParams.get('text');
      expect(mensagem).toBe(
        'Olá, Carlos Pereira! Aceitei o seu orçamento no ContrataAí para: '
        + 'Trocar todo o piso da sala e da cozinha por porcelanato, com rodapé e rejunte, m…',
      );
    });

    it('o card do WhatsApp continua no contrato concluído e no cancelado', async () => {
      await responder({ status: 'concluido' });
      expect(cardWhatsapp()).not.toBeNull();

      fixture.componentInstance.carregar();
      await responder({ status: 'cancelado' });
      expect(cardWhatsapp()).not.toBeNull();
    });

    it('sem whatsappPrestador (contrato antigo), o card do WhatsApp não aparece', async () => {
      await responder({ whatsappPrestador: undefined });

      expect(cardWhatsapp()).toBeNull();
      expect(tela.querySelector('.contrato__resumo')).not.toBeNull();
    });

    it('sem o nome do prestador, mostra "Prestador"', async () => {
      await responder({ nomePrestador: undefined });

      expect(texto(tela.querySelector('.contrato__nome'))).toBe('Prestador');
      expect(new URL(linkWhatsapp()!.href).searchParams.get('text')).toMatch(/^Olá, Prestador! /);
    });

    it('rótulo e tom da etiqueta de cada status', async () => {
      const esperados: [string, string, string][] = [
        ['aguardando_inicio', 'Aguardando início', 'etiqueta--info'],
        ['em_andamento', 'Em andamento', 'etiqueta--info'],
        ['aguardando_confirmacao', 'Aguardando confirmação', 'etiqueta--info'],
        ['concluido', 'Concluído', 'etiqueta--sucesso'],
        ['cancelado', 'Cancelado', 'etiqueta--erro'],
      ];
      for (const [i, [status, rotulo, tom]] of esperados.entries()) {
        if (i > 0) fixture.componentInstance.carregar();
        await responder({ status });
        expect(texto(etiqueta())).toBe(rotulo);
        expect(etiqueta().classList).toContain(tom);
      }
    });

    it('"Voltar" leva a cliente ao pedido de origem', async () => {
      await responder();
      await clicarVoltar();

      expect(router.navigate).toHaveBeenCalledWith(['/cliente/pedidos', 's1']);
    });

    it('com erro da API (500), mostra a mensagem e tenta de novo', async () => {
      await falhar(500);

      expect(texto(tela.querySelector('.error-state [role="alert"]'))).toBe('Não foi possível carregar o contrato.');
      const tentar = tela.querySelector<HTMLButtonElement>('.error-state button')!;
      expect(texto(tentar)).toBe('Tentar novamente');

      tentar.click();
      await responder();
      expect(tela.querySelector('.error-state')).toBeNull();
      expect(texto(tela.querySelector('.contrato__nome'))).toBe('Carlos Pereira');
    });

    it('contrato de outra pessoa (403) leva a "Meus contratos" da cliente, sem o id no histórico', async () => {
      await falhar(403);

      expect(router.navigate).toHaveBeenCalledWith(['/cliente/contratos'], { replaceUrl: true });
      expect(tela.querySelector('.error-state')).toBeNull();
    });

    it('contrato que não existe (404) leva a "Meus contratos" da cliente', async () => {
      await falhar(404);

      expect(router.navigate).toHaveBeenCalledWith(['/cliente/contratos'], { replaceUrl: true });
      expect(tela.querySelector('.error-state')).toBeNull();
    });

    it('usa as classes globais de página, card, etiqueta e botão', async () => {
      await responder();

      expect(tela.querySelector('h1')!.classList).toContain('pagina__titulo');
      expect(tela.querySelector('.contrato__resumo')!.classList).toContain('card');
      expect(cardWhatsapp()!.classList).toContain('card');
      expect(etiqueta().classList).toContain('etiqueta');
      expect(linkWhatsapp()!.className).toBe('btn btn--primario');
    });
  });
  // Pela app, os links já levam à área certa; isto cobre a URL digitada na área errada.
  describe('aberto na área que não é o papel da pessoa no contrato', () => {
    const naoTrocou = () => expect(router.navigate).not.toHaveBeenCalled();

    it('o prestador do contrato, na área da cliente, vai para a área do prestador', async () => {
      localStorage.setItem('token', tokenDeTeste({ idCliente: 'outra-pessoa', idPrestador: 'p1' }));
      await abrir('cliente');
      await responder();

      expect(router.navigate).toHaveBeenCalledWith(['/prestador/contratos', 'k1'], { replaceUrl: true });
      expect(cardWhatsapp()).toBeNull();
      expect(tela.querySelector('.contrato__nome')).toBeNull();
    });

    it('a cliente do contrato, na área do prestador, vai para a área da cliente', async () => {
      localStorage.setItem('token', tokenDeTeste({ idCliente: 'c1', idPrestador: 'p-dela' }));
      await abrir('prestador');
      await responder();

      expect(router.navigate).toHaveBeenCalledWith(['/cliente/contratos', 'k1'], { replaceUrl: true });
      expect(aviso()).toBeNull();
    });

    it('na área certa, fica', async () => {
      localStorage.setItem('token', tokenDeTeste({ idCliente: 'outra-pessoa', idPrestador: 'p1' }));
      await abrir('prestador');
      await responder();

      naoTrocou();
      expect(texto(tela.querySelector('.contrato__nome'))).toBe('Juno Piazza');
    });

    it('sem o papel reconhecido pelo token (as duas partes), fica na área da URL', async () => {
      localStorage.setItem('token', tokenDeTeste({ idCliente: 'c1', idPrestador: 'p1' }));
      await abrir('cliente');
      await responder();

      naoTrocou();
      expect(cardWhatsapp()).not.toBeNull();
    });
  });
});
