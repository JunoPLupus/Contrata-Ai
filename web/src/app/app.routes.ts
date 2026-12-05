import { isDevMode } from '@angular/core';
import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { authGuard } from './core/guards/auth.guard';
import { prestadorGuard } from './core/guards/prestador.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'cadastro',
    loadComponent: () =>
      import('./features/auth/cadastro/cadastro.component').then(m => m.CadastroComponent),
  },
  {
    path: 'cliente',
    canActivate: [authGuard],
    data: { perfil: 'cliente' },
    loadComponent: () =>
      import('./shared/layouts/logado/logado-layout.component').then(m => m.LogadoLayoutComponent),
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'home',
        loadComponent: () =>
          import('./features/cliente/home/home.component').then(m => m.HomeComponent),
      },
      {
        path: 'solicitar-orcamento',
        loadComponent: () =>
          import('./features/cliente/solicitar-orcamento/solicitar-orcamento.component').then(m => m.SolicitarOrcamentoComponent),
      },
      {
        path: 'pedidos/:id',
        loadComponent: () =>
          import('./features/cliente/pedido/pedido.component').then(m => m.PedidoComponent),
      },
      {
        path: 'contratos/:id',
        loadComponent: () =>
          import('./features/contrato/detalhe/detalhe-contrato.component').then(m => m.DetalheContratoComponent),
      },
      { path: '**', redirectTo: 'home' },
    ],
  },
  {
    path: 'prestador',
    // Sem idPrestador no token, volta para a área de cliente (a API devolveria 403 no hub).
    canActivate: [authGuard, prestadorGuard],
    data: { perfil: 'prestador' },
    loadComponent: () =>
      import('./shared/layouts/logado/logado-layout.component').then(m => m.LogadoLayoutComponent),
    children: [
      { path: '', redirectTo: 'hub', pathMatch: 'full' },
      {
        path: 'hub',
        loadComponent: () =>
          import('./features/prestador/hub/hub-prestador.component').then(m => m.HubPrestadorComponent),
      },
      {
        path: 'gerar-orcamento',
        loadComponent: () =>
          import('./features/prestador/gerar-orcamento/gerar-orcamento.component').then(m => m.GerarOrcamentoComponent),
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/prestador/perfil/perfil-prestador.component').then(m => m.PerfilPrestadorComponent),
      },
      {
        path: 'servicos',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/prestador/servicos/servicos.component').then(m => m.ServicosComponent),
      },
      {
        path: 'contratos/:id',
        loadComponent: () =>
          import('./features/contrato/detalhe/detalhe-contrato.component').then(m => m.DetalheContratoComponent),
      },
      { path: '**', redirectTo: 'hub' },
    ],
  },
  {
    // Vitrine dos componentes, só em desenvolvimento: no build de produção não casa e cai no '**'.
    path: 'vitrine',
    canMatch: [() => isDevMode()],
    loadComponent: () =>
      import('./features/vitrine/vitrine.component').then(m => m.VitrineComponent),
  },
  { path: '**', redirectTo: 'login' },
];
