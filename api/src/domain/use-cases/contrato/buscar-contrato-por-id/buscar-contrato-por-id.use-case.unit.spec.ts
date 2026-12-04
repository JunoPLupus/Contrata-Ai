import { Types } from "mongoose";
import { BuscarContratoPorIdUseCase } from "./buscar-contrato-por-id.use-case";
import { ContratоMother } from "../../../../test-helpers/contrato.mother";
import { PrestadorMother } from "../../../../test-helpers/prestador.mother";
import { UsuarioMother } from "../../../../test-helpers/usuario.mother";
import { SolicitacaoMother } from "../../../../test-helpers/solicitacao.mother";
import { OrcamentoMother } from "../../../../test-helpers/orcamento.mother";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";

describe('BuscarContratoPorIdUseCase', () => {
    let useCase: BuscarContratoPorIdUseCase
    let contratoRepoMock: ReturnType<typeof ContratоMother.criarRepositoryMock>
    let prestadorRepoMock: jest.Mocked<{ buscarPorId: jest.Mock }>
    let usuarioRepoMock: jest.Mocked<{ buscarPorId: jest.Mock }>
    let solicitacaoRepoMock: ReturnType<typeof SolicitacaoMother.criarRepositoryMock>
    let orcamentoRepoMock: ReturnType<typeof OrcamentoMother.criarRepositoryMock>

    const idCliente = new Types.ObjectId().toString()
    const idPrestador = new Types.ObjectId().toString()

    beforeEach(() => {
        contratoRepoMock = ContratоMother.criarRepositoryMock()
        prestadorRepoMock = { buscarPorId: jest.fn() } as any
        usuarioRepoMock = { buscarPorId: jest.fn() } as any
        solicitacaoRepoMock = SolicitacaoMother.criarRepositoryMock()
        orcamentoRepoMock = OrcamentoMother.criarRepositoryMock()
        useCase = new BuscarContratoPorIdUseCase(contratoRepoMock as any, prestadorRepoMock as any, usuarioRepoMock as any, solicitacaoRepoMock, orcamentoRepoMock)
    })

    it('deve retornar o contrato para o cliente vinculado', async () => {
        // Arrange
        const contrato = ContratоMother.criarValido({ idCliente, whatsappLiberado: false })
        contratoRepoMock.buscarPorId.mockResolvedValue(contrato)

        // Act
        const resultado = await useCase.execute(contrato.id!, idCliente)

        // Assert
        expect(resultado.id).toBe(contrato.id)
    })

    it('deve retornar o contrato para o prestador vinculado', async () => {
        // Arrange
        const contrato = ContratоMother.criarValido({ idPrestador, whatsappLiberado: false })
        contratoRepoMock.buscarPorId.mockResolvedValue(contrato)

        // Act
        const resultado = await useCase.execute(contrato.id!, new Types.ObjectId().toString(), idPrestador)

        // Assert
        expect(resultado.id).toBe(contrato.id)
    })

    it('deve incluir whatsappPrestador quando whatsappLiberado é true', async () => {
        // Arrange
        const idDonoPresador = new Types.ObjectId().toString()
        const contrato = ContratоMother.criarValido({ idCliente, idPrestador, whatsappLiberado: true })
        const prestador = PrestadorMother.criarValido({ id: idPrestador, idCliente: idDonoPresador })
        const usuario = UsuarioMother.criarUsuarioValido({ id: idDonoPresador, whatsapp: '11999999999' })

        contratoRepoMock.buscarPorId.mockResolvedValue(contrato)
        prestadorRepoMock.buscarPorId.mockResolvedValue(prestador)
        usuarioRepoMock.buscarPorId.mockResolvedValue(usuario)

        // Act
        const resultado = await useCase.execute(contrato.id!, idCliente)

        // Assert
        expect((resultado as any).whatsappPrestador).toBe('11999999999')
    })

    it('não deve expor whatsapp quando whatsappLiberado é false', async () => {
        // Arrange
        const contrato = ContratоMother.criarValido({ idCliente, whatsappLiberado: false })
        contratoRepoMock.buscarPorId.mockResolvedValue(contrato)

        // Act
        const resultado = await useCase.execute(contrato.id!, idCliente)

        // Assert
        expect((resultado as any).whatsappPrestador).toBeUndefined()
    })

    it('deve trazer o resumo no detalhe do contrato (CA-11)', async () => {
        // Arrange
        const idDonoPrestador = new Types.ObjectId().toString()
        const contrato = ContratоMother.criarValido({ idCliente, idPrestador, whatsappLiberado: true })
        const prestador = PrestadorMother.criarValido({ id: idPrestador, idCliente: idDonoPrestador })
        const cliente = UsuarioMother.criarUsuarioValido({ id: idCliente, nome: 'Mariana Alves' })
        const donoPrestador = UsuarioMother.criarUsuarioValido({ id: idDonoPrestador, nome: 'Carlos Pereira', whatsapp: '11999999999' })

        contratoRepoMock.buscarPorId.mockResolvedValue(contrato)
        solicitacaoRepoMock.buscarPorId.mockResolvedValue(SolicitacaoMother.criarValido({ idCliente, descricao: 'Pintar a sala' }))
        orcamentoRepoMock.buscarPorId.mockResolvedValue(OrcamentoMother.criarValido({ id: contrato.idOrcamento, valorEstimado: 1800 }))
        prestadorRepoMock.buscarPorId.mockResolvedValue(prestador)
        usuarioRepoMock.buscarPorId.mockImplementation(async (id: string) => [cliente, donoPrestador].find(u => u.id === id) ?? null)

        // Act
        const resultado = await useCase.execute(contrato.id!, idCliente)

        // Assert
        expect(solicitacaoRepoMock.buscarPorId).toHaveBeenCalledWith(contrato.idSolicitacao)
        expect(orcamentoRepoMock.buscarPorId).toHaveBeenCalledWith(contrato.idOrcamento)
        expect({
            descricaoSolicitacao: resultado.descricaoSolicitacao,
            valorEstimado: resultado.valorEstimado,
            nomeCliente: resultado.nomeCliente,
            nomePrestador: resultado.nomePrestador,
            whatsappPrestador: resultado.whatsappPrestador,
        }).toEqual({
            descricaoSolicitacao: 'Pintar a sala',
            valorEstimado: 1800,
            nomeCliente: 'Mariana Alves',
            nomePrestador: 'Carlos Pereira',
            whatsappPrestador: '11999999999',
        })
    })

    it('deve lançar RecursoNaoEncontradoError se contrato não existir', async () => {
        // Arrange
        contratoRepoMock.buscarPorId.mockResolvedValue(null)

        // Act & Assert
        await expect(useCase.execute('id-inexistente', idCliente))
            .rejects.toThrow(RecursoNaoEncontradoError)
    })

    it('deve lançar AcessoProibidoError se usuário não for parte', async () => {
        // Arrange
        const contrato = ContratоMother.criarValido({ idCliente: new Types.ObjectId().toString() })
        contratoRepoMock.buscarPorId.mockResolvedValue(contrato)

        // Act & Assert
        await expect(useCase.execute(contrato.id!, idCliente))
            .rejects.toThrow(AcessoProibidoError)
    })
})
