import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faPaperPlane, faTag, faTags } from '@fortawesome/free-solid-svg-icons';
import { Router } from '@angular/router';
import { SolicitacoesService } from '../../../core/services/solicitacoes.service';
import { Categoria } from '../../../core/models/categoria.model';

@Component({
  selector: 'app-solicitar-orcamento',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FaIconComponent],
  templateUrl: './solicitar-orcamento.component.html',
  styleUrl: './solicitar-orcamento.component.scss',
})
export class SolicitarOrcamentoComponent implements OnInit {
  readonly icones = {
    categoria: faTag,
    subcategoria: faTags,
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
    // Só da tela: o pai agrupa; quem vai para a API é a subcategoria (id_categoria).
    id_categoria_pai: ['', Validators.required],
    id_categoria: [{ value: '', disabled: true }, Validators.required],
    descricao: ['', [Validators.required, Validators.minLength(10)]],
  });
  protected get paiControl() { return this.form.controls.id_categoria_pai; }
  protected get categoriaControl() { return this.form.controls.id_categoria; }
  protected get descricaoControl() { return this.form.controls.descricao; }

  private readonly idPai = toSignal(this.paiControl.valueChanges, { initialValue: '' });
  protected readonly subcategorias = computed(() =>
    this.categorias().find(c => this.idDe(c) === this.idPai())?.subcategorias ?? []
  );

  protected idDe(categoria: Categoria): string {
    return categoria.id ?? categoria._id;
  }

  ngOnInit(): void {
    this.solicitacoesService.getCategorias().subscribe({
      next: (cats) => this.categorias.set(cats ?? []),
      error: () => this.erroCategorias.set('Não foi possível carregar as categorias.'),
    });
    this.paiControl.valueChanges.subscribe(idPai => {
      // Trocar o pai invalida a subcategoria escolhida.
      this.categoriaControl.setValue('');
      if (idPai) this.categoriaControl.enable();
      else this.categoriaControl.disable();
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
