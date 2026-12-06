import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { LoginComponent } from './login.component';

// Token sem idPrestador no payload: o AuthService manda para a área da cliente.
const TOKEN_CLIENTE = `x.${btoa(JSON.stringify({ idCliente: 'c1' }))}.y`;

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let http: HttpTestingController;
  let router: Router;
  let tela: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(LoginComponent);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  const campo = (id: string) => tela.querySelector<HTMLInputElement>(`#${id}`)!;
  const botaoOlho = () => tela.querySelector<HTMLButtonElement>('.campo__acao')!;

  async function digitar(id: string, valor: string) {
    campo(id).value = valor;
    campo(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('não mostra o que foi inventado: Google, Apple, prestadores ativos, rodapé e outra marca', () => {
    const texto = tela.textContent!;

    expect(texto).not.toContain('Google');
    expect(texto).not.toContain('Apple');
    expect(texto).not.toContain('prestadores ativos');
    expect(texto).not.toContain('Privacidade');
    expect(texto).not.toContain('corporativo');
    expect(campo('email').placeholder).toBe('voce@email.com');
    expect(tela.querySelector('footer')).toBeNull();
  });

  it('usa as classes globais de formulário, campo, botão e aviso', async () => {
    expect(tela.querySelector('form')!.classList).toContain('formulario');
    expect(campo('email').classList).toContain('campo__controle');
    expect(campo('senha').classList).toContain('campo__controle');
    expect(campo('email').closest('.campo__caixa')).not.toBeNull();
    expect(campo('senha').closest('.campo__caixa')).not.toBeNull();

    const enviar = tela.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(enviar.className).toBe('btn btn--primario btn--bloco');
    expect(enviar.textContent!.trim()).toBe('Entrar');

    await digitar('email', 'ana@email.com');
    await digitar('senha', 'errada1');
    enviar.click();
    http.expectOne(r => r.url.endsWith('/login')).flush('não', { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();

    const aviso = tela.querySelector('.aviso.aviso--erro')!;
    expect(aviso.textContent!.trim()).toBe('Email ou senha inválidos');
    expect(aviso.getAttribute('role')).toBe('alert');
  });

  it('mostra e esconde a senha pelo botão do olho', async () => {
    expect(campo('senha').type).toBe('password');
    expect(botaoOlho().getAttribute('aria-label')).toBe('Mostrar senha');
    expect(botaoOlho().getAttribute('aria-pressed')).toBe('false');

    botaoOlho().click();
    await fixture.whenStable();
    expect(campo('senha').type).toBe('text');
    expect(botaoOlho().getAttribute('aria-label')).toBe('Esconder senha');
    expect(botaoOlho().getAttribute('aria-pressed')).toBe('true');

    botaoOlho().click();
    await fixture.whenStable();
    expect(campo('senha').type).toBe('password');
  });

  it('envia e-mail e senha e leva a cliente à home', async () => {
    await digitar('email', 'ana@email.com');
    await digitar('senha', 'segredo1');
    tela.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    const req = http.expectOne(r => r.url.endsWith('/login'));
    expect(req.request.body).toEqual({ email: 'ana@email.com', senha: 'segredo1' });
    req.flush(TOKEN_CLIENTE);
    await fixture.whenStable();

    expect(router.navigate).toHaveBeenCalledWith(['/cliente/home']);
  });
});
