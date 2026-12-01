"""Testes do check_commits.py (a conferência dos commits da task).

A comparação é pura: os commits do git e os arquivos sem commit entram montados à mão. A recusa usa uma raiz
temporária com as leituras do git injetadas; a integração usa um repositório temporário com git real e confere
que nada muda. Rodar a partir da raiz do projeto:

    python3 -m unittest discover -s .agents/skills/task/scripts/testes -v
"""

import importlib.util
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

TESTES = Path(__file__).resolve().parent
SCRIPT = TESTES.parent / "check_commits.py"

_SPEC = importlib.util.spec_from_file_location("check_commits", SCRIPT)
cc = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(cc)
BranchCommit, DeliveredCommit = cc.BranchCommit, cc.DeliveredCommit

AVULSA = ".agents/docs/tasks/2026-11-18-x.md"
AVULSA_DONE = ".agents/docs/tasks/done/2026-11-18-x.md"
PASTA = ".agents/docs/specs/2026-11-15-notificacoes"
PASTA_DONE = ".agents/docs/specs/done/2026-11-15-notificacoes"
TASK_SPEC_DONE = f"{PASTA_DONE}/tasks/02-rotas.md"
BRANCH = "fix/juno/x"

FEAT, DOCS = "feat(x): Adiciona x", "docs(x): Fecha a task x"


def entregue(titulo: str, *arquivos: str) -> DeliveredCommit:
    return DeliveredCommit(titulo, tuple(arquivos))


def commit(sha: str, titulo: str, *arquivos: str) -> BranchCommit:
    """Arquivos como 'M caminho' (ou só o caminho, que vale 'M')."""
    return BranchCommit(sha, titulo, tuple((a.split(" ", 1)[0], a.split(" ", 1)[1]) if " " in a else ("M", a)
                                           for a in arquivos))


def comparar(entregues, commits, pendentes=(), task=AVULSA_DONE):
    return cc.compare(list(entregues), list(commits), list(pendentes), task)


