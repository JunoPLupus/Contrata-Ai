import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { faInbox } from '@fortawesome/free-solid-svg-icons';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';

import { EstadoVazioComponent } from './estado-vazio.component';

@Component({
  standalone: true,
  imports: [EstadoVazioComponent],
  template: `
    <app-estado-vazio [titulo]="titulo()" [texto]="texto()" [icone]="icone()">
      @if (comAcao()) {
        <button type="button" class="btn btn--primario">Fazer pedido</button>
      }
    </app-estado-vazio>
  `,
})
class TelaDeTeste {
  readonly titulo = signal('Nenhum pedido');
  readonly texto = signal<string | undefined>(undefined);
  readonly icone = signal<IconDefinition | undefined>(undefined);
  readonly comAcao = signal(false);
}

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('EstadoVazioComponent', () => {
  let fixture: ComponentFixture<TelaDeTeste>;
  let tela: HTMLElement;

  const bloco = () => tela.querySelector<HTMLElement>('app-estado-vazio')!;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TelaDeTeste] }).compileComponents();
    fixture = TestBed.createComponent(TelaDeTeste);
    tela = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('só com o título: sem ícone, sem texto e sem ação', () => {
    expect(bloco().querySelector('.estado-vazio__titulo')!.textContent!.trim()).toBe('Nenhum pedido');
    expect(bloco().querySelector('.estado-vazio__titulo')!.tagName).toBe('P');
    expect(bloco().querySelector('.estado-vazio__icone')).toBeNull();
    expect(bloco().querySelector('.estado-vazio__texto')).toBeNull();
    expect(bloco().querySelector('.estado-vazio__acoes')!.children).toHaveLength(0);
  });

  it('mostra o texto e o ícone no círculo, escondido do leitor de tela', async () => {
    fixture.componentInstance.texto.set('Que tal fazer o primeiro?');
    fixture.componentInstance.icone.set(faInbox);
    await fixture.whenStable();

    expect(bloco().querySelector('.estado-vazio__texto')!.textContent!.trim()).toBe('Que tal fazer o primeiro?');
    const circulo = bloco().querySelector('.estado-vazio__icone')!;
    expect(circulo.getAttribute('aria-hidden')).toBe('true');
    expect(circulo.querySelector('fa-icon svg')).not.toBeNull();
  });

  it('mostra a ação que a tela coloca dentro', async () => {
    fixture.componentInstance.comAcao.set(true);
    await fixture.whenStable();

    const acao = bloco().querySelector('.estado-vazio__acoes button')!;
    expect(acao.textContent!.trim()).toBe('Fazer pedido');
    expect(acao.classList).toContain('btn--primario');
  });
});
