"""
A conferência dos commits de uma task: rode depois que o Juno disser que commitou (a saída do encerrar já mostra o
comando, com o caminho final da task). Só lê: não grava nada nem roda git que mude o repositório (CA-17).

Bloco único de checagens (a recusa mostra todos os problemas e não compara nada): status `concluída`; a branch
ativa é a do campo Branch da task.

Compara cada commit de "Commits entregues" (a primeira linha do bloco ```text e a lista "Arquivos:") com os commits
de `git log main..HEAD` (do mais antigo para o mais novo, sem detecção de renomeação) e com os arquivos alterados
que ficaram sem commit:

- pareamento primeiro pelo título exato; as sobras dos dois lados, pareadas pela posição, viram "título
  diferente"; o que ainda sobrar vira "commit a mais" (no git) ou "commit faltando" (entregue);
- cada commit confere a própria lista: arquivo no commit e fora da lista é "a mais"; na lista e fora do commit é
  "a menos"; o arquivo que o git pôs num commit em cuja lista ele não está, e que está na lista de outro, é
  apontado uma vez, como "no commit errado"; a divisão das linhas entre os commits não é conferida;
- arquivo alterado sem commit é "fora dos commits" (e não aparece também como "a menos");
- mudança de pasta do fluxo não é diferença: o arquivo apagado cujo destino em done/ foi adicionado no mesmo
  commit (avulsa em tasks/done/; spec em specs/done/) conta como o caminho novo; com a task numa spec em
  specs/done/, um caminho specs/<pasta>/… da lista vale como specs/done/<pasta>/…;
- um commit sem par em que só a pasta da spec da task muda para specs/done/ é o do encerramento da spec (seção 7
  da skill `spec`): sai como aviso, não como diferença.

Cada diferença que cita um commit do git mostra o hash curto dele. Saída: "Commits conferidos" (exit 0) ou a
lista de diferenças (exit 1), ou "Conferir recusado" com os problemas (exit 1).

Uso: python3 check_commits.py <caminho da task>
"""

import argparse
import importlib.util
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

_AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(_AQUI.parents[2] / "scripts" / "lib"))
import git_fluxo  # noqa: E402  (precisa do sys.path ajustado acima)
from git_fluxo import BranchCommit  # noqa: E402
from md_checks import SECAO_FECHAMENTO_TASK, DeliveredCommit, delivered_commits, refusal_lines  # noqa: E402
from projeto import get_project_root, read_text, relative_to_root  # noqa: E402

# O status e a branch são lidos como no encerrar (mesmas funções, mesmas mensagens).
_SPEC_FT = importlib.util.spec_from_file_location("finish_task", _AQUI / "finish_task.py")
ft = importlib.util.module_from_spec(_SPEC_FT)
_SPEC_FT.loader.exec_module(ft)

STATUS_PARA_CONFERIR = "concluída"
BASE = "main"
TASKS = ".agents/docs/tasks/"
SPECS = ".agents/docs/specs/"
DONE = "done"

BranchAtiva = Callable[[Path], str]
CommitsDaBranch = Callable[[Path], list[BranchCommit]]
Pendentes = Callable[[Path], list[str]]


# region Mudanças de pasta do fluxo

def flow_destination(caminho: str) -> str | None:
    """Para onde o fluxo move o arquivo: a avulsa (.agents/docs/tasks/<nome>.md) vai para tasks/done/; um arquivo
    da pasta de uma spec (.agents/docs/specs/<pasta>/…) vai para specs/done/<pasta>/…. None para o resto."""
    if caminho.startswith(TASKS):
        nome = caminho[len(TASKS):]
        return f"{TASKS}{DONE}/{nome}" if "/" not in nome and nome.endswith(".md") else None
    if caminho.startswith(SPECS):
        pasta, _, resto = caminho[len(SPECS):].partition("/")
        return f"{SPECS}{DONE}/{pasta}/{resto}" if pasta and pasta != DONE and resto else None
    return None


def spec_folders(task: str) -> tuple[str, str] | None:
    """Task de spec já em specs/done/<pasta>/tasks/: (prefixo antigo da pasta, prefixo novo). None no resto."""
    prefixo = f"{SPECS}{DONE}/"
    if not task.startswith(prefixo):
        return None
    pasta = task[len(prefixo):].split("/", 1)[0]
    return f"{SPECS}{pasta}/", f"{prefixo}{pasta}/"


