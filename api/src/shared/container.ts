import { UsuarioController } from "../http/controllers/usuario/usuario.controller";
import { ClientePrestadorController } from "../http/controllers/usuario/shared/cliente-prestador.controller";
import { VerificarEmailUseCase } from "../domain/use-cases/usuario/shared/verificar-email/verificar-email.use-case";
import { InativarUsuarioUseCase } from "../domain/use-cases/usuario/shared/inativar-usuario/inativar-usuario.use-case";
import { CadastrarClienteUseCase } from "../domain/use-cases/usuario/cliente/cadastrar-cliente/cadastrar-cliente.use-case";
import { BuscarClientePorIdUseCase } from "../domain/use-cases/usuario/cliente/buscar-cliente-por-id/buscar-cliente-por-id.use-case";
import { AtualizarClienteUseCase } from "../domain/use-cases/usuario/cliente/atualizar-cliente/atualizar-cliente.use-case";
import { CadastrarClientePrestadorUseCase } from "../domain/use-cases/usuario/shared/cadastrar-cliente-prestador/cadastrar-cliente-prestador.use-case";
import { UsuarioMongodbRepositoryImpl } from "../infra/repositories/usuario/usuario-mongodb.repository.impl";
import { PrestadorMongodbRepositoryImpl } from "../infra/repositories/prestador/prestador-mongodb.repository.impl";
import { CadastrarPrestadorUseCase } from "../domain/use-cases/usuario/prestador/cadastrar-prestador/cadastrar-prestador.use-case";
import { BuscarPrestadorPorIdUseCase } from "../domain/use-cases/usuario/prestador/buscar-prestador-por-id/buscar-prestador-por-id.use-case";
import { AtualizarPrestadorUseCase } from "../domain/use-cases/usuario/prestador/atualizar-prestador/atualizar-prestador.use-case";
import { InativarPrestadorUseCase } from "../domain/use-cases/usuario/prestador/inativar-prestador/inativar-prestador.use-case";
import { AtivarPrestadorUseCase } from "../domain/use-cases/usuario/prestador/ativar-prestador/ativar-prestador.use-case";
import { BuscarPrestadoresUseCase } from "../domain/use-cases/prestador/buscar-prestadores/buscar-prestadores.use-case";
import { BuscarPrestadoresPorCidadeUseCase } from "../domain/use-cases/prestador/buscar-prestadores-por-cidade/buscar-prestadores-por-cidade.use-case";
import { PrestadorController } from "../http/controllers/usuario/prestador/prestador.controller";
import { LoginUseCase } from "../domain/use-cases/usuario/shared/login/login.use-case";
import { AuthController } from "../http/controllers/usuario/shared/auth/auth.controller";
import { ServicoMongodbRepositoryImpl } from "../infra/repositories/servico/servico-mongodb.repository.impl";
import { CadastrarServicoUseCase } from "../domain/use-cases/servico/cadastrar-servico/cadastrar-servico.use-case";
import { BuscarServicosPrestadorLogadoUseCase } from "../domain/use-cases/servico/buscar-servicos-prestador-logado/buscar-servicos-prestador-logado.use-case";
import { BuscarServicoPorIdUseCase } from "../domain/use-cases/servico/buscar-servico-por-id/buscar-servico-por-id.use-case";
import { AtualizarServicoUseCase } from "../domain/use-cases/servico/atualizar-servico/atualizar-servico.use-case";
import { DeletarServicoUseCase } from "../domain/use-cases/servico/deletar-servico/deletar-servico.use-case";
import { BuscarServicosDoPrestadorUseCase } from "../domain/use-cases/servico/buscar-servicos-do-prestador/buscar-servicos-do-prestador.use-case";
import { AtivarServicoUseCase } from "../domain/use-cases/servico/ativar-servico/ativar-servico.use-case";
import { DesativarServicoUseCase } from "../domain/use-cases/servico/desativar-servico/desativar-servico.use-case";
import { ServicoController } from "../http/controllers/servico/servico.controller";
import { ClienteController } from "../http/controllers/usuario/cliente/cliente.controller";
import { CategoriaMongodbRepositoryImpl } from "../infra/repositories/categoria/categoria-mongodb.repository.impl";
import { BuscarTodasCategoriasUseCase } from "../domain/use-cases/categoria/buscar-todas-categorias/buscar-todas-categorias.use-case";
import { BuscarCategoriaPorIdUseCase } from "../domain/use-cases/categoria/buscar-categoria-por-id/buscar-categoria-por-id.use-case";
import { BuscarCategoriasPorIdCategoriaPaiUseCase } from "../domain/use-cases/categoria/buscar-categorias-por-id-categoria-pai/buscar-categorias-por-id-categoria-pai.use-case";
import { CategoriaController } from "../http/controllers/categoria/categoria.controller";
import { SolicitacaoMongodbRepositoryImpl } from "../infra/repositories/solicitacao/solicitacao-mongodb.repository.impl";
import { CadastrarSolicitacaoUseCase } from "../domain/use-cases/solicitacao/cadastrar-solicitacao/cadastrar-solicitacao.use-case";
import { BuscarSolicitacoesClienteLogadoUseCase } from "../domain/use-cases/solicitacao/buscar-solicitacoes-cliente-logado/buscar-solicitacoes-cliente-logado.use-case";
import { BuscarSolicitacoesDisponiveisPrestadorUseCase } from "../domain/use-cases/solicitacao/buscar-solicitacoes-disponiveis-prestador/buscar-solicitacoes-disponiveis-prestador.use-case";
import { BuscarSolicitacaoPorIdUseCase } from "../domain/use-cases/solicitacao/buscar-solicitacao-por-id/buscar-solicitacao-por-id.use-case";
import { AtualizarSolicitacaoUseCase } from "../domain/use-cases/solicitacao/atualizar-solicitacao/atualizar-solicitacao.use-case";
import { SolicitacaoController } from "../http/controllers/solicitacao/solicitacao.controller";
import { OrcamentoMongodbRepositoryImpl } from "../infra/repositories/orcamento/orcamento-mongodb.repository.impl";
import { CadastrarOrcamentoUseCase } from "../domain/use-cases/orcamento/cadastrar-orcamento/cadastrar-orcamento.use-case";
import { BuscarOrcamentosPrestadorLogadoUseCase } from "../domain/use-cases/orcamento/buscar-orcamentos-prestador-logado/buscar-orcamentos-prestador-logado.use-case";
import { BuscarOrcamentoPorIdUseCase } from "../domain/use-cases/orcamento/buscar-orcamento-por-id/buscar-orcamento-por-id.use-case";
import { AtualizarOrcamentoUseCase } from "../domain/use-cases/orcamento/atualizar-orcamento/atualizar-orcamento.use-case";
import { AceitarOrcamentoUseCase } from "../domain/use-cases/orcamento/aceitar-orcamento/aceitar-orcamento.use-case";
import { BuscarOrcamentosDaSolicitacaoUseCase } from "../domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case";
import { OrcamentoController } from "../http/controllers/orcamento/orcamento.controller";
import { ContratoMongodbRepositoryImpl } from "../infra/repositories/contrato/contrato-mongodb.repository.impl";
import { ExtensaoPrazoMongodbRepositoryImpl } from "../infra/repositories/extensao-prazo/extensao-prazo-mongodb.repository.impl";
import { CriarContratoUseCase } from "../domain/use-cases/contrato/criar-contrato/criar-contrato.use-case";
import { BuscarContratosDoUsuarioUseCase } from "../domain/use-cases/contrato/buscar-contratos-do-usuario/buscar-contratos-do-usuario.use-case";
import { BuscarContratoPorIdUseCase } from "../domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case";
import { AtualizarContratoUseCase } from "../domain/use-cases/contrato/atualizar-contrato/atualizar-contrato.use-case";
import { AtualizarStatusContratoUseCase } from "../domain/use-cases/contrato/atualizar-status-contrato/atualizar-status-contrato.use-case";
import { ConcluirContratoUseCase } from "../domain/use-cases/contrato/concluir-contrato/concluir-contrato.use-case";
import { CancelarContratoUseCase } from "../domain/use-cases/contrato/cancelar-contrato/cancelar-contrato.use-case";
import { RelatarProblemaContratoUseCase } from "../domain/use-cases/contrato/relatar-problema-contrato/relatar-problema-contrato.use-case";
import { SolicitarExtensaoPrazoUseCase } from "../domain/use-cases/extensao-prazo/solicitar-extensao-prazo/solicitar-extensao-prazo.use-case";
import { ResponderExtensaoPrazoUseCase } from "../domain/use-cases/extensao-prazo/responder-extensao-prazo/responder-extensao-prazo.use-case";
import { ContratoController } from "../http/controllers/contrato/contrato.controller";
import { ExtensaoPrazoController } from "../http/controllers/extensao-prazo/extensao-prazo.controller";
import { AvaliacaoMongodbRepositoryImpl } from "../infra/repositories/avaliacao/avaliacao-mongodb.repository.impl";
import { CadastrarAvaliacaoUseCase } from "../domain/use-cases/avaliacao/cadastrar-avaliacao/cadastrar-avaliacao.use-case";
import { BuscarAvaliacaoPorIdUseCase } from "../domain/use-cases/avaliacao/buscar-avaliacao-por-id/buscar-avaliacao-por-id.use-case";
import { BuscarAvaliacoesDoContratoUseCase } from "../domain/use-cases/avaliacao/buscar-avaliacoes-do-contrato/buscar-avaliacoes-do-contrato.use-case";
import { BuscarAvaliacoesDoClienteLogadoUseCase } from "../domain/use-cases/avaliacao/buscar-avaliacoes-do-cliente-logado/buscar-avaliacoes-do-cliente-logado.use-case";
import { BuscarAvaliacoesDoPrestadorUseCase } from "../domain/use-cases/avaliacao/buscar-avaliacoes-do-prestador/buscar-avaliacoes-do-prestador.use-case";
import { BuscarAvaliacoesDoClienteUseCase } from "../domain/use-cases/avaliacao/buscar-avaliacoes-do-cliente/buscar-avaliacoes-do-cliente.use-case";
import { AtualizarAvaliacaoUseCase } from "../domain/use-cases/avaliacao/atualizar-avaliacao/atualizar-avaliacao.use-case";
import { DeletarAvaliacaoUseCase } from "../domain/use-cases/avaliacao/deletar-avaliacao/deletar-avaliacao.use-case";
import { AvaliacaoController } from "../http/controllers/avaliacao/avaliacao.controller";

