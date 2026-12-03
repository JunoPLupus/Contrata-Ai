import { Component, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';

/**
 * Lista vazia: ícone (opcional, num círculo), título, texto (opcional) e a ação que a tela quiser.
 *
 *   <app-estado-vazio [icone]="icones.pedidos" titulo="Nenhum pedido" texto="Que tal fazer o primeiro?">
 *     <a class="btn btn--primario" routerLink="…">Fazer pedido</a>
 *   </app-estado-vazio>
 *
 * O título é um <p> com destaque, não um heading: o estado vazio não entra na hierarquia de títulos da tela.
 */
@Component({
  selector: 'app-estado-vazio',
  standalone: true,
  imports: [FaIconComponent],
  templateUrl: './estado-vazio.component.html',
  styleUrl: './estado-vazio.component.scss',
})
export class EstadoVazioComponent {
  readonly titulo = input.required<string>();
  readonly texto = input<string>();
  readonly icone = input<IconDefinition>();
}