@dataclass(frozen=True)
class _Commit:
    """Um commit do git com as mudanças de pasta do fluxo resolvidas: os arquivos (o caminho novo de quem mudou de
    pasta) e as mudanças de pasta (antigo, novo)."""
    sha: str
    titulo: str
    arquivos: frozenset[str]
    mudancas: tuple[tuple[str, str], ...]


def _resolve(commit: BranchCommit) -> _Commit:
    adicionados = {caminho for status, caminho in commit.arquivos if status != "D"}
    arquivos, mudancas = set(adicionados), []
    for status, caminho in commit.arquivos:
        if status != "D":
            continue
        destino = flow_destination(caminho)
        if destino in adicionados:
            mudancas.append((caminho, destino))
        else:
            arquivos.add(caminho)
    return _Commit(commit.sha, commit.titulo, frozenset(arquivos), tuple(mudancas))


def _is_spec_closing(commit: _Commit, pastas: tuple[str, str] | None) -> bool:
    """Commit em que só a pasta da spec da task muda para specs/done/ (o encerramento da spec)."""
    if pastas is None or not commit.mudancas:
        return False
    antigo, novo = pastas
    destinos = {d for _, d in commit.mudancas}
    return (all(o.startswith(antigo) and d.startswith(novo) for o, d in commit.mudancas)
            and commit.arquivos == destinos)

# endregion

# region Comparação (pura: os testes não precisam de git)

@dataclass(frozen=True)
class Comparison:
    diferencas: list[str]
    avisos: list[str]


def _git(c: _Commit) -> str:
    return f"commit {c.sha} '{c.titulo}'"


def _entregue(i: int, e: DeliveredCommit) -> str:
    return f"entregue {i + 1} '{e.titulo}'"


def compare(entregues: list[DeliveredCommit], commits: list[BranchCommit], pendentes: list[str],
            task: str) -> Comparison:
    """Compara "Commits entregues" com os commits da branch e os arquivos sem commit. `task` é o caminho da task
    relativo à raiz (diz se a pasta da spec já foi para specs/done/)."""
    pastas = spec_folders(task)

    def normalizado(caminho: str) -> str:
        return pastas[1] + caminho[len(pastas[0]):] if pastas and caminho.startswith(pastas[0]) else caminho

    listas = [frozenset(normalizado(c) for c in e.arquivos) for e in entregues]
    git = [_resolve(c) for c in commits]
    sem_commit = set(pendentes)
    diferencas: list[str] = []
    avisos: list[str] = []

    # Pareamento: primeiro pelo título exato, na ordem; depois as sobras pela posição.
    par_do_entregue: dict[int, int] = {}
    livres = list(range(len(git)))
    for i, e in enumerate(entregues):
        j = next((j for j in livres if git[j].titulo == e.titulo), None)
        if j is not None:
            par_do_entregue[i] = j
            livres.remove(j)
    encerramentos = [j for j in livres if _is_spec_closing(git[j], pastas)]
    livres = [j for j in livres if j not in encerramentos]
    sobras = [i for i in range(len(entregues)) if i not in par_do_entregue]
    for i, j in zip(sobras, livres):
        par_do_entregue[i] = j
        diferencas.append(f"título diferente: {_git(git[j])} × {_entregue(i, entregues[i])}")
    for j in livres[len(sobras):]:
        diferencas.append(f"commit a mais: {_git(git[j])}, com {', '.join(sorted(git[j].arquivos)) or 'nenhum arquivo'}")
    for i in sobras[len(livres):]:
        diferencas.append(f"commit faltando: {_entregue(i, entregues[i])}")
    for j in encerramentos:
        avisos.append(f"{_git(git[j])} é o commit do encerramento da spec (só a pasta da spec vai para "
                      f"{pastas[1]}), fora dos Commits entregues")

    lista_do_commit = {j: listas[i] for i, j in par_do_entregue.items()}
    for j in encerramentos:
        lista_do_commit[j] = git[j].arquivos  # o encerramento não acusa os próprios arquivos

    # Arquivos de cada commit do git: a mais ou no commit errado.
    errados: set[tuple[str, int]] = set()  # (arquivo, commit do git) já apontado como "no commit errado"
    for j, c in enumerate(git):
        if j in livres[len(sobras):]:
            continue  # commit a mais: os arquivos já saem na linha dele
        lista = lista_do_commit.get(j, frozenset())
        for arquivo in sorted(c.arquivos - lista):
            outros = [i for i, l in enumerate(listas) if arquivo in l]
            if outros:
                errados.add((arquivo, j))
                onde = ", ".join(_entregue(i, entregues[i]) for i in outros)
                diferencas.append(f"arquivo no commit errado: {arquivo} está no {_git(c)}; foi entregue no {onde}")
            else:
                diferencas.append(f"arquivo a mais: {arquivo} está no {_git(c)}, fora da lista do entregue")

    # Arquivos de cada lista: a menos (os sem commit e os já apontados no commit errado não repetem).
    apontados = {a for a, _ in errados}
    for i, lista in enumerate(listas):
        j = par_do_entregue.get(i)
        if j is None:
            continue  # commit faltando: já apontado inteiro
        for arquivo in sorted(lista - git[j].arquivos):
            if arquivo in sem_commit or arquivo in apontados:
                continue
            diferencas.append(f"arquivo a menos: {arquivo} está na lista do {_entregue(i, entregues[i])}, "
                              f"mas não no {_git(git[j])}")

    for arquivo in sorted(sem_commit):
        diferencas.append(f"fora dos commits: {arquivo} foi alterado e não entrou em nenhum commit")
    return Comparison(diferencas, avisos)

