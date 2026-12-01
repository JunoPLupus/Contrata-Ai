import bcrypt from 'bcrypt';
import { Types } from "mongoose";

import { config } from "../../shared/config";
import { StatusOrcamento } from "../../domain/value-objects/orcamento/status/status.vo";
import { StatusSolicitacao } from "../../domain/value-objects/solicitacao/status/status.vo";
import { AvaliacaoModel } from "../models/avaliacao/avaliacao.model";
import { CategoriaModel } from "../models/categoria/categoria.model";
import { ContratoModel } from "../models/contrato/contrato.model";
import { ExtensaoPrazoModel } from "../models/extensao-prazo/extensao-prazo.model";
import { OrcamentoModel } from "../models/orcamento/orcamento.model";
import { PrestadorModel } from "../models/prestador/prestador.model";
import { ServicoModel } from "../models/servico/servico.model";
import { SolicitacaoModel } from "../models/solicitacao/solicitacao.model";
import { UsuarioModel } from "../models/usuario/usuario.model";

// Dados fixos da demo. As contas são encontradas pelo email: é ele que separa a demo das outras contas.
export const DEMO = {
    categoria: 'Pedreiro',
    cliente: {
        nome: 'Mariana Alves',
        email: 'cliente.demo@exemplo.com',
        whatsapp: '(63) 99999-0001',
    },
    prestador: {
        nome: 'Carlos Pereira',
        email: 'prestador.demo@exemplo.com',
        whatsapp: '(63) 99999-0002',
        descricao: 'Pedreiro há 15 anos: muros, calçadas, reboco e pequenas reformas.',
    },
    servico: {
        titulo: 'Construção e reforma em alvenaria',
        descricao: 'Muros, calçadas, contrapiso e reboco. Orçamento sem compromisso.',
        preco_min: 150,
        preco_max: 3000,
        prazo_medio_horas: 16,
        atendimento_domiciliar: true,
    },
    solicitacao: {
        descricao: 'Preciso levantar um muro de 6 metros no fundo do quintal, com reboco dos dois lados.',
    },
    orcamento: {
        valor_estimado: 1800,
        prazo_estimado_horas: 24,
        descricao: 'Material por conta da cliente. Três dias de trabalho.',
    },
} as const

export const MENSAGEM_BANCO_FORA_DO_DEV = 'O seed de demo só roda num banco terminado em -dev.'
export const MENSAGEM_SEM_DEMO_SENHA = 'Defina DEMO_SENHA no .env para criar as contas de demo.'

export interface ResumoDemo {
    idCliente: string
    idPrestador: string
    idSolicitacao: string
    idOrcamento: string
}

/**
 * Trava do seed de demo: ele apaga dados, então só roda num banco `*-dev` e com a senha definida.
 * Roda antes de conectar, para não gravar nem apagar nada quando recusa.
 * @throws {Error} se o banco do `uri` não terminar em `-dev` (CA-03) ou se `senha` estiver vazia (CA-04).
 */
export function validarAmbienteDemo(uri: string | undefined, senha: string | undefined): void {
    // mongodb://host[,host2]/<banco>?opções — o nome do banco é o caminho depois dos hosts.
    const banco = /^mongodb(?:\+srv)?:\/\/[^/]+\/([^/?]+)/.exec(uri ?? '')?.[1]
    if (!banco?.endsWith('-dev')) throw new Error(MENSAGEM_BANCO_FORA_DO_DEV)
    if (!senha?.trim()) throw new Error(MENSAGEM_SEM_DEMO_SENHA)
}

/**
 * Volta o banco ao estado inicial da demo: apaga tudo o que as contas de demo têm (em todas as coleções
 * que as referenciam) e recria as contas, o serviço, uma solicitação aberta e um orçamento pendente.
 * Não toca em dados de outras contas. Espera o seed de categorias já rodado (precisa de "Pedreiro").
 */
export async function semearDemo(senha: string): Promise<ResumoDemo> {
    const pedreiro = await CategoriaModel.findOne({ nome: DEMO.categoria, id_categoria_pai: { $exists: true } })
    if (!pedreiro) throw new Error(`Categoria "${DEMO.categoria}" não encontrada: rode o seed de categorias antes.`)

    await apagarDadosDaDemo()

    const hash = await bcrypt.hash(senha, config.bcryptSaltRounds)

    const cliente = await UsuarioModel.create({ ...DEMO.cliente, senha: hash })

    const usuarioPrestador = await UsuarioModel.create({
        nome: DEMO.prestador.nome,
        email: DEMO.prestador.email,
        whatsapp: DEMO.prestador.whatsapp,
        senha: hash,
    })
    const prestador = await PrestadorModel.create({
        id_cliente: usuarioPrestador._id,
        descricao: DEMO.prestador.descricao,
    })
    await UsuarioModel.updateOne({ _id: usuarioPrestador._id }, { id_prestador: prestador._id })

    await ServicoModel.create({ ...DEMO.servico, id_prestador: prestador._id, id_categoria: pedreiro._id })

    const solicitacao = await SolicitacaoModel.create({
        ...DEMO.solicitacao,
        id_cliente: cliente._id,
        id_categoria: pedreiro._id,
        status: StatusSolicitacao.ABERTA,
    })
    const orcamento = await OrcamentoModel.create({
        ...DEMO.orcamento,
        id_solicitacao: solicitacao._id,
        id_prestador: prestador._id,
        status: StatusOrcamento.PENDENTE,
    })

    return {
        idCliente: cliente.id,
        idPrestador: prestador.id,
        idSolicitacao: solicitacao.id,
        idOrcamento: orcamento.id,
    }
}

// Apaga dos "filhos" para os "pais", para não deixar referência órfã se algo falhar no meio.
async function apagarDadosDaDemo(): Promise<void> {
    const emails = [DEMO.cliente.email, DEMO.prestador.email]
    const idsUsuario = await ids(UsuarioModel.find({ email: { $in: emails } }))
    const idsPrestador = await ids(PrestadorModel.find({ id_cliente: { $in: idsUsuario } }))
    const idsSolicitacao = await ids(SolicitacaoModel.find({ id_cliente: { $in: idsUsuario } }))
    const idsContrato = await ids(ContratoModel.find({
        $or: [
            { id_cliente: { $in: idsUsuario } },
            { id_prestador: { $in: idsPrestador } },
            { id_solicitacao: { $in: idsSolicitacao } },
        ]
    }))

    await ExtensaoPrazoModel.deleteMany({ id_contrato: { $in: idsContrato } })
    await AvaliacaoModel.deleteMany({
        $or: [
            { id_contrato: { $in: idsContrato } },
            { id_cliente: { $in: idsUsuario } },
            { id_prestador: { $in: idsPrestador } },
        ]
    })
    await ContratoModel.deleteMany({ _id: { $in: idsContrato } })
    await OrcamentoModel.deleteMany({
        $or: [
            { id_solicitacao: { $in: idsSolicitacao } },
            { id_prestador: { $in: idsPrestador } },
        ]
    })
    await SolicitacaoModel.deleteMany({ _id: { $in: idsSolicitacao } })
    await ServicoModel.deleteMany({ id_prestador: { $in: idsPrestador } })
    await PrestadorModel.deleteMany({ _id: { $in: idsPrestador } })
    await UsuarioModel.deleteMany({ _id: { $in: idsUsuario } })
}

async function ids(consulta: PromiseLike<{ _id: Types.ObjectId }[]>): Promise<Types.ObjectId[]> {
    return (await consulta).map(documento => documento._id)
}
