import { Component, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowRightArrowLeft, faBolt, faChevronDown, faHandPointer, faHandshake, faArrowRightFromBracket, faUser,
} from '@fortawesome/free-solid-svg-icons';
import { AuthService } from '../../../core/services/auth.service';
import { UsuarioLogadoService } from '../../../core/services/usuario-logado.service';
import { MenuSuspensoComponent } from '../../components/menu-suspenso/menu-suspenso.component';

/** Perfil ativo = área da rota (`data: { perfil }` em `app.routes.ts`). */
export type Perfil = 'cliente' | 'prestador';

interface ItemMenu {
  rotulo: string;
  rota: string;
  icone: IconDefinition;
}

const AREAS: Record<Perfil, { rotulo: string; inicio: string; itens: ItemMenu[] }> = {
  cliente: {
    rotulo: 'Cliente',
    inicio: '/cliente/home',
    itens: [
      { rotulo: 'Meus Pedidos', rota: '/cliente/home', icone: faHandPointer },
      { rotulo: 'Meus Contratos', rota: '/cliente/contratos', icone: faHandshake },
    ],
  },
  prestador: {
    rotulo: 'Prestador',
    inicio: '/prestador/hub',
    itens: [
      { rotulo: 'Pedidos', rota: '/prestador/hub', icone: faHandPointer },
      { rotulo: 'Meus Contratos', rota: '/prestador/contratos', icone: faHandshake },
    ],
  },
};

/** Layout das duas áreas logadas: menu superior com os itens do perfil e o menu suspenso do avatar. */
@Component({
  selector: 'app-logado-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FaIconComponent, MenuSuspensoComponent],
  templateUrl: './logado-layout.component.html',
  styleUrl: './logado-layout.component.scss',
})
export class LogadoLayoutComponent implements OnInit {
  readonly icones = {
    logo: faBolt,
    usuario: faUser,
    seta: faChevronDown,
    mudarPerfil: faArrowRightArrowLeft,
    sair: faArrowRightFromBracket,
  };

  private readonly authService = inject(AuthService);
  private readonly usuarioLogado = inject(UsuarioLogadoService);
  private readonly router = inject(Router);

  readonly perfil: Perfil = inject(ActivatedRoute).snapshot.data['perfil'] === 'prestador' ? 'prestador' : 'cliente';
  readonly area = AREAS[this.perfil];
  readonly outraArea = AREAS[this.perfil === 'cliente' ? 'prestador' : 'cliente'];

  /** Sem `idPrestador` no token, a área do prestador não existe para a pessoa: "Mudar perfil" some. */
  readonly podeMudarPerfil = this.authService.getTipoUsuario() === 'prestador';

  readonly nome = this.usuarioLogado.nome;
  readonly inicial = computed(() => this.nome()?.charAt(0).toUpperCase() ?? '');
  /** Só o primeiro nome; sem nome (carregando ou erro), só "Olá!". */
  readonly saudacao = computed(() => {
    const primeiroNome = this.nome()?.split(/\s+/)[0];
    return primeiroNome ? `Olá, ${primeiroNome}!` : 'Olá!';
  });

  ngOnInit(): void {
    this.usuarioLogado.carregarNome();
  }

  sair(): void {
    this.authService.logout();
    this.usuarioLogado.limpar();
    this.router.navigate(['/login']);
  }
}