//#region usuario.routes.ts
const usuarioRepository = new UsuarioMongodbRepositoryImpl()
const cadastrarClienteUseCase = new CadastrarClienteUseCase(usuarioRepository)
const verificarEmailUseCase = new VerificarEmailUseCase(usuarioRepository)
const inativarUsuarioUseCase = new InativarUsuarioUseCase(usuarioRepository)
const buscarClientePorIdUseCase = new BuscarClientePorIdUseCase(usuarioRepository)
const atualizarClienteUseCase = new AtualizarClienteUseCase(usuarioRepository)
export const usuarioController = new UsuarioController(verificarEmailUseCase, inativarUsuarioUseCase)
export const clienteController = new ClienteController(cadastrarClienteUseCase, buscarClientePorIdUseCase, atualizarClienteUseCase)
//#endregion

//#region auth.routes.ts
const loginUseCase = new LoginUseCase(usuarioRepository)
export const authController = new AuthController(loginUseCase)
//#endregion

//#region prestador.routes.ts
const prestadorRepository = new PrestadorMongodbRepositoryImpl()
const cadastrarPrestadorUseCase = new CadastrarPrestadorUseCase(prestadorRepository, usuarioRepository)
const buscarPrestadorPorIdUseCase = new BuscarPrestadorPorIdUseCase(prestadorRepository)
const atualizarPrestadorUseCase = new AtualizarPrestadorUseCase(prestadorRepository)
const inativarPrestadorUseCase = new InativarPrestadorUseCase(prestadorRepository)
const ativarPrestadorUseCase = new AtivarPrestadorUseCase(prestadorRepository)
const buscarPrestadoresUseCase = new BuscarPrestadoresUseCase(prestadorRepository)
const buscarPrestadoresPorCidadeUseCase = new BuscarPrestadoresPorCidadeUseCase(prestadorRepository)
export const prestadorController = new PrestadorController(
    cadastrarPrestadorUseCase,
    buscarPrestadorPorIdUseCase,
    atualizarPrestadorUseCase,
    inativarPrestadorUseCase,
    ativarPrestadorUseCase,
    buscarPrestadoresUseCase,
    buscarPrestadoresPorCidadeUseCase
)
//#endregion