class ComparacaoTest(unittest.TestCase):
    def assertSemDiferenca(self, resultado):
        self.assertEqual(resultado.diferencas, [])

    def test_iguais(self):
        """commits iguais aos entregues saem sem diferença, com exit 0 (CA-17)"""
        resultado = comparar([entregue(FEAT, "api/a.ts", "api/b.ts"), entregue(DOCS, AVULSA_DONE)],
                             [commit("11111111", FEAT, "api/b.ts", "A api/a.ts"), commit("22222222", DOCS, AVULSA_DONE)])
        self.assertSemDiferenca(resultado)
        self.assertEqual(resultado.avisos, [])

    def test_titulo_diferente(self):
        """título diferente é apontado pelo par que sobrou na mesma posição (CA-17)"""
        resultado = comparar([entregue(FEAT, "api/a.ts"), entregue(DOCS, AVULSA_DONE)],
                             [commit("11111111", FEAT, "api/a.ts"), commit("22222222", "docs(x): Fecha x", AVULSA_DONE)])
        self.assertEqual(resultado.diferencas, [
            f"título diferente: commit 22222222 'docs(x): Fecha x' × entregue 2 '{DOCS}'"])
        # Pareado pelo título primeiro: o par certo continua certo mesmo fora de ordem.
        fora_de_ordem = comparar([entregue(FEAT, "api/a.ts"), entregue(DOCS, AVULSA_DONE)],
                                 [commit("22222222", DOCS, AVULSA_DONE), commit("11111111", FEAT, "api/a.ts")])
        self.assertSemDiferenca(fora_de_ordem)

    def test_commit_a_mais_e_faltando(self):
        """commit a mais na branch e commit entregue faltando são apontados (CA-17)"""
        a_mais = comparar([entregue(FEAT, "api/a.ts")],
                          [commit("11111111", FEAT, "api/a.ts"), commit("33333333", "chore: Ajusta y", "api/y.ts")])
        self.assertEqual(a_mais.diferencas, ["commit a mais: commit 33333333 'chore: Ajusta y', com api/y.ts"])
        faltando = comparar([entregue(FEAT, "api/a.ts"), entregue(DOCS, AVULSA_DONE)],
                            [commit("11111111", FEAT, "api/a.ts")])
        self.assertEqual(faltando.diferencas, [f"commit faltando: entregue 2 '{DOCS}'"])
        # Um commit a mais no meio não desloca os outros pares (pareamento pelo título, não pela posição).
        no_meio = comparar([entregue(FEAT, "api/a.ts"), entregue(DOCS, AVULSA_DONE)],
                           [commit("11111111", FEAT, "api/a.ts"), commit("33333333", "chore: Ajusta y", "api/y.ts"),
                            commit("22222222", DOCS, AVULSA_DONE)])
        self.assertEqual(no_meio.diferencas, ["commit a mais: commit 33333333 'chore: Ajusta y', com api/y.ts"])

    def test_arquivo_a_mais_e_a_menos(self):
        """arquivo a mais e a menos num commit são apontados (CA-17)"""
        resultado = comparar([entregue(FEAT, "api/a.ts", "api/b.ts")],
                             [commit("11111111", FEAT, "api/a.ts", "api/c.ts")])
        self.assertEqual(resultado.diferencas, [
            f"arquivo a mais: api/c.ts está no commit 11111111 '{FEAT}', fora da lista do entregue",
            f"arquivo a menos: api/b.ts está na lista do entregue 1 '{FEAT}', mas não no commit 11111111 '{FEAT}'"])

    def test_arquivo_no_commit_errado(self):
        """arquivo no commit errado é apontado uma vez, com os dois commits (CA-17)"""
        resultado = comparar([entregue(FEAT, "api/a.ts", "SKILL.md"), entregue(DOCS, AVULSA_DONE)],
                             [commit("11111111", FEAT, "api/a.ts"), commit("22222222", DOCS, AVULSA_DONE, "SKILL.md")])
        self.assertEqual(resultado.diferencas, [
            f"arquivo no commit errado: SKILL.md está no commit 22222222 '{DOCS}'; foi entregue no entregue 1 '{FEAT}'"])

    def test_arquivo_em_dois_commits(self):
        """arquivo listado em dois commits confere cada lista sozinho: nos dois não é diferença, em um só é a menos no outro (CA-17)"""
        entregues = [entregue(FEAT, "SKILL.md", "api/a.ts"), entregue(DOCS, "SKILL.md", AVULSA_DONE)]
        self.assertSemDiferenca(comparar(entregues, [commit("11111111", FEAT, "SKILL.md", "api/a.ts"),
                                                     commit("22222222", DOCS, "SKILL.md", AVULSA_DONE)]))
        so_no_feat = comparar(entregues, [commit("11111111", FEAT, "SKILL.md", "api/a.ts"),
                                          commit("22222222", DOCS, AVULSA_DONE)])
        self.assertEqual(so_no_feat.diferencas, [
            f"arquivo a menos: SKILL.md está na lista do entregue 2 '{DOCS}', mas não no commit 22222222 '{DOCS}'"])

    def test_arquivo_sem_commit(self):
        """arquivo alterado sem commit é apontado como fora dos commits, só uma vez (CA-17)"""
        resultado = comparar([entregue(FEAT, "api/a.ts", "api/b.ts")], [commit("11111111", FEAT, "api/a.ts")],
                             pendentes=["api/b.ts", "api/z.ts"])
        self.assertEqual(resultado.diferencas, [
            "fora dos commits: api/b.ts foi alterado e não entrou em nenhum commit",
            "fora dos commits: api/z.ts foi alterado e não entrou em nenhum commit"])

    def test_avulsa_movida(self):
        """avulsa movida para tasks/done casa com o caminho novo, sem diferença (CA-17)"""
        resultado = comparar([entregue(DOCS, AVULSA_DONE)],
                             [commit("22222222", DOCS, f"D {AVULSA}", f"A {AVULSA_DONE}")])
        self.assertSemDiferenca(resultado)
        # Só a mudança de pasta do fluxo vale: outra renomeação deixa o caminho antigo como arquivo do commit.
        outra = comparar([entregue(FEAT, "api/b.ts")], [commit("11111111", FEAT, "D api/a.ts", "A api/b.ts")])
        self.assertEqual(outra.diferencas, [
            f"arquivo a mais: api/a.ts está no commit 11111111 '{FEAT}', fora da lista do entregue"])

    def test_spec_movida(self):
        """pasta da spec movida para specs/done casa com os caminhos novos, sem diferença (CA-17)"""
        task = f"{PASTA}/tasks/02-rotas.md"
        resultado = comparar([entregue(FEAT, "api/rotas.ts"), entregue(DOCS, task)],
                             [commit("11111111", FEAT, "api/rotas.ts"),
                              commit("22222222", DOCS, f"D {task}", f"A {TASK_SPEC_DONE}")],
                             task=TASK_SPEC_DONE)
        self.assertSemDiferenca(resultado)
        # Com a task ainda na pasta da spec (spec não encerrada), o caminho da lista não é trocado.
        ainda_na_pasta = comparar([entregue(DOCS, task)], [commit("22222222", DOCS, task)], task=task)
        self.assertSemDiferenca(ainda_na_pasta)

    def test_commit_do_encerramento_da_spec(self):
        """commit que só move a pasta da spec sai como aviso do encerramento; com outro arquivo, é commit a mais (CA-17)"""
        task = f"{PASTA}/tasks/02-rotas.md"
        entregues = [entregue(DOCS, task)]
        docs = commit("22222222", DOCS, f"D {task}", f"A {TASK_SPEC_DONE}")
        mudancas = [f"D {PASTA}/spec.md", f"A {PASTA_DONE}/spec.md", f"D {PASTA}/design.md", f"A {PASTA_DONE}/design.md"]
        encerra = "docs(x): Encerra spec de notificações"
        resultado = comparar(entregues, [docs, commit("44444444", encerra, *mudancas)], task=TASK_SPEC_DONE)
        self.assertSemDiferenca(resultado)
        self.assertEqual(resultado.avisos, [
            f"commit 44444444 '{encerra}' é o commit do encerramento da spec (só a pasta da spec vai para "
            f"{PASTA_DONE}/), fora dos Commits entregues"])
        com_outro = comparar(entregues, [docs, commit("44444444", encerra, *mudancas, "api/y.ts")], task=TASK_SPEC_DONE)
        self.assertEqual(com_outro.avisos, [])
        self.assertEqual(len(com_outro.diferencas), 1)
        self.assertTrue(com_outro.diferencas[0].startswith(f"commit a mais: commit 44444444 '{encerra}'"))
        # A pasta de outra spec não é o encerramento desta.
        outra = ".agents/docs/specs/2026-11-01-outra"
        de_outra = comparar(entregues, [docs, commit("44444444", encerra, f"D {outra}/spec.md",
                                                     f"A .agents/docs/specs/done/2026-11-01-outra/spec.md")],
                            task=TASK_SPEC_DONE)
        self.assertEqual(de_outra.avisos, [])
        self.assertTrue(de_outra.diferencas[0].startswith("commit a mais"))


