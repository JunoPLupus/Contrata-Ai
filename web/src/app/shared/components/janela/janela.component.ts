import { Component, ElementRef, afterRenderEffect, input, output, viewChild } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

/**
 * Janela (modal) sobre o `<dialog>` nativo: o navegador cuida do foco preso, do Esc e do fundo escuro.
 *
 *   <app-janela rotulo="Orçamento de Hidrofix" [aberta]="!!selecionado()" (fechada)="selecionado.set(null)">
 *     …conteúdo…
 *   </app-janela>
 *
 * A tela guarda se está aberta; a janela avisa quando fecha (pelo "X", pelo Esc ou clicando fora), e a tela
 * precisa voltar o `aberta` para `false` no `(fechada)`.
 */
@Component({
  selector: 'app-janela',
  standalone: true,
  imports: [FaIconComponent],
  templateUrl: './janela.component.html',
  styleUrl: './janela.component.scss',
})
export class JanelaComponent {
  readonly aberta = input.required<boolean>();
  /** Nome acessível da janela (o leitor de tela anuncia ao abrir). */
  readonly rotulo = input.required<string>();
  readonly fechada = output<void>();

  readonly icones = { fechar: faXmark };

  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  constructor() {
    // Depois da renderização: o <dialog> já existe e o conteúdo projetado já está nele.
    afterRenderEffect(() => {
      const dialogo = this.dialogo().nativeElement;
      if (this.aberta() && !dialogo.open) dialogo.showModal();
      else if (!this.aberta() && dialogo.open) dialogo.close();
    });
  }

  fechar(): void {
    this.dialogo().nativeElement.close();
  }

  /** O clique no fundo escuro cai no próprio <dialog>; o conteúdo fica num bloco interno que ocupa a janela. */
  aoClicar(evento: MouseEvent): void {
    if (evento.target === this.dialogo().nativeElement) this.fechar();
  }
}