//#region usuario-prestador.routes.ts
const cadastrarClientePrestadorUseCase = new CadastrarClientePrestadorUseCase(cadastrarClienteUseCase, cadastrarPrestadorUseCase)
export const clientePrestadorController = new ClientePrestadorController(cadastrarClientePrestadorUseCase)
//#endregion

//#region categoria.routes.ts
const categoriaRepository = new CategoriaMongodbRepositoryImpl()
const buscarTodasCategoriasUseCase = new BuscarTodasCategoriasUseCase(categoriaRepository)
const buscarCategoriaPorIdUseCase = new BuscarCategoriaPorIdUseCase(categoriaRepository)
const buscarCategoriasPorIdCategoriaPaiUseCase = new BuscarCategoriasPorIdCategoriaPaiUseCase(categoriaRepository)
export const categoriaController = new CategoriaController(buscarTodasCategoriasUseCase, buscarCategoriaPorIdUseCase, buscarCategoriasPorIdCategoriaPaiUseCase)
//#endregion

//#region servico.routes.ts
const servicoRepository = new ServicoMongodbRepositoryImpl()
const cadastrarServicoUseCase = new CadastrarServicoUseCase(servicoRepository, categoriaRepository)
const buscarServicosPrestadorLogadoUseCase = new BuscarServicosPrestadorLogadoUseCase(servicoRepository)
const buscarServicoPorIdUseCase = new BuscarServicoPorIdUseCase(servicoRepository)
const atualizarServicoUseCase = new AtualizarServicoUseCase(servicoRepository, categoriaRepository)
const deletarServicoUseCase = new DeletarServicoUseCase(servicoRepository)
const buscarServicosDoPrestadorUseCase = new BuscarServicosDoPrestadorUseCase(servicoRepository, prestadorRepository)
const ativarServicoUseCase = new AtivarServicoUseCase(servicoRepository)
const desativarServicoUseCase = new DesativarServicoUseCase(servicoRepository)
export const servicoController = new ServicoController(
    cadastrarServicoUseCase,
    buscarServicosPrestadorLogadoUseCase,
    buscarServicoPorIdUseCase,
    atualizarServicoUseCase,
    deletarServicoUseCase,
    buscarServicosDoPrestadorUseCase,
    ativarServicoUseCase,
    desativarServicoUseCase
)
//#endregion

