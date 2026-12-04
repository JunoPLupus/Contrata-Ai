import { Types } from "mongoose";
import { BuscarContratosDoUsuarioUseCase } from "./buscar-contratos-do-usuario.use-case";
import { ContratоMother } from "../../../../test-helpers/contrato.mother";
import { SolicitacaoMother } from "../../../../test-helpers/solicitacao.mother";
import { OrcamentoMother } from "../../../../test-helpers/orcamento.mother";
import { PrestadorMother } from "../../../../test-helpers/prestador.mother";
import { UsuarioMother } from "../../../../test-helpers/usuario.mother";
import { Solicitacao } from "../../../entities/solicitacao/solicitacao.entity";
import { Orcamento } from "../../../entities/orcamento/orcamento.entity";
import { Prestador } from "../../../entities/prestador/prestador.entity";
import { Usuario } from "../../../entities/usuario/usuario.entity";

describe('BuscarContratosDoUsuarioUseCase', () => {
    let useCase: BuscarContratosDoUsuarioUseCase
    let contratoRepoMock: ReturnType<typeof ContratоMother.criarRepositoryMock>
    let solicitacaoRepoMock: ReturnType<typeof SolicitacaoMother.criarRepositoryMock>
    let orcamentoRepoMock: ReturnType<typeof OrcamentoMother.criarRepositoryMock>
    let prestadorRepoMock: ReturnType<typeof PrestadorMother.criarRepositoryMock>
    let usuarioRepoMock: ReturnType<typeof UsuarioMother.criarRepositoryMock>

    beforeEach(() => {
        contratoRepoMock = ContratоMother.criarRepositoryMock()
        solicitacaoRepoMock = SolicitacaoMother.criarRepositoryMock()
        orcamentoRepoMock = OrcamentoMother.criarRepositoryMock()
        prestadorRepoMock = PrestadorMother.criarRepositoryMock()
        usuarioRepoMock = UsuarioMother.criarRepositoryMock()
        useCase = new BuscarContratosDoUsuarioUseCase(contratoRepoMock, solicitacaoRepoMock, orcamentoRepoMock, prestadorRepoMock, usuarioRepoMock)
    })

    /** Monta um contrato com pedido, orçamento, cliente e prestador próprios, e devolve o que cada mock acha. */
    function cenario(dados: { descricao: string, valor: number, nomeCliente: string, nomePrestador: string }) {
        const idSolicitacao = new Types.ObjectId().toString()
        const idCliente = new Types.ObjectId().toString()
        const prestador = PrestadorMother.criarValido({ idCliente: new Types.ObjectId().toString() })
        const orcamento = OrcamentoMother.criarValido({ idSolicitacao, idPrestador: prestador.id, valorEstimado: dados.valor })
        const contrato = ContratоMother.criarValido({ idSolicitacao, idOrcamento: orcamento.id, idCliente, idPrestador: prestador.id })
        return {
            contrato,
            solicitacao: [idSolicitacao, SolicitacaoMother.criarValido({ idCliente, descricao: dados.descricao })] as [string, Solicitacao],
            orcamento: [orcamento.id!, orcamento] as [string, Orcamento],
            prestador: [prestador.id!, prestador] as [string, Prestador],
            usuarios: [
                [idCliente, UsuarioMother.criarUsuarioValido({ id: idCliente, nome: dados.nomeCliente })],
                [prestador.idCliente, UsuarioMother.criarUsuarioValido({ id: prestador.idCliente, nome: dados.nomePrestador })],
            ] as [string, Usuario][],
        }
    }

    function responderPorId(cenarios: ReturnType<typeof cenario>[]) {
        const solicitacoes = new Map(cenarios.map(c => c.solicitacao))
        const orcamentos = new Map(cenarios.map(c => c.orcamento))
        const prestadores = new Map(cenarios.map(c => c.prestador))
        const usuarios = new Map(cenarios.flatMap(c => c.usuarios))
        solicitacaoRepoMock.buscarPorId.mockImplementation(async id => solicitacoes.get(id) ?? null)
        orcamentoRepoMock.buscarPorId.mockImplementation(async id => orcamentos.get(id) ?? null)
        prestadorRepoMock.buscarPorId.mockImplementation(async id => prestadores.get(id) ?? null)
        usuarioRepoMock.buscarPorId.mockImplementation(async id => usuarios.get(id) ?? null)
    }

    it('deve retornar contratos como cliente quando sem idPrestador', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const contratos = [ContratоMother.criarValido({ idCliente })]
        contratoRepoMock.buscarPorIdCliente.mockResolvedValue(contratos)

        // Act
        const resultado = await useCase.execute(idCliente)

        // Assert
        expect(contratoRepoMock.buscarPorIdCliente).toHaveBeenCalledWith(idCliente)
        expect(contratoRepoMock.buscarPorIdPrestador).not.toHaveBeenCalled()
        expect(resultado).toHaveLength(1)
    })

    it('deve unificar contratos como cliente e como prestador sem duplicatas', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idPrestador = new Types.ObjectId().toString()
        const contratoComCliente = ContratоMother.criarValido({ idCliente })
        const contratoComPrestador = ContratоMother.criarValido({ idPrestador })

        contratoRepoMock.buscarPorIdCliente.mockResolvedValue([contratoComCliente])
        contratoRepoMock.buscarPorIdPrestador.mockResolvedValue([contratoComPrestador])

        // Act
        const resultado = await useCase.execute(idCliente, idPrestador)

        // Assert
        expect(resultado).toHaveLength(2)
    })

    it('não deve duplicar contrato que aparece nas duas listas', async () => {
        // Arrange
        const idCliente = new Types.ObjectId().toString()
        const idPrestador = new Types.ObjectId().toString()
        const contratoCompartilhado = ContratоMother.criarValido({ idCliente, idPrestador })

        contratoRepoMock.buscarPorIdCliente.mockResolvedValue([contratoCompartilhado])
        contratoRepoMock.buscarPorIdPrestador.mockResolvedValue([contratoCompartilhado])

        // Act
        const resultado = await useCase.execute(idCliente, idPrestador)

        // Assert
        expect(resultado).toHaveLength(1)
    })

    it('deve trazer o resumo de cada contrato (CA-11)', async () => {
        // Arrange
        const pintura = cenario({ descricao: 'Pintar a sala', valor: 1800, nomeCliente: 'Mariana Alves', nomePrestador: 'Carlos Pereira' })
        const tomada = cenario({ descricao: 'Trocar tomadas', valor: 350.5, nomeCliente: 'Ana Souza', nomePrestador: 'João Encanador' })
        const idCliente = pintura.contrato.idCliente
        const idPrestador = tomada.contrato.idPrestador
        contratoRepoMock.buscarPorIdCliente.mockResolvedValue([pintura.contrato])
        contratoRepoMock.buscarPorIdPrestador.mockResolvedValue([tomada.contrato])
        responderPorId([pintura, tomada])

        // Act
        const resultado = await useCase.execute(idCliente, idPrestador)

        // Assert
        expect(resultado.map(c => ({
            id: c.id,
            descricaoSolicitacao: c.descricaoSolicitacao,
            valorEstimado: c.valorEstimado,
            nomeCliente: c.nomeCliente,
            nomePrestador: c.nomePrestador,
        }))).toEqual([
            { id: pintura.contrato.id, descricaoSolicitacao: 'Pintar a sala', valorEstimado: 1800, nomeCliente: 'Mariana Alves', nomePrestador: 'Carlos Pereira' },
            { id: tomada.contrato.id, descricaoSolicitacao: 'Trocar tomadas', valorEstimado: 350.5, nomeCliente: 'Ana Souza', nomePrestador: 'João Encanador' },
        ])
    })

    const completo = { descricaoSolicitacao: 'Pintar a sala', valorEstimado: 1800, nomeCliente: 'Mariana Alves', nomePrestador: 'Carlos Pereira' }
    it.each([
        ['o pedido', 'solicitacao', { ...completo, descricaoSolicitacao: undefined }],
        ['o orçamento', 'orcamento', { ...completo, valorEstimado: undefined }],
        ['o usuário da cliente', 'cliente', { ...completo, nomeCliente: undefined }],
        ['o prestador', 'prestador', { ...completo, nomePrestador: undefined }],
        ['o usuário do prestador', 'usuarioPrestador', { ...completo, nomePrestador: undefined }],
    ])('deve deixar ausente só o campo cuja origem não existe: sem %s (CA-11)', async (_nome, ausente, esperado) => {
        // Arrange
        const pintura = cenario({ descricao: 'Pintar a sala', valor: 1800, nomeCliente: 'Mariana Alves', nomePrestador: 'Carlos Pereira' })
        if (ausente === 'solicitacao') pintura.solicitacao[0] = 'outro'
        if (ausente === 'orcamento') pintura.orcamento[0] = 'outro'
        if (ausente === 'prestador') pintura.prestador[0] = 'outro'
        if (ausente === 'cliente') pintura.usuarios[0][0] = 'outro'
        if (ausente === 'usuarioPrestador') pintura.usuarios[1][0] = 'outro'
        contratoRepoMock.buscarPorIdCliente.mockResolvedValue([pintura.contrato])
        responderPorId([pintura])

        // Act
        const [resultado] = await useCase.execute(pintura.contrato.idCliente)

        // Assert
        expect(resultado.id).toBe(pintura.contrato.id)
        expect({
            descricaoSolicitacao: resultado.descricaoSolicitacao,
            valorEstimado: resultado.valorEstimado,
            nomeCliente: resultado.nomeCliente,
            nomePrestador: resultado.nomePrestador,
        }).toEqual(esperado)
    })
})
