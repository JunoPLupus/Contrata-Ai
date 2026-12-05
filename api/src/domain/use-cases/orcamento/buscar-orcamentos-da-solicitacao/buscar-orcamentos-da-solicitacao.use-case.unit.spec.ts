import { Types } from "mongoose";
import { BuscarOrcamentosDaSolicitacaoUseCase } from "./buscar-orcamentos-da-solicitacao.use-case";
import { OrcamentoMother } from "../../../../test-helpers/orcamento.mother";
import { SolicitacaoMother } from "../../../../test-helpers/solicitacao.mother";
import { PrestadorMother } from "../../../../test-helpers/prestador.mother";
import { UsuarioMother } from "../../../../test-helpers/usuario.mother";
import { ContratоMother } from "../../../../test-helpers/contrato.mother";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";
import { StatusOrcamento } from "../../../value-objects/orcamento/status/status.vo";
import { StatusSolicitacao } from "../../../value-objects/solicitacao/status/status.vo";

describe('BuscarOrcamentosDaSolicitacaoUseCase', () => {
    let useCase: BuscarOrcamentosDaSolicitacaoUseCase
    let orcamentoRepoMock: ReturnType<typeof OrcamentoMother.criarRepositoryMock>
    let solicitacaoRepoMock: ReturnType<typeof SolicitacaoMother.criarRepositoryMock>
    let prestadorRepoMock: ReturnType<typeof PrestadorMother.criarRepositoryMock>
    let usuarioRepoMock: ReturnType<typeof UsuarioMother.criarRepositoryMock>
    let contratoRepoMock: ReturnType<typeof ContratоMother.criarRepositoryMock>

    beforeEach(() => {
        orcamentoRepoMock = OrcamentoMother.criarRepositoryMock()
        solicitacaoRepoMock = SolicitacaoMother.criarRepositoryMock()
        prestadorRepoMock = PrestadorMother.criarRepositoryMock()
        usuarioRepoMock = UsuarioMother.criarRepositoryMock()
        contratoRepoMock = ContratоMother.criarRepositoryMock()
        useCase = new BuscarOrcamentosDaSolicitacaoUseCase(orcamentoRepoMock, solicitacaoRepoMock, prestadorRepoMock, usuarioRepoMock, contratoRepoMock)
    })

    it('deve retornar orçamentos pendentes, aceitos e encerrados da solicitação, sem os cancelados', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idSolicitacao = new Types.ObjectId().toString()
        const solicitacao = SolicitacaoMother.criarValido({ idCliente })
        const pendente = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.PENDENTE })
        const aceito = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.ACEITO })
        const encerrado = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.ENCERRADO })
        const cancelado = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.CANCELADO })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([pendente, aceito, encerrado, cancelado])
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente)
        // Assert
        expect(resultado.map(o => o.id)).toEqual([pendente.id, aceito.id, encerrado.id])
        expect(orcamentoRepoMock.buscarPorIdSolicitacao).toHaveBeenCalledWith(idSolicitacao)
    })

    it('deve retornar array vazio se só houver orçamentos cancelados pelo prestador', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idSolicitacao = new Types.ObjectId().toString()
        const solicitacao = SolicitacaoMother.criarValido({ idCliente })
        const cancelado = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.CANCELADO })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([cancelado])
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente)
        // Assert
        expect(resultado).toHaveLength(0)
    })

    it('deve devolver o aceito e os encerrados do pedido encerrado, com o nome do prestador (CA-18)', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idSolicitacao = new Types.ObjectId().toString()
        const prestadorAceito = PrestadorMother.criarValido({ idCliente: new Types.ObjectId().toString() })
        const prestadorEncerrado = PrestadorMother.criarValido({ idCliente: new Types.ObjectId().toString() })
        const usuarioAceito = UsuarioMother.criarUsuarioValido({ id: prestadorAceito.idCliente, nome: 'Maria Eletricista' })
        const usuarioEncerrado = UsuarioMother.criarUsuarioValido({ id: prestadorEncerrado.idCliente, nome: 'João Encanador' })
        const aceito = OrcamentoMother.criarValido({ idSolicitacao, idPrestador: prestadorAceito.id, status: StatusOrcamento.ACEITO })
        const encerrado = OrcamentoMother.criarValido({ idSolicitacao, idPrestador: prestadorEncerrado.id, status: StatusOrcamento.ENCERRADO })
        const cancelado = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.CANCELADO })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ENCERRADA }))
        orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([aceito, encerrado, cancelado])
        prestadorRepoMock.buscarPorId.mockImplementation(async id => [prestadorAceito, prestadorEncerrado].find(p => p.id === id) ?? null)
        usuarioRepoMock.buscarPorId.mockImplementation(async id => [usuarioAceito, usuarioEncerrado].find(u => u.id === id) ?? null)
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente)
        // Assert
        expect(resultado.map(o => [o.id, o.status, o.nomePrestador])).toEqual([
            [aceito.id, 'aceito', 'Maria Eletricista'],
            [encerrado.id, 'encerrado', 'João Encanador'],
        ])
    })

    it('deve devolver os encerrados do pedido cancelado (CA-18)', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idSolicitacao = new Types.ObjectId().toString()
        const primeiro = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.ENCERRADO })
        const segundo = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.ENCERRADO })
        const cancelado = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.CANCELADO })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.CANCELADA }))
        orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([primeiro, segundo, cancelado])
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente)
        // Assert
        expect(resultado.map(o => [o.id, o.status])).toEqual([
            [primeiro.id, 'encerrado'],
            [segundo.id, 'encerrado'],
        ])
    })

    it('deve informar o nome do prestador de cada orçamento (CA-03)', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idSolicitacao = new Types.ObjectId().toString()
        const prestadorMaria = PrestadorMother.criarValido({ idCliente: new Types.ObjectId().toString() })
        const prestadorJoao = PrestadorMother.criarValido({ idCliente: new Types.ObjectId().toString() })
        const usuarioMaria = UsuarioMother.criarUsuarioValido({ id: prestadorMaria.idCliente, nome: 'Maria Eletricista' })
        const usuarioJoao = UsuarioMother.criarUsuarioValido({ id: prestadorJoao.idCliente, nome: 'João Encanador' })
        const orcamentoMaria = OrcamentoMother.criarValido({ idSolicitacao, idPrestador: prestadorMaria.id, status: StatusOrcamento.PENDENTE })
        const orcamentoJoao = OrcamentoMother.criarValido({ idSolicitacao, idPrestador: prestadorJoao.id, status: StatusOrcamento.ACEITO })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente }))
        orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([orcamentoMaria, orcamentoJoao])
        prestadorRepoMock.buscarPorId.mockImplementation(async id => [prestadorMaria, prestadorJoao].find(p => p.id === id) ?? null)
        usuarioRepoMock.buscarPorId.mockImplementation(async id => [usuarioMaria, usuarioJoao].find(u => u.id === id) ?? null)
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente)
        // Assert
        expect(resultado.map(o => [o.id, o.nomePrestador])).toEqual([
            [orcamentoMaria.id, 'Maria Eletricista'],
            [orcamentoJoao.id, 'João Encanador'],
        ])
    })

    it('deve devolver o orçamento sem o nome quando o prestador não existir (CA-03)', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idSolicitacao = new Types.ObjectId().toString()
        const orcamento = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.PENDENTE, valorEstimado: 480.5 })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente }))
        orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([orcamento])
        prestadorRepoMock.buscarPorId.mockResolvedValue(null)
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente)
        // Assert
        expect(resultado).toHaveLength(1)
        expect(resultado[0].valorEstimado).toBe(480.5)
        expect(resultado[0].nomePrestador).toBeUndefined()
        expect(usuarioRepoMock.buscarPorId).not.toHaveBeenCalled()
    })

    it('deve devolver o orçamento sem o nome quando o usuário do prestador não existir (CA-03)', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idSolicitacao = new Types.ObjectId().toString()
        const prestador = PrestadorMother.criarValido()
        const orcamento = OrcamentoMother.criarValido({ idSolicitacao, idPrestador: prestador.id, status: StatusOrcamento.PENDENTE, valorEstimado: 480.5 })

        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente }))
        orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([orcamento])
        prestadorRepoMock.buscarPorId.mockResolvedValue(prestador)
        usuarioRepoMock.buscarPorId.mockResolvedValue(null)
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente)
        // Assert
        expect(resultado).toHaveLength(1)
        expect(resultado[0].valorEstimado).toBe(480.5)
        expect(resultado[0].nomePrestador).toBeUndefined()
        expect(usuarioRepoMock.buscarPorId).toHaveBeenCalledWith(prestador.idCliente)
    })

    it('deve lançar RecursoNaoEncontradoError se a solicitação não existir', async () => {
        // Arrange
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(null)
        // Act & Assert
        await expect(useCase.execute(new Types.ObjectId().toString(), new Types.ObjectId().toString()))
            .rejects.toThrow(RecursoNaoEncontradoError)
        expect(orcamentoRepoMock.buscarPorIdSolicitacao).not.toHaveBeenCalled()
    })

    it('deve lançar AcessoProibidoError se o cliente não for o dono da solicitação', async () => {
        // Arrange
        const solicitacao = SolicitacaoMother.criarValido({ idCliente: new Types.ObjectId().toString() })
        const outroCliente = new Types.ObjectId().toString()
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(solicitacao)
        // Act & Assert
        await expect(useCase.execute(new Types.ObjectId().toString(), outroCliente))
            .rejects.toThrow(AcessoProibidoError)
        expect(orcamentoRepoMock.buscarPorIdSolicitacao).not.toHaveBeenCalled()
    })

    describe('idContrato do orçamento aceito', () => {
        it('deve devolver o orçamento aceito com o idContrato do contrato do pedido (CA-08)', async () => {
            // Arrange
            const idCliente = new Types.ObjectId().toString()
            const idSolicitacao = new Types.ObjectId().toString()
            const aceito = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.ACEITO })
            const encerrado = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.ENCERRADO })

            solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ENCERRADA }))
            orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([encerrado, aceito])
            contratoRepoMock.buscarPorIdSolicitacao.mockResolvedValue(
                ContratоMother.criarValido({ id: '665f1c2a9b1e8a0012345678', idSolicitacao, idOrcamento: aceito.id })
            )
            // Act
            const resultado = await useCase.execute(idSolicitacao, idCliente)
            // Assert — só o aceito traz o campo
            expect(resultado.map(o => [o.id, o.idContrato])).toEqual([
                [encerrado.id, undefined],
                [aceito.id, '665f1c2a9b1e8a0012345678'],
            ])
            expect(contratoRepoMock.buscarPorIdSolicitacao).toHaveBeenCalledTimes(1)
            expect(contratoRepoMock.buscarPorIdSolicitacao).toHaveBeenCalledWith(idSolicitacao)
        })

        it('não deve buscar contrato quando nenhum orçamento visível estiver aceito', async () => {
            // Arrange
            const idCliente = new Types.ObjectId().toString()
            const idSolicitacao = new Types.ObjectId().toString()
            const pendente = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.PENDENTE })
            const encerrado = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.ENCERRADO })

            solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente }))
            orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([pendente, encerrado])
            // Act
            const resultado = await useCase.execute(idSolicitacao, idCliente)
            // Assert
            expect(resultado.map(o => o.idContrato)).toEqual([undefined, undefined])
            expect(contratoRepoMock.buscarPorIdSolicitacao).not.toHaveBeenCalled()
        })

        it('deve devolver o aceito sem o idContrato quando o contrato não for achado', async () => {
            // Arrange
            const idCliente = new Types.ObjectId().toString()
            const idSolicitacao = new Types.ObjectId().toString()
            const aceito = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.ACEITO })

            solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ENCERRADA }))
            orcamentoRepoMock.buscarPorIdSolicitacao.mockResolvedValue([aceito])
            contratoRepoMock.buscarPorIdSolicitacao.mockResolvedValue(null)
            // Act
            const resultado = await useCase.execute(idSolicitacao, idCliente)
            // Assert
            expect(resultado).toHaveLength(1)
            expect(resultado[0].id).toBe(aceito.id)
            expect(resultado[0].idContrato).toBeUndefined()
        })
    })
})