//#region solicitacao.routes.ts
const solicitacaoRepository = new SolicitacaoMongodbRepositoryImpl()
const orcamentoRepository = new OrcamentoMongodbRepositoryImpl()  // declarado aqui: também usado por buscarSolicitacoesClienteLogadoUseCase e buscarSolicitacaoPorIdUseCase
const cadastrarSolicitacaoUseCase = new CadastrarSolicitacaoUseCase(solicitacaoRepository, categoriaRepository, prestadorRepository, usuarioRepository)
const buscarSolicitacoesClienteLogadoUseCase = new BuscarSolicitacoesClienteLogadoUseCase(solicitacaoRepository, orcamentoRepository)
const buscarSolicitacoesDisponiveisPrestadorUseCase = new BuscarSolicitacoesDisponiveisPrestadorUseCase(solicitacaoRepository, servicoRepository)
const buscarSolicitacaoPorIdUseCase = new BuscarSolicitacaoPorIdUseCase(solicitacaoRepository, servicoRepository, orcamentoRepository)
const atualizarSolicitacaoUseCase = new AtualizarSolicitacaoUseCase(solicitacaoRepository, orcamentoRepository)
export const solicitacaoController = new SolicitacaoController(
    cadastrarSolicitacaoUseCase,
    buscarSolicitacoesClienteLogadoUseCase,
    buscarSolicitacoesDisponiveisPrestadorUseCase,
    buscarSolicitacaoPorIdUseCase,
    atualizarSolicitacaoUseCase
)
//#endregion

//#region orcamento.routes.ts
const cadastrarOrcamentoUseCase = new CadastrarOrcamentoUseCase(orcamentoRepository, solicitacaoRepository, servicoRepository, usuarioRepository)
const buscarOrcamentosPrestadorLogadoUseCase = new BuscarOrcamentosPrestadorLogadoUseCase(orcamentoRepository)
const buscarOrcamentoPorIdUseCase = new BuscarOrcamentoPorIdUseCase(orcamentoRepository, solicitacaoRepository)
const atualizarOrcamentoUseCase = new AtualizarOrcamentoUseCase(orcamentoRepository)
const contratoRepository = new ContratoMongodbRepositoryImpl()  // declarado aqui: também usado por buscarOrcamentosDaSolicitacaoUseCase
const buscarOrcamentosDaSolicitacaoUseCase = new BuscarOrcamentosDaSolicitacaoUseCase(orcamentoRepository, solicitacaoRepository, prestadorRepository, usuarioRepository, contratoRepository)
//#endregion

