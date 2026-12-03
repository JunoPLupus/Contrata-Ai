import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { faBoxArchive, faClock, faFolderOpen } from '@fortawesome/free-solid-svg-icons';

import { Aba, AbasComponent } from './abas.component';

@Component({
  standalone: true,
  imports: [AbasComponent],
  template: `
    <app-abas rotulo="Situação dos pedidos" [abas]="abas" [(ativa)]="aba">
      <p id="conteudo">Conteúdo da aba {{ aba() }}</p>
    </app-abas>
  `,
})
class TelaDeTeste {
  readonly abas: Aba[] = [
    { id: 'abertos', rotulo: 'Abertos', icone: faFolderOpen },
    { id: 'andamento', rotulo: 'Em andamento', icone: faClock },
    { id: 'encerrados', rotulo: 'Encerrados', icone: faBoxArchive },
  ];
  readonly aba = signal('abertos');
}

// Sem detectChanges manual: o teste só vê o que o app zoneless agenda sozinho (signals).
describe('AbasComponent', () => {
  let fixture: ComponentFixture<TelaDeTeste>;
  let tela: HTMLElement;

  const lista = () => tela.querySelector<HTMLElement>('[role="tablist"]')!;
  const abas = () => Array.from(tela.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const aba = (rotulo: string) => abas().find(a => a.textContent!.trim() === rotulo)!;
  const painel = () => tela.querySelector<HTMLElement>('[role="tabpanel"]')!;

  async function apertar(alvo: HTMLElement, tecla: string) {
    alvo.dispatchEvent(new KeyboardEvent('keydown', { key: tecla, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  }

  // Confere a aba ativa por todos os lados: estado da tela, ARIA, Tab, traço e painel.
  function esperarAtiva(rotulo: string, id: string) {
    expect(fixture.componentInstance.aba()).toBe(id);
    for (const a of abas()) {
      const ativa = a === aba(rotulo);
      expect(a.getAttribute('aria-selected')).toBe(String(ativa));
      expect(a.getAttribute('tabindex')).toBe(ativa ? '0' : '-1');
      expect(a.classList.contains('abas__aba--ativa')).toBe(ativa);
    }
    expect(painel().getAttribute('aria-labelledby')).toBe(aba(rotulo).id);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TelaDeTeste] }).compileComponents();
    fixture = TestBed.createComponent(TelaDeTeste);
    tela = fixture.nativeElement as HTMLElement;
    document.body.appendChild(tela);
    await fixture.whenStable();
  });

  afterEach(() => tela.remove());

  it('desenha as abas com ícone e rótulo, a da tela ativa e o painel com o conteúdo', () => {
    expect(lista().getAttribute('aria-label')).toBe('Situação dos pedidos');
    expect(abas().map(a => a.textContent!.trim())).toEqual(['Abertos', 'Em andamento', 'Encerrados']);
    for (const a of abas()) {
      expect(a.querySelector('fa-icon svg')).not.toBeNull();
      expect(a.getAttribute('aria-controls')).toBe(painel().id);
    }
    esperarAtiva('Abertos', 'abertos');
    expect(painel().querySelector('#conteudo')!.textContent!.trim()).toBe('Conteúdo da aba abertos');
  });

  it('o clique troca a aba ativa da tela', async () => {
    aba('Encerrados').click();
    await fixture.whenStable();

    esperarAtiva('Encerrados', 'encerrados');
    expect(painel().querySelector('#conteudo')!.textContent!.trim()).toBe('Conteúdo da aba encerrados');
  });

  it('a tela escolhe a aba ativa', async () => {
    fixture.componentInstance.aba.set('andamento');
    await fixture.whenStable();

    esperarAtiva('Em andamento', 'andamento');
  });

  it('as setas trocam de aba e levam o foco, dando a volta nas pontas', async () => {
    aba('Abertos').focus();

    await apertar(aba('Abertos'), 'ArrowRight');
    esperarAtiva('Em andamento', 'andamento');
    expect(document.activeElement).toBe(aba('Em andamento'));

    await apertar(aba('Em andamento'), 'ArrowRight');
    await apertar(aba('Encerrados'), 'ArrowRight');
    esperarAtiva('Abertos', 'abertos');
    expect(document.activeElement).toBe(aba('Abertos'));

    await apertar(aba('Abertos'), 'ArrowLeft');
    esperarAtiva('Encerrados', 'encerrados');
    expect(document.activeElement).toBe(aba('Encerrados'));
  });

  it('Home e End vão para a primeira e a última aba; outra tecla não troca', async () => {
    await apertar(aba('Abertos'), 'End');
    esperarAtiva('Encerrados', 'encerrados');
    expect(document.activeElement).toBe(aba('Encerrados'));

    await apertar(aba('Encerrados'), 'Home');
    esperarAtiva('Abertos', 'abertos');
    expect(document.activeElement).toBe(aba('Abertos'));

    await apertar(aba('Abertos'), 'ArrowDown');
    esperarAtiva('Abertos', 'abertos');
  });
});
