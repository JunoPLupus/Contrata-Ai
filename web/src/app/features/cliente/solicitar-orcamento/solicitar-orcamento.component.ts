import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgSelectComponent, NgLabelTemplateDirective, NgOptgroupTemplateDirective } from '@ng-select/ng-select';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faPaperPlane, faTag } from '@fortawesome/free-solid-svg-icons';
import { Router } from '@angular/router';
import { SolicitacoesService } from '../../../core/services/solicitacoes.service';
import { Categoria } from '../../../core/models/categoria.model';
import { combinaComBusca } from '../../../shared/utils/busca';

/** Item do campo de categoria: uma subcategoria, com o nome da categoria (pai) que a agrupa. */
interface OpcaoCategoria {
  id: string;
  nome: string;
  categoria: string;
}

@Component({
  selector: 'app-solicitar-orcamento',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, FaIconComponent,
    NgSelectComponent, NgLabelTemplateDirective, NgOptgroupTemplateDirective,
  ],
  templateUrl: './solicitar-orcamento.component.html',
  styleUrl: './solicitar-orcamento.component.scss',
})
export class SolicitarOrcamentoComponent implements OnInit {
  readonly icones = {
    categoria: faTag,
    voltar: faArrowLeft,
    enviar: faPaperPlane,
  };

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly solicitacoesService = inject(SolicitacoesService);
  protected submitted = false;

  // O app é zoneless: tudo o que chega por subscribe e aparece na tela fica em signal.
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly erroCategorias = signal('');
  protected readonly loading = signal(false);
  protected readonly erro = signal('');

  protected readonly form = this.fb.group({
    // Só a subcategoria vai para a API (id_categoria); a categoria (pai) só agrupa a lista.
    // null, não '': com '' o ng-select procura um item de id vazio e mostra um rótulo em branco.
    id_categoria: [null as string | null, Validators.required],
    descricao: ['', [Validators.required, Validators.minLength(10)]],
  });
  protected get categoriaControl() { return this.form.controls.id_categoria; }
  protected get descricaoControl() { return this.form.controls.descricao; }

  // As categorias vêm com as subcategorias aninhadas; o campo quer uma lista só, agrupada pelo nome do pai.
  protected readonly opcoes = computed<OpcaoCategoria[]>(() =>
    this.categorias().flatMap(cat =>
      (cat.subcategorias ?? []).map(sub => ({ id: sub.id, nome: sub.nome, categoria: cat.nome }))
    )
  );

  // A pesquisa acha pela subcategoria ou pela categoria, sem diferenciar acento nem maiúscula.
  protected readonly buscar = (termo: string, opcao: OpcaoCategoria) =>
    combinaComBusca(termo, opcao.nome, opcao.categoria);

  ngOnInit(): void {
    this.solicitacoesService.getCategorias().subscribe({
      next: (cats) => this.categorias.set(cats ?? []),
      error: () => this.erroCategorias.set('Não foi possível carregar as categorias.'),
    });
  }
  onSubmit(): void {
    this.submitted = true;
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.loading.set(true);
    this.erro.set('');
    // Só pedido geral: o pedido direto vai nascer no perfil do prestador.
    this.solicitacoesService.criar({
      idCategoria: v.id_categoria!,
      tipo: 'geral',
      descricao: v.descricao!,
    }).subscribe({
      next: () => this.router.navigate(['/cliente/home']),
      error: (e: HttpErrorResponse) => {
        this.loading.set(false);
        this.erro.set(e.error?.message || 'Erro ao enviar solicitação. Tente novamente.');
      },
    });
  }
  voltar(): void {
    this.router.navigate(['/cliente/home']);
  }
}
