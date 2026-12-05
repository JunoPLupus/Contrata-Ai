import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JanelaComponent } from './janela.component';
import { simularDialogoNoJsdom } from './janela.testing';

@Component({
  standalone: true,
  imports: [JanelaComponent],
  template: `
    <app-janela rotulo="Orçamento de Hidrofix" [aberta]="aberta()" (fechada)="aoFechar()">
      <p class="conteudo-de-teste">Inclui cimento, areia e blocos.</p>
    </app-janela>
  `,
})
class TelaDeTeste {
  readonly aberta = signal(false);
  fechamentos = 0;

  aoFechar(): void {
    this.fechamentos++;
    this.aberta.set(false);
  }
}

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('JanelaComponent', () => {
  let fixture: ComponentFixture<TelaDeTeste>;
  let tela: HTMLElement;

  const dialogo = () => tela.querySelector<HTMLDialogElement>('dialog')!;

  beforeAll(() => simularDialogoNoJsdom());

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TelaDeTeste] }).compileComponents();
    fixture = TestBed.createComponent(TelaDeTeste);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  async function abrir() {
    fixture.componentInstance.aberta.set(true);
    await fixture.whenStable();
  }

  it('abre quando a tela pede, com o nome acessível e o conteúdo projetado', async () => {
    expect(dialogo().open).toBe(false);

    await abrir();

    expect(dialogo().open).toBe(true);
    expect(dialogo().getAttribute('aria-label')).toBe('Orçamento de Hidrofix');
    expect(dialogo().querySelector('.conteudo-de-teste')!.textContent).toBe('Inclui cimento, areia e blocos.');
  });

  it('fecha pelo "X" e avisa a tela', async () => {
    await abrir();

    const fechar = dialogo().querySelector<HTMLButtonElement>('.janela__fechar')!;
    expect(fechar.getAttribute('aria-label')).toBe('Fechar');
    fechar.click();
    await fixture.whenStable();

    expect(dialogo().open).toBe(false);
    expect(fixture.componentInstance.fechamentos).toBe(1);
  });

  // No navegador, o Esc fecha o <dialog> e dispara o `close`; o jsdom não tem o Esc, então o teste fecha
  // como o navegador fecha e confere que a janela avisa a tela.
  it('avisa a tela quando o navegador fecha a janela (Esc)', async () => {
    await abrir();

    dialogo().close();
    await fixture.whenStable();

    expect(fixture.componentInstance.fechamentos).toBe(1);
    expect(fixture.componentInstance.aberta()).toBe(false);
  });

  it('fecha clicando fora (no fundo) e não fecha clicando no conteúdo', async () => {
    await abrir();

    dialogo().querySelector<HTMLElement>('.conteudo-de-teste')!.click();
    await fixture.whenStable();
    expect(dialogo().open).toBe(true);

    dialogo().click();
    await fixture.whenStable();
    expect(dialogo().open).toBe(false);
    expect(fixture.componentInstance.fechamentos).toBe(1);
  });

  it('fecha quando a tela pede', async () => {
    await abrir();

    fixture.componentInstance.aberta.set(false);
    await fixture.whenStable();

    expect(dialogo().open).toBe(false);
  });
});
