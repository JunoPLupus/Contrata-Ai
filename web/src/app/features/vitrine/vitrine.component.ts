import { Component, computed, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faAngleLeft, faBoxArchive, faFolderOpen, faInbox, faPlus } from '@fortawesome/free-solid-svg-icons';

import { Aba, AbasComponent } from '../../shared/components/abas/abas.component';
import { EstadoVazioComponent } from '../../shared/components/estado-vazio/estado-vazio.component';
import { JanelaComponent } from '../../shared/components/janela/janela.component';

interface PedidoDeExemplo {
  descricao: string;
  status: 'aberta' | 'encerrada';
}

/**
 * Vitrine dos componentes da base visual, só em desenvolvimento (rota `/vitrine`, `canMatch` com
 * `isDevMode()`), para ver um componente antes de uma tela usá-lo. Dados de exemplo, sem API.
 * Apagar quando não servir mais (ver o guia de front).
 */
@Component({
  selector: 'app-vitrine',
  standalone: true,
  imports: [AbasComponent, EstadoVazioComponent, FaIconComponent, JanelaComponent],
  templateUrl: './vitrine.component.html',
  styleUrl: './vitrine.component.scss',
})
export class VitrineComponent {
  readonly abas: Aba[] = [
    { id: 'abertos', rotulo: 'Abertos', icone: faFolderOpen },
    { id: 'encerrados', rotulo: 'Encerrados', icone: faBoxArchive },
  ];
  readonly aba = signal('abertos');
  readonly icones = { vazio: faInbox, novo: faPlus, voltar: faAngleLeft };
  readonly janelaAberta = signal(false);

  // "Encerrados" sem nenhum, para ver as abas com o estado vazio.
  private readonly pedidos: PedidoDeExemplo[] = [
    { descricao: 'Instalar chuveiro elétrico no banheiro', status: 'aberta' },
    { descricao: 'Pintar a sala e o corredor', status: 'aberta' },
  ];

  readonly pedidosDaAba = computed(() =>
    this.pedidos.filter(p => (this.aba() === 'abertos') === (p.status === 'aberta')),
  );
}
