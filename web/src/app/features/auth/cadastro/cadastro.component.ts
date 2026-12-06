import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faAngleRight, faBolt, faEnvelope, faEye, faEyeSlash, faLock, faMobileScreen, faScrewdriverWrench, faUser,
} from '@fortawesome/free-solid-svg-icons';
import { CadastroPayload, PerfilCadastro } from '../../../core/models/cadastro.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FaIconComponent],
  templateUrl: './cadastro.component.html',
  styleUrl: './cadastro.component.scss',
})
export class CadastroComponent {
  readonly icones = {
    logo: faBolt,
    cliente: faUser,
    prestador: faScrewdriverWrench,
    nome: faUser,
    email: faEnvelope,
    whatsapp: faMobileScreen,
    senha: faLock,
    mostrarSenha: faEye,
    esconderSenha: faEyeSlash,
    enviar: faAngleRight,
  };

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly perfilSelecionado = signal<PerfilCadastro>('cliente');
  protected readonly senhaVisivel = signal(false);
  protected readonly submitted = signal(false);
  protected readonly loading = signal(false);
  protected readonly erro = signal('');

  protected readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    whatsapp: [''],
    senha: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected get nomeControl() { return this.form.controls.nome; }
  protected get emailControl() { return this.form.controls.email; }
  protected get senhaControl() { return this.form.controls.senha; }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;

    const v = this.form.value;
    const payload: CadastroPayload = {
      nome: v.nome!,
      email: v.email!,
      ...(v.whatsapp?.trim() && { whatsapp: v.whatsapp.trim() }),
      senha: v.senha!,
      perfilEscolhido: this.perfilSelecionado(),
    };

    this.loading.set(true);
    this.erro.set('');

    // Cadastrou: entra com o mesmo e-mail e senha e vai para a área do perfil escolhido (a conta nova tem as
    // duas). Se só o login falhar, a conta já existe: vai para o login, como antes.
    this.authService.cadastrar(payload).pipe(
      switchMap(() => this.authService.login(payload.email, payload.senha).pipe(
        tap(token => this.authService.salvarToken(token)),
        map(() => (this.perfilSelecionado() === 'prestador' ? '/prestador/hub' : '/cliente/home')),
        catchError(() => of('/login')),
      )),
    ).subscribe({
      next: destino => {
        this.loading.set(false);
        this.router.navigate([destino]);
      },
      // A API explica o motivo (ex.: e-mail já cadastrado, WhatsApp inválido); sem ele, a mensagem genérica.
      error: (e: HttpErrorResponse) => {
        this.loading.set(false);
        this.erro.set(e.error?.message ?? 'Erro ao cadastrar. Verifique os dados e tente novamente.');
      },
    });
  }
}
