import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { CadastroComponent } from './cadastro.component';

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('CadastroComponent', () => {
  let fixture: ComponentFixture<CadastroComponent>;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CadastroComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(CadastroComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  // Token da conta nova: tem cliente e prestador, como o POST /clientes-prestadores cria.
  const TOKEN = `x.${btoa(JSON.stringify({ idCliente: 'c1', idPrestador: 'p1' }))}.y`;
  const responderLogin = () => http.expectOne(r => r.url.endsWith('/login'));

  const campo = (id: string) => tela.querySelector<HTMLInputElement>(`#${id}`)!;
  const botaoOlho = () => tela.querySelector<HTMLButtonElement>('.campo__acao')!;
  const enviar = () => tela.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const botaoPerfil = (rotulo: string) =>
    Array.from(tela.querySelectorAll<HTMLButtonElement>('[aria-label="Tipo de perfil"] button'))
      .find(b => b.textContent!.trim() === rotulo)!;

  async function digitar(id: string, valor: string) {
    campo(id).value = valor;
    campo(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function preencher() {
    await digitar('nome', 'Ana Souza');
    await digitar('email', 'ana@email.com');
    await digitar('whatsapp', '63999990000');
    await digitar('senha', 'segredo12');
  }

  it('não mostra o que foi inventado: entrar com rede social, cards, selo, termos, rodapé e outra marca', () => {
    const texto = tela.textContent!;

    for (const inventado of ['Google', 'Apple', 'Microsoft', 'Segurança Total', 'Velocidade Pulse',
      'SERTIFLO', 'ServiFlow', 'Termos de Uso', 'corporativo', 'maior rede', 'Privacidade']) {
      expect(texto).not.toContain(inventado);
    }
    expect(campo('email').placeholder).toBe('voce@email.com');
    expect(tela.querySelector('input[type="checkbox"]')).toBeNull();
    expect(tela.querySelector('footer')).toBeNull();
  });

  it('usa as classes globais de formulário, campo, botão e aviso', async () => {
    expect(tela.querySelector('form')!.classList).toContain('formulario');
    for (const id of ['nome', 'email', 'whatsapp', 'senha']) {
      expect(campo(id).classList).toContain('campo__controle');
      expect(campo(id).closest('.campo__caixa')).not.toBeNull();
    }
    expect(enviar().className).toBe('btn btn--primario btn--bloco');
    expect(enviar().textContent!.trim()).toBe('Criar conta');

    await preencher();
    enviar().click();
    http.expectOne(r => r.url.endsWith('/clientes-prestadores'))
      .flush('erro', { status: 422, statusText: 'Unprocessable Entity' });
    await fixture.whenStable();

    const aviso = tela.querySelector('.aviso.aviso--erro')!;
    expect(aviso.textContent!.trim()).toBe('Erro ao cadastrar. Verifique os dados e tente novamente.');
    expect(aviso.getAttribute('role')).toBe('alert');
  });

  it('mostra o motivo que a API devolve quando recusa o cadastro', async () => {
    await preencher();
    enviar().click();
    http.expectOne(r => r.url.endsWith('/clientes-prestadores'))
      .flush({ message: 'Este cadastro já existe.' }, { status: 422, statusText: 'Unprocessable Entity' });
    await fixture.whenStable();

    expect(tela.querySelector('.aviso--erro')!.textContent!.trim()).toBe('Este cadastro já existe.');
  });

  it('mostra e esconde a senha pelo botão do olho', async () => {
    expect(campo('senha').type).toBe('password');
    expect(botaoOlho().getAttribute('aria-label')).toBe('Mostrar senha');

    botaoOlho().click();
    await fixture.whenStable();
    expect(campo('senha').type).toBe('text');
    expect(botaoOlho().getAttribute('aria-label')).toBe('Esconder senha');
    expect(botaoOlho().getAttribute('aria-pressed')).toBe('true');

    botaoOlho().click();
    await fixture.whenStable();
    expect(campo('senha').type).toBe('password');
  });

  it('envia os dados com o perfil escolhido, sem aceite de termos, entra e leva à área do perfil', async () => {
    expect(botaoPerfil('Cliente').getAttribute('aria-pressed')).toBe('true');
    botaoPerfil('Prestador').click();
    await fixture.whenStable();
    expect(botaoPerfil('Prestador').getAttribute('aria-pressed')).toBe('true');
    expect(botaoPerfil('Cliente').getAttribute('aria-pressed')).toBe('false');

    await preencher();
    enviar().click();

    const req = http.expectOne(r => r.url.endsWith('/clientes-prestadores'));
    expect(req.request.body).toEqual({
      nome: 'Ana Souza',
      email: 'ana@email.com',
      whatsapp: '63999990000',
      senha: 'segredo12',
      perfilEscolhido: 'prestador',
    });
    req.flush({});

    const login = responderLogin();
    expect(login.request.body).toEqual({ email: 'ana@email.com', senha: 'segredo12' });
    login.flush(TOKEN);
    await fixture.whenStable();

    expect(localStorage.getItem('token')).toBe(TOKEN);
    expect(router.navigate).toHaveBeenCalledWith(['/prestador/hub']);
  });

  it('leva ao login quando o cadastro dá certo e só a entrada falha', async () => {
    await preencher();
    enviar().click();
    http.expectOne(r => r.url.endsWith('/clientes-prestadores')).flush({});
    responderLogin().flush('erro', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(tela.querySelector('.aviso--erro')).toBeNull();
  });

  it('cadastra sem o WhatsApp, marcado como opcional, sem mandar o campo (CA-22)', async () => {
    expect(tela.querySelector('label[for="whatsapp"]')!.textContent!.replace(/\s+/g, ' ').trim())
      .toBe('WhatsApp (opcional)');

    await digitar('nome', 'Ana Souza');
    await digitar('email', 'ana@email.com');
    await digitar('senha', 'segredo12');
    expect(enviar().disabled).toBe(false);
    enviar().click();

    const req = http.expectOne(r => r.url.endsWith('/clientes-prestadores'));
    expect(req.request.body).not.toHaveProperty('whatsapp');
    req.flush({});
    responderLogin().flush(TOKEN);
    await fixture.whenStable();

    expect(router.navigate).toHaveBeenCalledWith(['/cliente/home']);
  });
});
