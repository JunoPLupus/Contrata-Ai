import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MenuSuspensoComponent } from './menu-suspenso.component';

@Component({
  standalone: true,
  imports: [MenuSuspensoComponent],
  template: `
    <p id="fora">fora do menu</p>
    <app-menu-suspenso rotulo="Menu da conta">
      <span gatilho>J</span>
      <p id="texto">texto do painel</p>
      <button type="button" id="item">Sair</button>
    </app-menu-suspenso>
  `,
})
class TelaDeTeste {}

describe('MenuSuspensoComponent', () => {
  let fixture: ComponentFixture<TelaDeTeste>;
  let tela: HTMLElement;

  const botao = () => tela.querySelector<HTMLButtonElement>('.menu-suspenso__botao')!;
  const painel = () => tela.querySelector<HTMLElement>('.menu-suspenso__painel')!;

  async function abrir() {
    botao().click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TelaDeTeste] }).compileComponents();
    fixture = TestBed.createComponent(TelaDeTeste);
    tela = fixture.nativeElement as HTMLElement;
    document.body.appendChild(tela);
    await fixture.whenStable();
  });

  afterEach(() => tela.remove());

  it('começa fechado, com o gatilho dentro do botão e o rótulo acessível', () => {
    expect(botao().textContent!.trim()).toBe('J');
    expect(botao().getAttribute('aria-label')).toBe('Menu da conta');
    expect(botao().getAttribute('aria-expanded')).toBe('false');
    expect(botao().getAttribute('aria-controls')).toBe(painel().id);
    expect(painel().hidden).toBe(true);
  });

  it('abre e fecha pelo botão', async () => {
    await abrir();
    expect(botao().getAttribute('aria-expanded')).toBe('true');
    expect(painel().hidden).toBe(false);

    await abrir();
    expect(painel().hidden).toBe(true);
  });

  it('fecha com Esc e devolve o foco ao botão', async () => {
    await abrir();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(painel().hidden).toBe(true);
    expect(document.activeElement).toBe(botao());
  });

  it('fecha com clique fora, mas não com clique no texto do painel', async () => {
    await abrir();

    tela.querySelector<HTMLElement>('#texto')!.click();
    await fixture.whenStable();
    expect(painel().hidden).toBe(false);

    tela.querySelector<HTMLElement>('#fora')!.click();
    await fixture.whenStable();
    expect(painel().hidden).toBe(true);
  });

  it('fecha ao escolher um item', async () => {
    await abrir();

    tela.querySelector<HTMLButtonElement>('#item')!.click();
    await fixture.whenStable();

    expect(painel().hidden).toBe(true);
  });
});
