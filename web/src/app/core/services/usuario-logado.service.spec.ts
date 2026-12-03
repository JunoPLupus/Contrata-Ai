import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { UsuarioLogadoService } from './usuario-logado.service';

describe('UsuarioLogadoService', () => {
  let servico: UsuarioLogadoService;
  let http: HttpTestingController;

  const buscaDoNome = () => http.expectOne(r => r.method === 'GET' && r.url.endsWith('/clientes'));

  beforeEach(() => {
    localStorage.setItem('token', 'token-da-juno');
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servico = TestBed.inject(UsuarioLogadoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('busca o nome uma vez só e manda o token', () => {
    servico.carregarNome();
    servico.carregarNome();

    const req = buscaDoNome();
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-da-juno');
    req.flush({ nome: 'Juno Piazza' });
    servico.carregarNome();

    expect(servico.nome()).toBe('Juno Piazza');
  });

  it('limpar apaga o nome e a próxima entrada busca de novo', () => {
    servico.carregarNome();
    buscaDoNome().flush({ nome: 'Juno Piazza' });

    servico.limpar();
    expect(servico.nome()).toBeNull();

    servico.carregarNome();
    buscaDoNome().flush({ nome: 'Juno Piazza' });
    expect(servico.nome()).toBe('Juno Piazza');
  });

  it('busca o nome da conta nova quando o token muda', () => {
    servico.carregarNome();
    buscaDoNome().flush({ nome: 'Juno Piazza' });

    localStorage.setItem('token', 'token-da-maria');
    servico.carregarNome();
    expect(servico.nome()).toBeNull();
    buscaDoNome().flush({ nome: 'Maria Souza' });

    expect(servico.nome()).toBe('Maria Souza');
  });

  it('ignora a resposta que chega depois do limpar', () => {
    servico.carregarNome();
    const req = buscaDoNome();

    servico.limpar();

    expect(req.cancelled).toBe(true);
    expect(servico.nome()).toBeNull();
  });

  it('fica sem nome se a busca falhar e tenta de novo na próxima entrada', () => {
    servico.carregarNome();
    buscaDoNome().flush('erro', { status: 500, statusText: 'Erro' });
    expect(servico.nome()).toBeNull();

    servico.carregarNome();
    buscaDoNome().flush({ nome: 'Juno Piazza' });
    expect(servico.nome()).toBe('Juno Piazza');
  });

  it('sem token, não busca nada', () => {
    localStorage.removeItem('token');
    servico.carregarNome();

    expect(servico.nome()).toBeNull();
  });
});
