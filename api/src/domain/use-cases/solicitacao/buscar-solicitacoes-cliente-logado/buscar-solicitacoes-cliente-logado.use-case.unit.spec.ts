import { Types } from "mongoose";

import { BuscarSolicitacoesClienteLogadoUseCase } from "./buscar-solicitacoes-cliente-logado.use-case";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";
import { Solicitacao } from "../../../entities/solicitacao/solicitacao.entity";
import { SolicitacaoFactory } from "../../../factories/solicitacao.factory";
import { SolicitacaoMother } from "../../../../test-helpers/solicitacao.mother";
import { OrcamentoMother } from "../../../../test-helpers/orcamento.mother";

describe('Testes unitários do Use-Case: Buscar Solicitações do Cliente Logado', () => {
    let useCase: BuscarSolicitacoesClienteLogadoUseCase
    let solicitacaoRepositoryMock: jest.Mocked<ISolicitacaoRepository>
    let orcamentoRepositoryMock: jest.Mocked<IOrcamentoRepository>
    let idCliente : string

    // O SolicitacaoMother não aceita id; a contagem é por id, então o pedido precisa de um
    const criarSolicitacaoComId = (id: string) =>
        SolicitacaoFactory.criar({ id, idCliente, idCategoria: new Types.ObjectId().toString(), descricao: 'Preciso de eletricista residencial' })

    beforeEach(() => {
        solicitacaoRepositoryMock = SolicitacaoMother.criarRepositoryMock()
        orcamentoRepositoryMock = OrcamentoMother.criarRepositoryMock()
        orcamentoRepositoryMock.contarPorIdsSolicitacao.mockResolvedValue(new Map())
        useCase = new BuscarSolicitacoesClienteLogadoUseCase(solicitacaoRepositoryMock, orcamentoRepositoryMock)

        idCliente = new Types.ObjectId().toString()
    })

    it('deve retornar lista de solicitações do cliente', async () => {
        // Arrange
        const solicitacoesMock = [
            SolicitacaoMother.criarValido({ idCliente }),
            SolicitacaoMother.criarValido({ idCliente })
        ]
        solicitacaoRepositoryMock.buscarPorIdCliente.mockResolvedValue(solicitacoesMock)
        // Act
        const resultado = await useCase.execute(idCliente)
        // Assert
        expect(solicitacaoRepositoryMock.buscarPorIdCliente).toHaveBeenCalledWith(idCliente)
        expect(resultado).toHaveLength(2)
        expect(resultado.every(s => s instanceof Solicitacao)).toBe(true)
    })

    it('deve retornar array vazio quando cliente não tiver solicitações', async () => {
        // Arrange
        solicitacaoRepositoryMock.buscarPorIdCliente.mockResolvedValue([])
        // Act
        const resultado = await useCase.execute(idCliente)
        // Assert
        expect(resultado).toHaveLength(0)
        expect(orcamentoRepositoryMock.contarPorIdsSolicitacao).not.toHaveBeenCalled()
    })

    it('deve informar a quantidade de orçamentos de cada pedido (CA-01)', async () => {
        // Arrange
        const idA = new Types.ObjectId().toString()
        const idB = new Types.ObjectId().toString()
        solicitacaoRepositoryMock.buscarPorIdCliente.mockResolvedValue([
            criarSolicitacaoComId(idA),
            criarSolicitacaoComId(idB)
        ])
        orcamentoRepositoryMock.contarPorIdsSolicitacao.mockResolvedValue(new Map([[idA, 3], [idB, 1]]))
        // Act
        const resultado = await useCase.execute(idCliente)
        // Assert
        expect(orcamentoRepositoryMock.contarPorIdsSolicitacao).toHaveBeenCalledTimes(1)
        expect(orcamentoRepositoryMock.contarPorIdsSolicitacao).toHaveBeenCalledWith([idA, idB])
        expect(resultado.map(s => [s.id, s.qtdOrcamentos])).toEqual([[idA, 3], [idB, 1]])
    })

    it('deve informar zero no pedido sem orçamentos (CA-01)', async () => {
        // Arrange — a contagem não traz o pedido sem orçamento
        const idComOrcamento = new Types.ObjectId().toString()
        const idSemOrcamento = new Types.ObjectId().toString()
        solicitacaoRepositoryMock.buscarPorIdCliente.mockResolvedValue([
            criarSolicitacaoComId(idComOrcamento),
            criarSolicitacaoComId(idSemOrcamento)
        ])
        orcamentoRepositoryMock.contarPorIdsSolicitacao.mockResolvedValue(new Map([[idComOrcamento, 2]]))
        // Act
        const resultado = await useCase.execute(idCliente)
        // Assert
        expect(resultado.map(s => [s.id, s.qtdOrcamentos])).toEqual([[idComOrcamento, 2], [idSemOrcamento, 0]])
    })
})
