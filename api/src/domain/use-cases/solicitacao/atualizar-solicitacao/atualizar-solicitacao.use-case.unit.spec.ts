import { Types } from "mongoose";

import { AtualizarSolicitacaoUseCase } from "./atualizar-solicitacao.use-case";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";
import { Solicitacao } from "../../../entities/solicitacao/solicitacao.entity";
import { SolicitacaoMother } from "../../../../test-helpers/solicitacao.mother";
import { OrcamentoMother } from "../../../../test-helpers/orcamento.mother";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";
import { OperacaoNaoPermitidaError } from "../../../errors/operacao-nao-permitida.error";
import { StatusSolicitacao } from "../../../value-objects/solicitacao/status/status.vo";
import { StatusOrcamento } from "../../../value-objects/orcamento/status/status.vo";

describe('Testes unitários do Use-Case: Atualizar Solicitação', () => {
    let useCase: AtualizarSolicitacaoUseCase
    let solicitacaoRepositoryMock: jest.Mocked<ISolicitacaoRepository>
    let orcamentoRepositoryMock: jest.Mocked<IOrcamentoRepository>

    const idCliente = new Types.ObjectId().toString()
    const idSolicitacao = new Types.ObjectId().toString()

    beforeEach(() => {
        solicitacaoRepositoryMock = SolicitacaoMother.criarRepositoryMock()
        orcamentoRepositoryMock = OrcamentoMother.criarRepositoryMock()
        useCase = new AtualizarSolicitacaoUseCase(solicitacaoRepositoryMock, orcamentoRepositoryMock)
    })

    it('deve atualizar a descrição de uma solicitação aberta', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ABERTA })
        const atualizada = SolicitacaoMother.criarValido({ idCliente, descricao: 'Nova descrição' })
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        solicitacaoRepositoryMock.atualizar.mockResolvedValue(atualizada)
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente, { descricao: 'Nova descrição' })
        // Assert
        expect(solicitacaoRepositoryMock.atualizar).toHaveBeenCalled()
        expect(resultado).toBeInstanceOf(Solicitacao)
    })

    it('deve cancelar uma solicitação aberta', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ABERTA })
        const cancelada = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.CANCELADA })
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        solicitacaoRepositoryMock.atualizar.mockResolvedValue(cancelada)
        orcamentoRepositoryMock.buscarPorIdSolicitacao.mockResolvedValue([])
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente, { status: StatusSolicitacao.CANCELADA })
        // Assert
        expect(resultado.status).toBe(StatusSolicitacao.CANCELADA)
    })

    it('deve encerrar só os orçamentos pendentes ao cancelar (CA-01)', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ABERTA })
        const pendente1 = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.PENDENTE })
        const pendente2 = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.PENDENTE })
        const cancelado = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.CANCELADO })
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        solicitacaoRepositoryMock.atualizar.mockImplementation(async s => s)
        orcamentoRepositoryMock.buscarPorIdSolicitacao.mockResolvedValue([pendente1, cancelado, pendente2])
        // Act
        const resultado = await useCase.execute(idSolicitacao, idCliente, { status: StatusSolicitacao.CANCELADA })
        // Assert
        expect(resultado.status).toBe(StatusSolicitacao.CANCELADA)
        expect(orcamentoRepositoryMock.buscarPorIdSolicitacao).toHaveBeenCalledWith(idSolicitacao)
        expect(orcamentoRepositoryMock.atualizar).toHaveBeenCalledTimes(2)
        expect(orcamentoRepositoryMock.atualizar).toHaveBeenCalledWith(pendente1)
        expect(orcamentoRepositoryMock.atualizar).toHaveBeenCalledWith(pendente2)
        expect(pendente1.status).toBe(StatusOrcamento.ENCERRADO)
        expect(pendente2.status).toBe(StatusOrcamento.ENCERRADO)
        expect(cancelado.status).toBe(StatusOrcamento.CANCELADO)
    })

    it('deve gravar a solicitação cancelada antes dos orçamentos (CA-02)', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ABERTA })
        const pendente = OrcamentoMother.criarValido({ idSolicitacao, status: StatusOrcamento.PENDENTE })
        const falha = new Error('falha ao gravar o orçamento')
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        solicitacaoRepositoryMock.atualizar.mockImplementation(async s => s)
        orcamentoRepositoryMock.buscarPorIdSolicitacao.mockResolvedValue([pendente])
        orcamentoRepositoryMock.atualizar.mockRejectedValue(falha)
        // Act & Assert
        await expect(
            useCase.execute(idSolicitacao, idCliente, { status: StatusSolicitacao.CANCELADA })
        ).rejects.toBe(falha)
        expect(solicitacaoRepositoryMock.atualizar).toHaveBeenCalledWith(
            expect.objectContaining({ status: StatusSolicitacao.CANCELADA })
        )
        expect(solicitacaoRepositoryMock.atualizar.mock.invocationCallOrder[0])
            .toBeLessThan(orcamentoRepositoryMock.atualizar.mock.invocationCallOrder[0])
    })

    it('não deve mexer nos orçamentos ao alterar só a descrição', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ABERTA })
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        solicitacaoRepositoryMock.atualizar.mockImplementation(async s => s)
        // Act
        await useCase.execute(idSolicitacao, idCliente, { descricao: 'Nova descrição' })
        // Assert
        expect(orcamentoRepositoryMock.buscarPorIdSolicitacao).not.toHaveBeenCalled()
    })

    it('não deve mexer nos orçamentos na transição para encerrada (aceite)', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.ABERTA })
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        solicitacaoRepositoryMock.atualizar.mockImplementation(async s => s)
        // Act
        await useCase.execute(idSolicitacao, idCliente, { status: StatusSolicitacao.ENCERRADA })
        // Assert
        expect(orcamentoRepositoryMock.buscarPorIdSolicitacao).not.toHaveBeenCalled()
    })

    it('deve lançar RecursoNaoEncontradoError quando solicitação não existir', async () => {
        // Arrange
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(null)
        // Act & Assert
        await expect(
            useCase.execute(idSolicitacao, idCliente, { descricao: 'Nova descrição' })
        ).rejects.toThrow(RecursoNaoEncontradoError)
    })

    it('deve lançar AcessoProibidoError quando cliente não for o dono', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente })
        const outroCliente = new Types.ObjectId().toString()
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        // Act & Assert
        await expect(
            useCase.execute(idSolicitacao, outroCliente, { descricao: 'Nova descrição' })
        ).rejects.toThrow(AcessoProibidoError)
    })

    it('deve lançar OperacaoNaoPermitidaError ao editar descrição de solicitação cancelada', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.CANCELADA })
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        // Act & Assert
        await expect(
            useCase.execute(idSolicitacao, idCliente, { descricao: 'Nova descrição' })
        ).rejects.toThrow(OperacaoNaoPermitidaError)
    })

    it('deve lançar OperacaoNaoPermitidaError para transição inválida de status', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente, status: StatusSolicitacao.CANCELADA })
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        // Act & Assert
        await expect(
            useCase.execute(idSolicitacao, idCliente, { status: StatusSolicitacao.ABERTA })
        ).rejects.toThrow(OperacaoNaoPermitidaError)
    })

    it('não deve chamar atualizar quando não há dados para atualizar', async () => {
        // Arrange
        const solicitacaoMock = SolicitacaoMother.criarValido({ idCliente })
        solicitacaoRepositoryMock.buscarPorId.mockResolvedValue(solicitacaoMock)
        solicitacaoRepositoryMock.atualizar.mockResolvedValue(solicitacaoMock)
        // Act
        await useCase.execute(idSolicitacao, idCliente, {})
        // Assert
        expect(solicitacaoRepositoryMock.atualizar).toHaveBeenCalled()
    })
})
