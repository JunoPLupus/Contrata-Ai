import mongoose, { Types } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import { Orcamento } from "../../../domain/entities/orcamento/orcamento.entity";
import { OrcamentoModel } from "../../models/orcamento/orcamento.model";
import { OrcamentoMongodbRepositoryImpl } from "./orcamento-mongodb.repository.impl";
import { OrcamentoMapper } from "./orcamento.mapper";
import { OrcamentoMother } from "../../../test-helpers/orcamento.mother";
import { StatusOrcamento } from "../../../domain/value-objects/orcamento/status/status.vo";

describe('Testes de Integração do Repository: Orçamento MongoDB', () => {
    let repository: OrcamentoMongodbRepositoryImpl
    let mongod: MongoMemoryServer
    let orcamentoMock: Orcamento

    beforeAll(async () => {
        mongod = await MongoMemoryServer.create()
        await mongoose.connect(mongod.getUri())
    })

    afterAll(async () => {
        await mongoose.disconnect()
        await mongod.stop()
    })

    beforeEach(() => {
        repository = new OrcamentoMongodbRepositoryImpl()
        orcamentoMock = OrcamentoMother.criarValido()
    })

    afterEach(async () => {
        const collections = mongoose.connection.collections
        for (const key in collections) {
            await collections[key].deleteMany({})
        }
    })

    describe('inserir()', () => {
        it('deve inserir um orçamento e retorná-lo com id', async () => {
            // Arrange & Act
            const inserido = await repository.inserir(orcamentoMock)
            // Assert
            expect(inserido).toBeInstanceOf(Orcamento)
            expect(inserido.id).toBeDefined()
            expect(inserido.valorEstimado).toBe(orcamentoMock.valorEstimado)
            expect(inserido.status).toBe(StatusOrcamento.PENDENTE)
        })

        it('deve persistir a descricao quando enviada', async () => {
            // Arrange
            const descricao = 'Inclui material, deslocamento e 90 dias de garantia.'
            // Act
            const inserido = await repository.inserir(OrcamentoMother.criarValido({ descricao }))
            const encontrado = await repository.buscarPorId(inserido.id!)
            // Assert
            expect(encontrado?.descricao).toBe(descricao)
        })

        it('deve persistir prazo_estimado_horas no documento', async () => {
            // Act
            const inserido = await repository.inserir(OrcamentoMother.criarValido({ prazoEstimadoHoras: 72 }))
            const documento = await OrcamentoModel.findById(inserido.id).lean()
            // Assert
            expect(inserido.prazoEstimadoHoras).toBe(72)
            expect(documento?.prazo_estimado_horas).toBe(72)
            expect(documento).not.toHaveProperty('prazo_dias')
        })

        it('deve recusar documento sem prazo_estimado_horas, já que não há default no banco', async () => {
            // Arrange
            const { prazo_estimado_horas, ...documentoSemPrazo } = OrcamentoMapper.paraDocumento(orcamentoMock)
            // Act & Assert
            await expect(OrcamentoModel.create(documentoSemPrazo)).rejects.toThrow(/prazo_estimado_horas/)
        })

        it('deve aceitar orçamento sem descricao', async () => {
            // Act
            const inserido = await repository.inserir(orcamentoMock)
            const documento = await OrcamentoModel.findById(inserido.id).lean()
            // Assert
            expect(inserido.descricao).toBeUndefined()
            expect(documento).not.toHaveProperty('descricao')
        })
    })

    describe('buscarPorId()', () => {
        it('deve buscar orçamento por ID e retornar entidade', async () => {
            // Arrange — valor diferente do default do mother, para o teste não passar por coincidência
            const documentoInserido = await OrcamentoModel.create(OrcamentoMapper.paraDocumento(OrcamentoMother.criarValido({ valorEstimado: 480.75 })))
            // Act
            const encontrado = await repository.buscarPorId(documentoInserido.id.toString())
            // Assert
            expect(encontrado).toBeInstanceOf(Orcamento)
            expect(documentoInserido.valor_estimado).toBe(480.75)
            expect(encontrado?.valorEstimado).toBe(480.75)
        })

        it('deve retornar null quando ID não for encontrado', async () => {
            // Arrange
            const idInexistente = new Types.ObjectId().toString()
            // Act
            const resultado = await repository.buscarPorId(idInexistente)
            // Assert
            expect(resultado).toBeNull()
        })
    })

    describe('buscarPorIdPrestador()', () => {
        it('deve buscar orçamentos por idPrestador e retornar lista', async () => {
            // Arrange
            const idPrestador = new Types.ObjectId().toString()
            const o1 = OrcamentoMother.criarValido({ idPrestador })
            const o2 = OrcamentoMother.criarValido({ idPrestador })
            await OrcamentoModel.create(OrcamentoMapper.paraDocumento(o1))
            await OrcamentoModel.create(OrcamentoMapper.paraDocumento(o2))
            // Act
            const resultado = await repository.buscarPorIdPrestador(idPrestador)
            // Assert
            expect(resultado).toHaveLength(2)
            expect(resultado.every(o => o.idPrestador === idPrestador)).toBe(true)
        })

        it('deve retornar array vazio quando prestador não tiver orçamentos', async () => {
            const resultado = await repository.buscarPorIdPrestador(new Types.ObjectId().toString())
            expect(resultado).toHaveLength(0)
        })
    })

    describe('buscarPorIdSolicitacao()', () => {
        it('deve buscar orçamentos por idSolicitacao e retornar lista', async () => {
            // Arrange
            const idSolicitacao = new Types.ObjectId().toString()
            const o1 = OrcamentoMother.criarValido({ idSolicitacao })
            const o2 = OrcamentoMother.criarValido({ idSolicitacao })
            await OrcamentoModel.create(OrcamentoMapper.paraDocumento(o1))
            await OrcamentoModel.create(OrcamentoMapper.paraDocumento(o2))
            // Act
            const resultado = await repository.buscarPorIdSolicitacao(idSolicitacao)
            // Assert
            expect(resultado).toHaveLength(2)
            expect(resultado.every(o => o.idSolicitacao === idSolicitacao)).toBe(true)
        })

        it('deve retornar array vazio quando solicitação não tiver orçamentos', async () => {
            const resultado = await repository.buscarPorIdSolicitacao(new Types.ObjectId().toString())
            expect(resultado).toHaveLength(0)
        })
    })

    describe('contarPorIdsSolicitacao()', () => {
        it('deve contar os orçamentos de cada solicitação, de qualquer status (CA-01)', async () => {
            // Arrange — A com 3 (pendente, aceito, cancelado), B com 1, C sem orçamento; D é de outra cliente e fica fora da lista
            const [idA, idB, idC, idD] = Array.from({ length: 4 }, () => new Types.ObjectId().toString())
            const orcamentos = [
                OrcamentoMother.criarValido({ idSolicitacao: idA, status: StatusOrcamento.PENDENTE }),
                OrcamentoMother.criarValido({ idSolicitacao: idA, status: StatusOrcamento.ACEITO }),
                OrcamentoMother.criarValido({ idSolicitacao: idA, status: StatusOrcamento.CANCELADO }),
                OrcamentoMother.criarValido({ idSolicitacao: idB, status: StatusOrcamento.ENCERRADO }),
                OrcamentoMother.criarValido({ idSolicitacao: idD }),
                OrcamentoMother.criarValido({ idSolicitacao: idD })
            ]
            for (const orcamento of orcamentos) await OrcamentoModel.create(OrcamentoMapper.paraDocumento(orcamento))
            // Act
            const resultado = await repository.contarPorIdsSolicitacao([idA, idB, idC])
            // Assert
            expect(resultado).toEqual(new Map([[idA, 3], [idB, 1]]))
        })
    })

    describe('inserir()', () => {
        it('deve rejeitar inserção duplicada (mesmo idSolicitacao + idPrestador) com erro 11000', async () => {
            // Arrange
            const idSolicitacao = new Types.ObjectId().toString()
            const idPrestador = new Types.ObjectId().toString()
            const o1 = OrcamentoMother.criarValido({ idSolicitacao, idPrestador })
            const o2 = OrcamentoMother.criarValido({ idSolicitacao, idPrestador })
            await OrcamentoModel.create(OrcamentoMapper.paraDocumento(o1))
            // Act & Assert
            await expect(OrcamentoModel.create(OrcamentoMapper.paraDocumento(o2))).rejects.toMatchObject({ code: 11000 }) // TODO: Consertar essa linha para usar o método inserir()
        })
    })

    describe('atualizar()', () => {
        it('deve atualizar status do orçamento e retorná-lo atualizado', async () => {
            // Arrange
            const documentoInserido = await OrcamentoModel.create(OrcamentoMapper.paraDocumento(orcamentoMock))
            const orcamentoInserido = OrcamentoMapper.paraEntidade(documentoInserido)
            orcamentoInserido.status = StatusOrcamento.CANCELADO
            // Act
            const atualizado = await repository.atualizar(orcamentoInserido)
            // Assert
            expect(atualizado).toBeInstanceOf(Orcamento)
            expect(atualizado.status).toBe(StatusOrcamento.CANCELADO)
            expect(atualizado.id).toBe(orcamentoInserido.id)
        })

        it('deve remover a descricao do documento quando ela for removida na entidade', async () => {
            // Arrange
            const orcamentoInserido = await repository.inserir(OrcamentoMother.criarValido({ descricao: 'Descricao que sera removida' }))
            // Act
            orcamentoInserido.removerDescricao()
            const atualizado = await repository.atualizar(orcamentoInserido)
            const documento = await OrcamentoModel.findById(orcamentoInserido.id).lean()
            // Assert
            expect(atualizado.descricao).toBeUndefined()
            expect(documento).not.toHaveProperty('descricao')
            expect(documento?.valor_estimado).toBe(orcamentoInserido.valorEstimado)
        })
    })
})
