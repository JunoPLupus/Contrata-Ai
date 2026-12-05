import mongoose, { Types } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import { LoginUseCase } from "../../domain/use-cases/usuario/shared/login/login.use-case";
import { StatusContrato } from "../../domain/value-objects/contrato/status/status.vo";
import { StatusOrcamento } from "../../domain/value-objects/orcamento/status/status.vo";
import { StatusSolicitacao } from "../../domain/value-objects/solicitacao/status/status.vo";
import { Papel } from "../../domain/value-objects/shared/papel/papel.vo";
import { AvaliacaoModel } from "../models/avaliacao/avaliacao.model";
import { CategoriaModel } from "../models/categoria/categoria.model";
import { ContratoModel } from "../models/contrato/contrato.model";
import { ExtensaoPrazoModel } from "../models/extensao-prazo/extensao-prazo.model";
import { OrcamentoModel } from "../models/orcamento/orcamento.model";
import { PrestadorModel } from "../models/prestador/prestador.model";
import { ServicoModel } from "../models/servico/servico.model";
import { SolicitacaoModel } from "../models/solicitacao/solicitacao.model";
import { UsuarioModel } from "../models/usuario/usuario.model";
import { UsuarioMongodbRepositoryImpl } from "../repositories/usuario/usuario-mongodb.repository.impl";
import { semearCategorias } from "./categorias.seed";
import { DEMO, semearDemo } from "./demo.seed";