def task_texto(status: str = "concluída", branch: str = BRANCH, commits: str | None = None) -> str:
    if commits is None:
        commits = f"""
  ```text
  {FEAT}

  - adiciona x.

  Task: 2026-11-18-x.md
  ```

  Arquivos:
  - `api/a.ts`

  ```text
  {DOCS}

  - fecha a task.

  Task: 2026-11-18-x.md
  ```

  Arquivos:
  - `{AVULSA_DONE}`
"""
    return (f"# Task: X\n\n- **Status:** `{status}`\n- **Branch:** `{branch}`\n\n## 4. Andamento\n\n"
            f"## 5. Fechamento\n\n- **O que foi feito:** x.\n- **Commits entregues:**\n{commits}")


class RecusaTest(unittest.TestCase):
    def setUp(self):
        self.raiz = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.raiz)
        self.leituras = 0

    def conferir(self, texto: str, ativa: str = BRANCH) -> tuple[int, str]:
        arquivo = self.raiz / AVULSA_DONE
        arquivo.parent.mkdir(parents=True, exist_ok=True)
        arquivo.write_text(texto, encoding="utf-8")

        def ler_git(raiz):
            self.leituras += 1
            return []

        codigo, linhas = cc.check(arquivo, self.raiz, branch_ativa=lambda raiz: ativa,
                                  commits_da_branch=ler_git, pendentes=ler_git)
        self.assertEqual(arquivo.read_text(encoding="utf-8"), texto)  # nunca grava
        return codigo, "\n".join(linhas)

    def test_status_e_branch(self):
        """task fora de concluída ou fora da branch da task é recusada, sem comparar (CA-17)"""
        codigo, saida = self.conferir(task_texto(status="em andamento"), ativa="main")
        self.assertEqual(codigo, 1, saida)
        self.assertIn("Conferir recusado: a task .agents/docs/tasks/done/2026-11-18-x.md tem 2 problema(s)", saida)
        self.assertIn("status: a task está `em andamento`; o conferir só aceita task `concluída`", saida)
        self.assertIn(f"branch: branch ativa `main`; a task é da `{BRANCH}`", saida)
        self.assertEqual(self.leituras, 0)  # recusou antes de ler os commits
        codigo, saida = self.conferir(task_texto(commits=" nenhum\n"))
        self.assertEqual(codigo, 1, saida)
        self.assertIn("sem nenhum bloco ```text em \"Commits entregues\"", saida)
        self.assertEqual(self.leituras, 0)
        codigo, saida = self.conferir(task_texto())  # tudo ok: lê o git (vazio → os dois faltando)
        self.assertEqual((codigo, self.leituras), (1, 2), saida)
        self.assertIn("Conferência com 2 diferença(s)", saida)


