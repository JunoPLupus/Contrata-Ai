import { Types } from "mongoose";
import { CadastrarOrcamentoUseCase } from "./cadastrar-orcamento.use-case";
import { OrcamentoMother } from "../../../../test-helpers/orcamento.mother";
import { SolicitacaoMother } from "../../../../test-helpers/solicitacao.mother";
import { ServicoMother } from "../../../../test-helpers/servico.mother";
import { UsuarioMother } from "../../../../test-helpers/usuario.mother";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";
import { OperacaoNaoPermitidaError } from "../../../errors/operacao-nao-permitida.error";
import { CampoObrigatorioVazioError } from "../../../errors/campo-obrigatorio-vazio.error";
import { ValorLimiteError } from "../../../errors/valor-limite.error";
import { FormatoInvalidoError } from "../../../errors/formato-invalido.error";
import { StatusSolicitacao } from "../../../value-objects/solicitacao/status/status.vo";

describe('CadastrarOrcamentoUseCase', () => {
    let useCase: CadastrarOrcamentoUseCase
    let orcamentoRepoMock: ReturnType<typeof OrcamentoMother.criarRepositoryMock>
    let solicitacaoRepoMock: ReturnType<typeof SolicitacaoMother.criarRepositoryMock>
    let servicoRepoMock: ReturnType<typeof ServicoMother.criarRepositoryMock>
    let usuarioRepoMock: ReturnType<typeof UsuarioMother.criarRepositoryMock>

    beforeEach(() => {
        orcamentoRepoMock = OrcamentoMother.criarRepositoryMock()
        solicitacaoRepoMock = SolicitacaoMother.criarRepositoryMock()
        servicoRepoMock = ServicoMother.criarRepositoryMock()
        usuarioRepoMock = UsuarioMother.criarRepositoryMock()
        // Por padrão, o prestador logado tem WhatsApp (CA-24 cobre quem não tem).
        usuarioRepoMock.buscarPorId.mockResolvedValue(UsuarioMother.criarUsuarioValido({ whatsapp: '(63) 99999-1234' }))
        useCase = new CadastrarOrcamentoUseCase(orcamentoRepoMock, solicitacaoRepoMock, servicoRepoMock, usuarioRepoMock)
    })

    it('deve cadastrar um orçamento com sucesso para solicitação geral com categoria válida', async () => {
        // Arrange
        const idCategoria = new Types.ObjectId().toString()
        const idPrestador = new Types.ObjectId().toString()
        const solicitacao = SolicitacaoMother.criarValido({ idCategoria })
        const servico = ServicoMother.criarValido({ idPrestador, idCategoria })
        const orcamentoSalvo = OrcamentoMother.criarValido({ idPrestador })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        servicoRepoMock.buscarPorIdPrestador.mockResolvedValue([servico])
        orcamentoRepoMock.inserir.mockResolvedValue(orcamentoSalvo)

        const dto = OrcamentoMother.criarDTO({ idPrestador, idSolicitacao: new Types.ObjectId().toString(), idCategoria: undefined })
        // Act
        const resultado = await useCase.execute({ ...dto, idPrestador })
        // Assert
        expect(resultado).toBe(orcamentoSalvo)
        expect(orcamentoRepoMock.inserir).toHaveBeenCalledTimes(1)
    })

    it('deve cadastrar com sucesso para solicitação direta ao prestador', async () => {
        // Arrange
        const idPrestador = new Types.ObjectId().toString()
        const solicitacao = SolicitacaoMother.criarValido({ idPrestadorDireto: idPrestador })
        const orcamentoSalvo = OrcamentoMother.criarValido({ idPrestador })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        orcamentoRepoMock.inserir.mockResolvedValue(orcamentoSalvo)

        const dto = OrcamentoMother.criarDTO({ idPrestador })
        // Act
        const resultado = await useCase.execute(dto)
        // Assert
        expect(resultado).toBe(orcamentoSalvo)
        expect(servicoRepoMock.buscarPorIdPrestador).not.toHaveBeenCalled()
    })

    it('deve cadastrar com a descricao enviada', async () => {
        // Arrange
        const idPrestador = new Types.ObjectId().toString()
        const descricao = 'Inclui material, deslocamento e 90 dias de garantia.'
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idPrestadorDireto: idPrestador }))
        orcamentoRepoMock.inserir.mockImplementation(async orcamento => orcamento)
        // Act
        const resultado = await useCase.execute(OrcamentoMother.criarDTO({ idPrestador, descricao }))
        // Assert
        expect(resultado.descricao).toBe(descricao)
    })

    it('deve cadastrar sem descricao, já que ela é opcional', async () => {
        // Arrange
        const idPrestador = new Types.ObjectId().toString()
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idPrestadorDireto: idPrestador }))
        orcamentoRepoMock.inserir.mockImplementation(async orcamento => orcamento)
        // Act
        const resultado = await useCase.execute(OrcamentoMother.criarDTO({ idPrestador }))
        // Assert
        expect(resultado.descricao).toBeUndefined()
    })

    it('deve lançar ValorLimiteError quando descricao enviada tiver menos de 5 caracteres', async () => {
        // Arrange
        const dto = OrcamentoMother.criarDTO({ descricao: 'abc' })
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(ValorLimiteError)
        expect(orcamentoRepoMock.inserir).not.toHaveBeenCalled()
    })

    it('deve cadastrar com o prazoEstimadoHoras enviado', async () => {
        // Arrange
        const idPrestador = new Types.ObjectId().toString()
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idPrestadorDireto: idPrestador }))
        orcamentoRepoMock.inserir.mockImplementation(async orcamento => orcamento)
        // Act
        const resultado = await useCase.execute(OrcamentoMother.criarDTO({ idPrestador, prazoEstimadoHoras: 72 }))
        // Assert
        expect(resultado.prazoEstimadoHoras).toBe(72)
    })

    it.each([
        ['ausente', undefined],
        ['fracionado', 1.5],
        ['string', '72']
    ])('deve lançar FormatoInvalidoError quando prazoEstimadoHoras for %s', async (_, prazoInvalido) => {
        // Arrange — sem default: o prazo é obrigatório
        const dto = { ...OrcamentoMother.criarDTO(), prazoEstimadoHoras: prazoInvalido as any }
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(FormatoInvalidoError)
        expect(orcamentoRepoMock.inserir).not.toHaveBeenCalled()
    })

    it('deve lançar ValorLimiteError quando valorEstimado for menor que 1', async () => {
        // Arrange
        const dto = OrcamentoMother.criarDTO({ valorEstimado: 0 })
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(ValorLimiteError)
        expect(orcamentoRepoMock.inserir).not.toHaveBeenCalled()
    })

    it('deve lançar ValorLimiteError quando prazoEstimadoHoras for menor que 1', async () => {
        // Arrange
        const dto = OrcamentoMother.criarDTO({ prazoEstimadoHoras: 0 })
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(ValorLimiteError)
    })

    it('deve lançar CampoObrigatorioVazioError se idSolicitacao não for informado', async () => {
        // Arrange — spread após criarDTO para sobrescrever o idSolicitacao já gerado pelo ??
        const dto = { ...OrcamentoMother.criarDTO(), idSolicitacao: undefined as any }
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(CampoObrigatorioVazioError)
        expect(solicitacaoRepoMock.buscarPorId).not.toHaveBeenCalled()
    })

    it('deve lançar RecursoNaoEncontradoError se solicitação não existir', async () => {
        // Arrange
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(null)
        const dto = OrcamentoMother.criarDTO()
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(new RecursoNaoEncontradoError('Solicitação'))
    })

    it('deve lançar OperacaoNaoPermitidaError se prestador tentar orçar solicitação própria', async () => {
        // Arrange
        const idClienteLogado = new Types.ObjectId().toString()
        const solicitacao = SolicitacaoMother.criarValido({ idCliente: idClienteLogado })
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        const dto = OrcamentoMother.criarDTO({ idClienteLogado })
        // Act & Assert
        await expect(useCase.execute(dto))
            .rejects.toThrow(new OperacaoNaoPermitidaError('Não é permitido enviar orçamento para a própria solicitação.'))
        expect(orcamentoRepoMock.inserir).not.toHaveBeenCalled()
    })

    it('deve lançar OperacaoNaoPermitidaError se solicitação não estiver aberta', async () => {
        // Arrange
        const solicitacao = SolicitacaoMother.criarValido({ status: StatusSolicitacao.ENCERRADA })
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        const dto = OrcamentoMother.criarDTO()
        // Act & Assert
        await expect(useCase.execute(dto))
            .rejects.toThrow(new OperacaoNaoPermitidaError("Só é possível enviar orçamento para solicitações com status 'aberta'."))
    })

    it('deve lançar AcessoProibidoError se solicitação direta for endereçada a outro prestador', async () => {
        // Arrange
        const outroPrestador = new Types.ObjectId().toString()
        const idPrestador = new Types.ObjectId().toString()
        const solicitacao = SolicitacaoMother.criarValido({ idPrestadorDireto: outroPrestador })
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        const dto = OrcamentoMother.criarDTO({ idPrestador })
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(AcessoProibidoError)
    })

    it('deve lançar AcessoProibidoError se categoria do prestador não coincidir com a da solicitação', async () => {
        // Arrange
        const idPrestador = new Types.ObjectId().toString()
        const solicitacao = SolicitacaoMother.criarValido({ idCategoria: new Types.ObjectId().toString() })
        const servico = ServicoMother.criarValido({ idPrestador, idCategoria: new Types.ObjectId().toString() })
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        servicoRepoMock.buscarPorIdPrestador.mockResolvedValue([servico])
        const dto = OrcamentoMother.criarDTO({ idPrestador })
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(AcessoProibidoError)
    })

    it('deve lançar AcessoProibidoError se o único serviço da categoria estiver pausado', async () => {
        // Arrange
        const idCategoria = new Types.ObjectId().toString()
        const idPrestador = new Types.ObjectId().toString()
        const solicitacao = SolicitacaoMother.criarValido({ idCategoria })
        const servicoPausado = ServicoMother.criarValido({ idPrestador, idCategoria, ativo: false })
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        servicoRepoMock.buscarPorIdPrestador.mockResolvedValue([servicoPausado])
        const dto = OrcamentoMother.criarDTO({ idPrestador })
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(AcessoProibidoError)
        expect(orcamentoRepoMock.inserir).not.toHaveBeenCalled()
    })

    it('deve recusar o orçamento de quem não tem WhatsApp sem inserir (CA-24)', async () => {
        // Arrange — tudo o mais válido: solicitação aberta na categoria de um serviço ofertado
        const idCategoria = new Types.ObjectId().toString()
        const idPrestador = new Types.ObjectId().toString()
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCategoria }))
        servicoRepoMock.buscarPorIdPrestador.mockResolvedValue([ServicoMother.criarValido({ idPrestador, idCategoria })])
        usuarioRepoMock.buscarPorId.mockResolvedValue(UsuarioMother.criarUsuarioValido({ whatsapp: undefined }))
        const dto = OrcamentoMother.criarDTO({ idPrestador })
        // Act & Assert
        await expect(useCase.execute(dto))
            .rejects.toThrow(new OperacaoNaoPermitidaError('Cadastre um número de WhatsApp antes de enviar um orçamento.'))
        expect(usuarioRepoMock.buscarPorId).toHaveBeenCalledWith(dto.idClienteLogado)
        expect(orcamentoRepoMock.inserir).not.toHaveBeenCalled()
    })

    it('deve lançar RecursoNaoEncontradoError quando o usuário logado não existir', async () => {
        // Arrange
        usuarioRepoMock.buscarPorId.mockResolvedValue(null)
        const dto = OrcamentoMother.criarDTO()
        // Act & Assert
        await expect(useCase.execute(dto)).rejects.toThrow(new RecursoNaoEncontradoError('Cliente'))
        expect(orcamentoRepoMock.inserir).not.toHaveBeenCalled()
    })
})
