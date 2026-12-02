import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { NgSelectComponent } from '@ng-select/ng-select';
import { faArrowLeft, faCalendarDays, faClock, faFileLines } from '@fortawesome/free-solid-svg-icons';
import { OrcamentosService } from '../../../core/services/orcamentos.service';
import { Solicitacao } from '../../../core/models/solicitacao.model';
import { PrazoHorasPipe } from '../../../shared/pipes/prazo-horas.pipe';
import { environment } from '../../../../environments/environment';

export type UnidadePrazo = 'horas' | 'dias';

const HORAS_POR_UNIDADE: Record<UnidadePrazo, number> = { horas: 1, dias: 24 };

const UNIDADES: UnidadePrazo[] = ['dias', 'horas'];

@Component({
  selector: 'app-gerar-orcamento',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PrazoHorasPipe, FaIconComponent, NgSelectComponent],
  templateUrl: './gerar-orcamento.component.html',
  styleUrl: './gerar-orcamento.component.scss',
})
export class GerarOrcamentoComponent implements OnInit {
  readonly icones = {
    descricao: faFileLines,
    data: faCalendarDays,
    prazo: faClock,
    voltar: faArrowLeft,
  };

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly orcamentosService = inject(OrcamentosService);

  private readonly idSolicitacao = this.route.snapshot.queryParamMap.get('idSolicitacao') ?? '';

  // O app é zoneless: tudo o que chega por subscribe e aparece na tela fica em signal.
  protected readonly solicitacao = signal<Solicitacao | null>(null);
  protected readonly erroSolicitacao = signal('');
  protected readonly loading = signal(false);
  protected readonly erro = signal('');
  protected submitted = false;
  protected readonly unidades = UNIDADES;

  protected readonly form = this.fb.group({
    valorEstimado: [null as number | null, [Validators.required, Validators.min(1)]],
    prazo: [null as number | null, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    unidadePrazo: ['dias' as UnidadePrazo],
    // `descricao` do orçamento na API: opcional, mas, se vier, de 5 a 500 caracteres.
    observacoes: ['', [Validators.minLength(5), Validators.maxLength(500)]],
  });

  protected get valorControl() { return this.form.controls.valorEstimado; }
  protected get prazoControl() { return this.form.controls.prazo; }
  protected get observacoesControl() { return this.form.controls.observacoes; }

  private readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  /** Prazo convertido para horas, como a API guarda (`null` enquanto o campo não é válido). */
  protected readonly prazoEmHoras = computed(() => {
    const { prazo, unidadePrazo } = this.valores();
    if (!prazo || prazo < 1 || !Number.isInteger(prazo)) return null;
    return prazo * HORAS_POR_UNIDADE[(unidadePrazo ?? 'dias') as UnidadePrazo];
  });

  ngOnInit(): void {
    const raw = localStorage.getItem('token') ?? '';
    const headers = { Authorization: `Bearer ${raw.replace(/^"|"$/g, '')}` };
    this.http.get<Solicitacao>(`${environment.apiUrl}/solicitacoes/${this.idSolicitacao}`, { headers }).subscribe({
      next: (s) => this.solicitacao.set(s),
      error: () => this.erroSolicitacao.set('Não foi possível carregar a solicitação.'),
    });
  }

  onEnviar(): void {
    this.submitted = true;
    const horas = this.prazoEmHoras();
    if (this.form.invalid || horas === null) return;

    const v = this.form.getRawValue();
    const observacoes = v.observacoes?.trim();

    this.loading.set(true);
    this.erro.set('');

    this.orcamentosService.criar({
      idSolicitacao: this.idSolicitacao,
      valorEstimado: v.valorEstimado!,
      prazoEstimadoHoras: horas,
      ...(observacoes ? { descricao: observacoes } : {}),
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/prestador/hub']);
      },
      error: (e: HttpErrorResponse) => {
        this.loading.set(false);
        this.erro.set(e.error?.message || 'Erro ao enviar orçamento. Tente novamente.');
      },
    });
  }

  voltar(): void {
    this.router.navigate(['/prestador/hub']);
  }
}