def git(repo: Path, *args: str) -> str:
    processo = subprocess.run(["git", *args], cwd=repo, capture_output=True, text=True)
    if processo.returncode != 0:
        raise AssertionError(f"git {' '.join(args)} falhou: {processo.stderr}")
    return processo.stdout.strip()


class GitRealTest(unittest.TestCase):
    """Repositório temporário: a `main` com a avulsa aberta, a branch da task com os commits do Juno."""

    def setUp(self):
        self.repo = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.repo)
        git(self.repo, "init", "-q", "-b", "main")
        for chave, valor in (("user.name", "Teste"), ("user.email", "teste@example.com"), ("commit.gpgsign", "false")):
            git(self.repo, "config", chave, valor)
        self.escrever(AVULSA, "# Task: X (aberta)\n")
        self.escrever("api/a.ts", "// a\n")
        git(self.repo, "add", "-A")
        git(self.repo, "commit", "-q", "-m", "estado inicial")
        git(self.repo, "switch", "-q", "-c", BRANCH)
        # O encerrar: a avulsa vai para done/ com o fechamento; e a implementação muda api/a.ts e api/b.ts.
        (self.repo / AVULSA).unlink()
        self.escrever(AVULSA_DONE, task_texto(commits=self.COMMITS))
        self.escrever("api/a.ts", "// a mudado\n")
        self.escrever("api/b.ts", "// b\n")

    COMMITS = f"""
  ```text
  {FEAT}
  ```

  Arquivos:
  - `api/a.ts`
  - `api/b.ts`

  ```text
  {DOCS}
  ```

  Arquivos:
  - `{AVULSA_DONE}`
"""

    def escrever(self, relativo: str, texto: str) -> None:
        caminho = self.repo / relativo
        caminho.parent.mkdir(parents=True, exist_ok=True)
        caminho.write_text(texto, encoding="utf-8")

    def commitar(self, titulo: str, *caminhos: str) -> str:
        git(self.repo, "add", "-A", "--", *caminhos)
        git(self.repo, "commit", "-q", "-m", titulo)
        return git(self.repo, "rev-parse", "--short=8", "HEAD")

    def estado(self) -> tuple:
        return (git(self.repo, "status", "--porcelain"), git(self.repo, "rev-parse", "HEAD"),
                git(self.repo, "branch", "--list"), (self.repo / AVULSA_DONE).read_text(encoding="utf-8"))

    def conferir(self) -> tuple[int, str]:
        antes = self.estado()
        codigo, linhas = cc.check(self.repo / AVULSA_DONE, self.repo)
        self.assertEqual(self.estado(), antes)  # só lê
        return codigo, "\n".join(linhas)

    def test_git_real(self):
        """a conferência com git real aponta a diferença e não muda a task nem o repositório (CA-17)"""
        # O Juno põe api/b.ts no commit de docs (errado) e esquece nada: uma diferença.
        self.commitar(FEAT, "api/a.ts")
        sha = self.commitar(DOCS, AVULSA, AVULSA_DONE, "api/b.ts")
        codigo, saida = self.conferir()
        self.assertEqual(codigo, 1, saida)
        self.assertIn(f"- arquivo no commit errado: api/b.ts está no commit {sha} '{DOCS}'; foi entregue no "
                      f"entregue 1 '{FEAT}'", saida)
        self.assertIn("Conferência com 1 diferença(s)", saida)
        self.assertNotIn(AVULSA + " ", saida)  # a mudança de pasta da avulsa não é diferença

    def test_git_real_sem_diferenca(self):
        """commits iguais aos entregues saem sem diferença, com exit 0, também com git real (CA-17)"""
        self.commitar(FEAT, "api/a.ts", "api/b.ts")
        self.commitar(DOCS, AVULSA, AVULSA_DONE)
        codigo, saida = self.conferir()
        self.assertEqual(codigo, 0, saida)
        self.assertEqual(saida, f"Commits conferidos: 2 commit(s), sem diferença: a task {AVULSA_DONE}")

    def test_git_real_fora_dos_commits(self):
        """arquivo alterado sem commit é apontado como fora dos commits, também com git real (CA-17)"""
        self.commitar(FEAT, "api/a.ts")
        self.commitar(DOCS, AVULSA, AVULSA_DONE)
        codigo, saida = self.conferir()
        self.assertEqual(codigo, 1, saida)
        self.assertIn("- fora dos commits: api/b.ts foi alterado e não entrou em nenhum commit", saida)


class MainTest(unittest.TestCase):
    def test_main_arquivo_inexistente(self):
        """main: arquivo que não existe é erro antes de qualquer leitura do git"""
        with self.assertRaises(SystemExit) as erro:
            cc.main(["nao-existe.md"])
        self.assertIn("não foi encontrado", str(erro.exception))


if __name__ == "__main__":
    unittest.main()