//#region contrato.routes.ts
const extensaoPrazoRepository = new ExtensaoPrazoMongodbRepositoryImpl()
const criarContratoUseCase = new CriarContratoUseCase(contratoRepository)
const aceitarOrcamentoUseCase = new AceitarOrcamentoUseCase(orcamentoRepository, solicitacaoRepository, atualizarSolicitacaoUseCase, criarContratoUseCase)
const buscarContratosDoUsuarioUseCase = new BuscarContratosDoUsuarioUseCase(contratoRepository, solicitacaoRepository, orcamentoRepository, prestadorRepository, usuarioRepository)
const buscarContratoPorIdUseCase = new BuscarContratoPorIdUseCase(contratoRepository, prestadorRepository, usuarioRepository, solicitacaoRepository, orcamentoRepository)
const atualizarContratoUseCase = new AtualizarContratoUseCase(contratoRepository)
const atualizarStatusContratoUseCase = new AtualizarStatusContratoUseCase(contratoRepository)
const concluirContratoUseCase = new ConcluirContratoUseCase(contratoRepository)
const cancelarContratoUseCase = new CancelarContratoUseCase(contratoRepository, usuarioRepository)
const relatarProblemaContratoUseCase = new RelatarProblemaContratoUseCase(contratoRepository)
const solicitarExtensaoPrazoUseCase = new SolicitarExtensaoPrazoUseCase(contratoRepository, extensaoPrazoRepository)
const responderExtensaoPrazoUseCase = new ResponderExtensaoPrazoUseCase(contratoRepository, extensaoPrazoRepository)
export const contratoController = new ContratoController(
    buscarContratosDoUsuarioUseCase,
    buscarContratoPorIdUseCase,
    atualizarContratoUseCase,
    atualizarStatusContratoUseCase,
    concluirContratoUseCase,
    cancelarContratoUseCase,
    relatarProblemaContratoUseCase
)
export const extensaoPrazoController = new ExtensaoPrazoController(
    solicitarExtensaoPrazoUseCase,
    responderExtensaoPrazoUseCase
)
//#endregion

//#region avaliacao.routes.ts
const avaliacaoRepository = new AvaliacaoMongodbRepositoryImpl()
const cadastrarAvaliacaoUseCase = new CadastrarAvaliacaoUseCase(avaliacaoRepository, contratoRepository)
const buscarAvaliacaoPorIdUseCase = new BuscarAvaliacaoPorIdUseCase(avaliacaoRepository)
const buscarAvaliacoesDoContratoUseCase = new BuscarAvaliacoesDoContratoUseCase(avaliacaoRepository)
const buscarAvaliacoesDoClienteLogadoUseCase = new BuscarAvaliacoesDoClienteLogadoUseCase(avaliacaoRepository)
const buscarAvaliacoesDoPrestadorUseCase = new BuscarAvaliacoesDoPrestadorUseCase(avaliacaoRepository)
const atualizarAvaliacaoUseCase = new AtualizarAvaliacaoUseCase(avaliacaoRepository)
const deletarAvaliacaoUseCase = new DeletarAvaliacaoUseCase(avaliacaoRepository)
const buscarAvaliacoesDoClienteUseCase = new BuscarAvaliacoesDoClienteUseCase(avaliacaoRepository)
export const avaliacaoController = new AvaliacaoController(
    cadastrarAvaliacaoUseCase,
    buscarAvaliacaoPorIdUseCase,
    buscarAvaliacoesDoContratoUseCase,
    buscarAvaliacoesDoClienteLogadoUseCase,
    buscarAvaliacoesDoPrestadorUseCase,
    atualizarAvaliacaoUseCase,
    deletarAvaliacaoUseCase,
    buscarAvaliacoesDoClienteUseCase
)
//#endregion

//#region - re-exportar orcamentoController (depende de aceitarOrcamentoUseCase instanciado acima)
export const orcamentoController = new OrcamentoController(
    cadastrarOrcamentoUseCase,
    buscarOrcamentosPrestadorLogadoUseCase,
    buscarOrcamentoPorIdUseCase,
    atualizarOrcamentoUseCase,
    aceitarOrcamentoUseCase,
    buscarOrcamentosDaSolicitacaoUseCase
)
//#endregion