describe('Testes de Integração do Seed: Demo', () => {

    let mongod: MongoMemoryServer
    const senha = 'senha-da-demo'
    const modelos = [AvaliacaoModel, ContratoModel, ExtensaoPrazoModel, OrcamentoModel, PrestadorModel,
        ServicoModel, SolicitacaoModel, UsuarioModel, CategoriaModel] as const

    beforeAll(async () => {
        mongod = await MongoMemoryServer.create()
        await mongoose.connect(mongod.getUri())
    })
    afterAll(async () => {
        await mongoose.disconnect()
        await mongod.stop()
    })
    beforeEach(async () => {
        await semearCategorias()
    })
    afterEach(async () => {
        for (const modelo of modelos) await (modelo as any).deleteMany({})
    })

    async function estadoDaDemo() {
        const cliente = await UsuarioModel.findOne({ email: DEMO.cliente.email })
        const usuarioPrestador = await UsuarioModel.findOne({ email: DEMO.prestador.email })
        const prestador = await PrestadorModel.findOne({ id_cliente: usuarioPrestador?._id })
        return {
            cliente, usuarioPrestador, prestador,
            servicos: await ServicoModel.find({ id_prestador: prestador?._id }),
            solicitacoes: await SolicitacaoModel.find({ id_cliente: cliente?._id }),
            orcamentos: await OrcamentoModel.find({ id_prestador: prestador?._id }),
            contratos: await ContratoModel.countDocuments({ $or: [{ id_cliente: cliente?._id }, { id_prestador: prestador?._id }] }),
            avaliacoes: await AvaliacaoModel.countDocuments({ $or: [{ id_cliente: cliente?._id }, { id_prestador: prestador?._id }] }),
        }
    }

    it('deve criar as contas, a solicitação e o orçamento da demo (CA-01)', async () => {
        // Act
        const resumo = await semearDemo(senha)
        // Assert
        const demo = await estadoDaDemo()
        const pedreiro = await CategoriaModel.findOne({ nome: 'Pedreiro', id_categoria_pai: { $exists: true } })

        expect(demo.cliente).not.toBeNull()
        expect(demo.cliente!.id_prestador).toBeUndefined()
        expect(await PrestadorModel.countDocuments({ id_cliente: demo.cliente!._id })).toBe(0)

        expect(demo.usuarioPrestador!.whatsapp).toBe(DEMO.prestador.whatsapp)
        expect(demo.usuarioPrestador!.id_prestador?.toString()).toBe(demo.prestador!.id)
        expect(demo.servicos).toHaveLength(1)
        expect(demo.servicos[0].ativo).toBe(true)
        expect(demo.servicos[0].id_categoria.toString()).toBe(pedreiro!.id)

        // O par da apresentação: o único pedido aberto e o único orçamento pendente (os outros são da CA-14).
        const abertas = demo.solicitacoes.filter(s => s.status === StatusSolicitacao.ABERTA)
        const pendentes = demo.orcamentos.filter(o => o.status === StatusOrcamento.PENDENTE)
        expect(abertas).toHaveLength(1)
        expect(abertas[0].id_categoria.toString()).toBe(pedreiro!.id)
        expect(pendentes).toHaveLength(1)
        expect(pendentes[0].id_solicitacao.toString()).toBe(abertas[0].id)
        expect(resumo).toMatchObject({
            idCliente: demo.cliente!.id,
            idPrestador: demo.prestador!.id,
            idSolicitacao: abertas[0].id,
            idOrcamento: pendentes[0].id,
        })

        const login = new LoginUseCase(new UsuarioMongodbRepositoryImpl())
        await expect(login.execute({ email: DEMO.cliente.email, senha })).resolves.toEqual(expect.any(String))
        await expect(login.execute({ email: DEMO.prestador.email, senha })).resolves.toEqual(expect.any(String))
    })

    it('deve voltar ao estado inicial sem tocar em outras contas (CA-02)', async () => {
        // Arrange — outra conta com o fluxo inteiro, e um ensaio feito com as contas de demo
        const pedreiro = await CategoriaModel.findOne({ nome: 'Pedreiro', id_categoria_pai: { $exists: true } })
        const outroCliente = await UsuarioModel.create({ nome: 'Outra', email: 'outra@exemplo.com', senha: 'hash' })
        const outroUsuarioPrestador = await UsuarioModel.create({ nome: 'Outro', email: 'outro@exemplo.com', senha: 'hash' })
        const outroPrestador = await PrestadorModel.create({ id_cliente: outroUsuarioPrestador._id })
        await ServicoModel.create({ id_prestador: outroPrestador._id, id_categoria: pedreiro!._id, titulo: 'Outro serviço' })
        const outraSolicitacao = await SolicitacaoModel.create({ id_cliente: outroCliente._id, id_categoria: pedreiro!._id, descricao: 'Outra' })
        const outroOrcamento = await OrcamentoModel.create({ id_solicitacao: outraSolicitacao._id, id_prestador: outroPrestador._id,
            valor_estimado: 100, prazo_estimado_horas: 2, status: StatusOrcamento.ACEITO })
        const outroContrato = await criarContrato(outraSolicitacao._id, outroOrcamento._id, outroCliente._id, outroPrestador._id)
        await ExtensaoPrazoModel.create({ id_contrato: outroContrato._id, novo_prazo: new Date(), justificativa: 'Chuva' })
        await AvaliacaoModel.create({ id_contrato: outroContrato._id, id_cliente: outroCliente._id, id_prestador: outroPrestador._id,
            autor: Papel.CLIENTE, nota: 5, data_criacao: new Date() })
        const outrosAntes = await documentosDeTodos()

        const ensaio = await semearDemo(senha)
        await OrcamentoModel.updateOne({ _id: ensaio.idOrcamento }, { status: StatusOrcamento.ACEITO, data_aceite: new Date() })
        await SolicitacaoModel.updateOne({ _id: ensaio.idSolicitacao }, { status: StatusSolicitacao.ENCERRADA })
        const contrato = await criarContrato(ensaio.idSolicitacao, ensaio.idOrcamento, ensaio.idCliente, ensaio.idPrestador)
        await ExtensaoPrazoModel.create({ id_contrato: contrato._id, novo_prazo: new Date(), justificativa: 'Ensaio' })
        await AvaliacaoModel.create({ id_contrato: contrato._id, id_cliente: ensaio.idCliente, id_prestador: ensaio.idPrestador,
            autor: Papel.CLIENTE, nota: 4, data_criacao: new Date() })

        // Act
        await semearDemo(senha)

        // Assert — demo de volta ao estado inicial
        const demo = await estadoDaDemo()
        expect(await UsuarioModel.countDocuments({ email: { $in: [DEMO.cliente.email, DEMO.prestador.email, DEMO.semWhatsapp.email] } })).toBe(3)
        expect(await PrestadorModel.countDocuments({ id_cliente: demo.usuarioPrestador!._id })).toBe(1)
        const semWhatsapp = await UsuarioModel.findOne({ email: DEMO.semWhatsapp.email })
        const prestadoresSemWhatsapp = await PrestadorModel.find({ id_cliente: semWhatsapp!._id })
        expect(prestadoresSemWhatsapp).toHaveLength(1)
        expect(await ServicoModel.countDocuments({ id_prestador: prestadoresSemWhatsapp[0]._id })).toBe(1)
        expect(await PrestadorModel.countDocuments({ _id: ensaio.idPrestadorSemWhatsapp })).toBe(0)
        expect(demo.servicos).toHaveLength(1)
        expect(demo.solicitacoes.map(s => s.status).sort()).toEqual(['aberta', 'encerrada', 'encerrada', 'encerrada'])
        expect(demo.orcamentos.map(o => o.status).sort()).toEqual(['aceito', 'aceito', 'aceito', 'pendente'])
        expect(demo.contratos).toBe(3)
        expect(demo.avaliacoes).toBe(0)
        expect(await ExtensaoPrazoModel.countDocuments({ id_contrato: contrato._id })).toBe(0)

        // Assert — nada sobrou do ensaio, nem órfão
        expect(await ContratoModel.countDocuments({ _id: contrato._id })).toBe(0)
        expect(await OrcamentoModel.countDocuments({ _id: ensaio.idOrcamento })).toBe(0)
        expect(await SolicitacaoModel.countDocuments({ _id: ensaio.idSolicitacao })).toBe(0)
        expect(await PrestadorModel.countDocuments({ _id: ensaio.idPrestador })).toBe(0)

        // Assert — as outras contas continuam iguais
        expect(await documentosDeTodos()).toEqual(outrosAntes)
    })

    it('deve criar a conta de demo sem WhatsApp, cliente e prestador', async () => {
        // Act
        const resumo = await semearDemo(senha)
        // Assert
        const pedreiro = await CategoriaModel.findOne({ nome: 'Pedreiro', id_categoria_pai: { $exists: true } })
        const usuario = await UsuarioModel.findOne({ email: DEMO.semWhatsapp.email })
        expect(usuario).not.toBeNull()
        expect(usuario!.nome).toBe('Paula Ribeiro')
        expect(usuario!.whatsapp).toBeUndefined()

        const prestador = await PrestadorModel.findOne({ id_cliente: usuario!._id })
        expect(prestador!.id).toBe(resumo.idPrestadorSemWhatsapp)
        expect(usuario!.id_prestador?.toString()).toBe(prestador!.id)

        // Oferece serviço em Pedreiro: vê o pedido aberto da cliente de demo.
        const servicos = await ServicoModel.find({ id_prestador: prestador!._id })
        expect(servicos).toHaveLength(1)
        expect(servicos[0].ativo).toBe(true)
        expect(servicos[0].id_categoria.toString()).toBe(pedreiro!.id)

        // Sem pedido nem orçamento: a API recusaria os dois sem WhatsApp.
        expect(await SolicitacaoModel.countDocuments({ id_cliente: usuario!._id })).toBe(0)
        expect(await OrcamentoModel.countDocuments({ id_prestador: prestador!._id })).toBe(0)

        const login = new LoginUseCase(new UsuarioMongodbRepositoryImpl())
        await expect(login.execute({ email: DEMO.semWhatsapp.email, senha })).resolves.toEqual(expect.any(String))
    })

    it('deve criar os contratos concluído, cancelado e em andamento da demo (CA-14)', async () => {
        // Act
        const resumo = await semearDemo(senha)
        // Assert
        const demo = await estadoDaDemo()
        const contratos = await ContratoModel.find({ id_cliente: demo.cliente!._id })
        expect(contratos.map(c => c.status).sort()).toEqual(['cancelado', 'concluido', 'em_andamento'])
        expect(resumo.contratos.map(c => c.id).sort()).toEqual(contratos.map(c => c.id).sort())

        const idsSolicitacao = new Set<string>()
        for (const contrato of contratos) {
            expect(contrato.id_prestador.toString()).toBe(demo.prestador!.id)
            expect(contrato.ciencia_pagamento).toBe(true)
            expect(contrato.whatsapp_liberado).toBe(true)

            const solicitacao = await SolicitacaoModel.findById(contrato.id_solicitacao)
            const orcamento = await OrcamentoModel.findById(contrato.id_orcamento)
            expect(solicitacao!.status).toBe('encerrada')
            expect(solicitacao!.id_cliente.toString()).toBe(demo.cliente!.id)
            expect(orcamento!.status).toBe('aceito')
            expect(orcamento!.id_solicitacao.toString()).toBe(solicitacao!.id)
            idsSolicitacao.add(solicitacao!.id)

            expect(contrato.data_conclusao !== undefined).toBe(contrato.status === 'concluido')
            if (contrato.status === 'cancelado') {
                expect(contrato.motivo_cancelamento).toEqual(expect.any(String))
                expect(contrato.cancelado_por?.toString()).toBe(demo.cliente!.id)
            } else {
                expect(contrato.motivo_cancelamento).toBeUndefined()
                expect(contrato.cancelado_por).toBeUndefined()
            }
        }
        // Cada contrato tem o seu pedido, e nenhum é o pedido aberto da apresentação.
        expect(idsSolicitacao.size).toBe(3)
        expect(idsSolicitacao.has(resumo.idSolicitacao)).toBe(false)
    })

    it('deve manter as datas de cada contrato na ordem do fluxo real (CA-14)', async () => {
        // Arrange
        const antes = Date.now()
        // Act
        await semearDemo(senha)
        // Assert
        const depois = Date.now()
        const contratos = await ContratoModel.find({ status: { $in: ['concluido', 'cancelado', 'em_andamento'] } })
        expect(contratos).toHaveLength(3)
        for (const contrato of contratos) {
            const solicitacao = await SolicitacaoModel.findById(contrato.id_solicitacao)
            const orcamento = await OrcamentoModel.findById(contrato.id_orcamento)
            const aceite = contrato.data_aceite.getTime()

            expect(solicitacao!.data_solicitacao.getTime()).toBeLessThan(orcamento!.data_criacao.getTime())
            expect(orcamento!.data_criacao.getTime()).toBeLessThan(aceite)
            expect(orcamento!.data_aceite!.getTime()).toBe(aceite)
            expect(aceite).toBeLessThan(antes)
            expect(contrato.prazo_estimado!.getTime()).toBe(aceite + orcamento!.prazo_estimado_horas * 60 * 60 * 1000)

            if (contrato.status === 'concluido') {
                expect(contrato.data_conclusao!.getTime()).toBeGreaterThan(aceite)
                expect(contrato.data_conclusao!.getTime()).toBeLessThan(antes)
            }
            if (contrato.status === 'em_andamento') {
                expect(contrato.data_inicio_estimada!.getTime()).toBeGreaterThan(aceite)
                expect(contrato.data_inicio_estimada!.getTime()).toBeLessThan(antes)
                expect(contrato.prazo_estimado!.getTime()).toBeGreaterThan(depois)
            }
        }
    })

    function criarContrato(idSolicitacao: Types.ObjectId | string, idOrcamento: Types.ObjectId | string,
                           idCliente: Types.ObjectId | string, idPrestador: Types.ObjectId | string) {
        return ContratoModel.create({ id_solicitacao: idSolicitacao, id_orcamento: idOrcamento, id_cliente: idCliente,
            id_prestador: idPrestador, status: StatusContrato.AGUARDANDO_INICIO, data_aceite: new Date() })
    }

    // Tudo o que não é das contas de demo (as categorias ficam fora: o seed de categorias as mantém).
    async function documentosDeTodos() {
        const idsUsuario = (await UsuarioModel.find({ email: { $in: [DEMO.cliente.email, DEMO.prestador.email, DEMO.semWhatsapp.email] } })).map(u => u._id)
        const idsPrestador = (await PrestadorModel.find({ id_cliente: { $in: idsUsuario } })).map(p => p._id)
        const idsSolicitacao = (await SolicitacaoModel.find({ id_cliente: { $in: idsUsuario } })).map(s => s._id)
        const ordem = { _id: 1 } as const
        return {
            usuarios: await UsuarioModel.find({ _id: { $nin: idsUsuario } }).sort(ordem).lean(),
            prestadores: await PrestadorModel.find({ _id: { $nin: idsPrestador } }).sort(ordem).lean(),
            servicos: await ServicoModel.find({ id_prestador: { $nin: idsPrestador } }).sort(ordem).lean(),
            solicitacoes: await SolicitacaoModel.find({ _id: { $nin: idsSolicitacao } }).sort(ordem).lean(),
            orcamentos: await OrcamentoModel.find({ id_prestador: { $nin: idsPrestador } }).sort(ordem).lean(),
            contratos: await ContratoModel.find({ id_prestador: { $nin: idsPrestador } }).sort(ordem).lean(),
            extensoes: await ExtensaoPrazoModel.find().sort(ordem).lean(),
            avaliacoes: await AvaliacaoModel.find({ id_prestador: { $nin: idsPrestador } }).sort(ordem).lean(),
        }
    }
})
