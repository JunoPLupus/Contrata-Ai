import { Component, ElementRef, ViewEncapsulation, inject, input, signal, viewChild } from '@angular/core';

let proximoId = 0;

/**
 * Botão que abre um painel com links ou botões (padrão "disclosure": `aria-expanded` + `aria-controls`).
 *
 * O conteúdo do botão vem com o atributo `gatilho`; o resto é o painel:
 *
 *   <app-menu-suspenso rotulo="Menu da conta">
 *     <span gatilho>…avatar…</span>
 *     <a class="menu-suspenso__item" routerLink="…">…</a>
 *   </app-menu-suspenso>
 *
 * Fecha ao escolher um item, com Esc (o foco volta ao botão) e com clique fora.
 */
@Component({
  selector: 'app-menu-suspenso',
  standalone: true,
  templateUrl: './menu-suspenso.component.html',
  styleUrl: './menu-suspenso.component.scss',
  // Sem encapsulamento: as classes do painel (`menu-suspenso__item`…) valem para o conteúdo projetado.
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'menu-suspenso',
    '(document:click)': 'aoClicarNaPagina($event)',
    '(document:keydown.escape)': 'aoApertarEsc()',
  },
})
export class MenuSuspensoComponent {
  /** Nome acessível do botão (ele só mostra o gatilho, ex.: o avatar). */
  readonly rotulo = input.required<string>();

  readonly aberto = signal(false);
  readonly idPainel = `menu-suspenso-${proximoId++}`;

  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly botao = viewChild.required<ElementRef<HTMLButtonElement>>('botao');

  alternar(): void {
    this.aberto.update(aberto => !aberto);
  }

  aoClicarNaPagina(evento: MouseEvent): void {
    if (!this.elemento.nativeElement.contains(evento.target as Node)) this.aberto.set(false);
  }

  aoApertarEsc(): void {
    if (!this.aberto()) return;
    this.aberto.set(false);
    this.botao().nativeElement.focus();
  }

  aoClicarNoPainel(evento: MouseEvent): void {
    if ((evento.target as HTMLElement).closest('a, button')) this.aberto.set(false);
  }
}
