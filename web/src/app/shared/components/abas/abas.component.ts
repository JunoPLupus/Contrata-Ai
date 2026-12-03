import { Component, ElementRef, input, model, viewChildren } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';

export interface Aba {
  id: string;
  rotulo: string;
  icone: IconDefinition;
}

let proximoId = 0;

/**
 * Abas com ícone e rótulo, traço sob a ativa e um painel com o conteúdo que a tela colocar
 * (padrão ARIA de abas: só a ativa entra no Tab; ←/→, Home e End trocam de aba).
 *
 *   <app-abas rotulo="Situação dos pedidos" [abas]="abas" [(ativa)]="aba">
 *     …lista filtrada pela aba…
 *   </app-abas>
 *
 * Quem guarda a aba ativa é a tela (`[(ativa)]`); o componente só desenha e avisa a troca.
 */
@Component({
  selector: 'app-abas',
  standalone: true,
  imports: [FaIconComponent],
  templateUrl: './abas.component.html',
  styleUrl: './abas.component.scss',
})
export class AbasComponent {
  /** Nome acessível da lista de abas (ex.: "Situação dos pedidos"). */
  readonly rotulo = input.required<string>();
  readonly abas = input.required<Aba[]>();
  readonly ativa = model.required<string>();

  readonly prefixoId = `abas-${proximoId++}`;

  private readonly botoes = viewChildren<ElementRef<HTMLButtonElement>>('aba');

  idAba(id: string): string {
    return `${this.prefixoId}-aba-${id}`;
  }

  get idPainel(): string {
    return `${this.prefixoId}-painel`;
  }

  aoApertarTecla(evento: KeyboardEvent, indice: number): void {
    const total = this.abas().length;
    const destino: Record<string, number> = {
      ArrowRight: (indice + 1) % total,
      ArrowLeft: (indice - 1 + total) % total,
      Home: 0,
      End: total - 1,
    };
    if (!(evento.key in destino)) return;

    evento.preventDefault();
    const novo = destino[evento.key];
    this.ativa.set(this.abas()[novo].id);
    this.botoes()[novo].nativeElement.focus();
  }
}