# endregion


def check(arquivo: Path, raiz: Path, branch_ativa: BranchAtiva = git_fluxo.current_branch,
          commits_da_branch: CommitsDaBranch = lambda raiz: git_fluxo.branch_commits(raiz, BASE),
          pendentes: Pendentes = git_fluxo.pending_files) -> tuple[int, list[str]]:
    """Conferir: (exit, linhas da saída). As três leituras do git são injetáveis (os testes da comparação não usam
    git; os de integração usam um repositório temporário)."""
    texto = read_text(arquivo)
    nome = relative_to_root(arquivo, raiz).as_posix()

    problemas = ft._status_problem(texto, (STATUS_PARA_CONFERIR,), "conferir")
    da_task, ativa = ft._task_branch(texto), branch_ativa(raiz)
    if ativa != da_task:
        problemas.append(f"branch: branch ativa `{ativa or 'HEAD destacado'}`; a task é da `{da_task}`")
    entregues = delivered_commits(texto, SECAO_FECHAMENTO_TASK)
    if not entregues:
        problemas.append("fechamento: sem nenhum bloco ```text em \"Commits entregues\" para conferir")
    if problemas:
        return 1, refusal_lines("Conferir", f"a task {nome}", problemas)

    try:
        commits = commits_da_branch(raiz)
        sem_commit = pendentes(raiz)
    except RuntimeError as e:
        return 1, refusal_lines("Conferir", f"a task {nome}", [f"git: {e}"])

    comparacao = compare(entregues, commits, sem_commit, nome)
    avisos = [f"- aviso: {a}" for a in comparacao.avisos]
    if comparacao.diferencas:
        return 1, [f"Conferência com {len(comparacao.diferencas)} diferença(s): a task {nome}",
                   *(f"- {d}" for d in comparacao.diferencas), *avisos, "",
                   "O texto do merge só sai depois que o Juno corrigir os commits (e a conferência rodar de novo) "
                   "ou aceitar cada diferença."]
    return 0, [f"Commits conferidos: {len(commits)} commit(s), sem diferença: a task {nome}", *avisos]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Confere os commits da branch com os Commits entregues da task.")
    parser.add_argument("arquivo", type=Path, help="Caminho do arquivo da task (.md), já no lugar final.")
    args = parser.parse_args(argv)

    arquivo: Path = args.arquivo.resolve()
    if not arquivo.is_file():
        raise SystemExit(f"Erro: o arquivo '{args.arquivo}' não foi encontrado.")

    codigo, linhas = check(arquivo, get_project_root())
    print("\n".join(linhas))
    return codigo


if __name__ == "__main__":
    sys.exit(main())
