"""Comandos de git do fluxo de trabalho das tasks (o "iniciar", o "encerrar" e a conferência dos commits).

Só estes comandos, e nenhum outro: o que muda o repositório (`pull --ff-only`, `switch -c`) é a exceção da
regra de Git do AGENTS.md, restrita ao script do "iniciar"; o resto só lê. Cada função recebe a pasta do
repositório (os testes usam um repositório temporário).
"""

import subprocess
from dataclasses import dataclass
from pathlib import Path


def _git(repo: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["git", *args], cwd=repo, capture_output=True, text=True)


def _saida(processo: subprocess.CompletedProcess) -> str:
    """stdout + stderr, sem linhas vazias nas pontas (o git escreve a causa de uma falha no stderr)."""
    return "\n".join(p.strip() for p in (processo.stdout, processo.stderr) if p.strip())


def pending_files(repo: Path) -> list[str]:
    """Arquivos alterados, novos (não ignorados) ou removidos, como o `git status --porcelain` os lista."""
    processo = _git(repo, "status", "--porcelain")
    if processo.returncode != 0:
        raise RuntimeError(_saida(processo))
    return [linha[3:] for linha in processo.stdout.splitlines() if linha.strip()]


def current_branch(repo: Path) -> str:
    """Nome da branch ativa ("" com HEAD destacado)."""
    processo = _git(repo, "branch", "--show-current")
    if processo.returncode != 0:
        raise RuntimeError(_saida(processo))
    return processo.stdout.strip()


def branch_exists(repo: Path, nome: str) -> bool:
    """A branch local `nome` existe."""
    return _git(repo, "rev-parse", "--verify", "--quiet", f"refs/heads/{nome}").returncode == 0


def pull_ff_only(repo: Path) -> tuple[bool, str]:
    """`git pull --ff-only`: (deu certo, mensagem do git). A falha (divergência, rede, autenticação) volta com
    a mensagem do próprio git, sem tradução."""
    processo = _git(repo, "pull", "--ff-only")
    return processo.returncode == 0, _saida(processo)


def switch_create(repo: Path, nome: str) -> None:
    """`git switch -c <nome>`: cria a branch a partir do HEAD e a deixa ativa."""
    processo = _git(repo, "switch", "-c", nome)
    if processo.returncode != 0:
        raise RuntimeError(_saida(processo))


@dataclass(frozen=True)
class BranchCommit:
    """Um commit da branch: hash curto (8), título e arquivos como (letra do status, caminho): 'A', 'M', 'D'…
    Sem detecção de renomeação: um arquivo que mudou de pasta aparece como 'D' no caminho antigo e 'A' no novo."""
    sha: str
    titulo: str
    arquivos: tuple[tuple[str, str], ...]


_SEP_COMMIT, _SEP_CAMPO = "\x1e", "\x1f"


def branch_commits(repo: Path, base: str = "main") -> list[BranchCommit]:
    """Commits de `<base>..HEAD`, do mais antigo para o mais novo (só leitura: `git log --reverse --no-renames
    --name-status`). RuntimeError com a mensagem do git se o log falhar (ex.: `base` inexistente)."""
    processo = _git(repo, "-c", "core.quotepath=off", "log", "--reverse", "--no-renames", "--name-status",
                    f"--format={_SEP_COMMIT}%H{_SEP_CAMPO}%s", f"{base}..HEAD")
    if processo.returncode != 0:
        raise RuntimeError(_saida(processo))
    commits = []
    for bloco in processo.stdout.split(_SEP_COMMIT)[1:]:
        cabecalho, _, resto = bloco.partition("\n")
        sha, _, titulo = cabecalho.partition(_SEP_CAMPO)
        arquivos = tuple((linha.split("\t", 1)[0][:1], linha.split("\t", 1)[1])
                         for linha in resto.splitlines() if "\t" in linha)
        commits.append(BranchCommit(sha[:8], titulo.strip(), arquivos))
    return commits


def head_sha(repo: Path) -> str:
    """SHA curto (8) do HEAD."""
    processo = _git(repo, "rev-parse", "--short=8", "HEAD")
    if processo.returncode != 0:
        raise RuntimeError(_saida(processo))
    return processo.stdout.strip()
