import { Contrato } from "../../entities/contrato/contrato.entity";
import { ISolicitacaoRepository } from "../../repositories/solicitacao.repository";
import { IOrcamentoRepository } from "../../repositories/orcamento.repository";
import { IPrestadorRepository } from "../../repositories/prestador.repository";
import { IUsuarioRepository } from "../../repositories/usuario.repository";

/** Dados do contrato para as listas e o detalhe: descrição do pedido, valor e o nome das duas partes. */
export type ResumoContrato = {
    descricaoSolicitacao?: string
    valorEstimado?: number
    nomeCliente?: string
    nomePrestador?: string
}

export type ContratoComResumo = Contrato & ResumoContrato

export type RepositoriosResumoContrato = {
    solicitacaoRepository: ISolicitacaoRepository
    orcamentoRepository: IOrcamentoRepository
    prestadorRepository: IPrestadorRepository
    usuarioRepository: IUsuarioRepository
}

/**
 * Acrescenta ao contrato o resumo (CA-11), buscando um por item e em paralelo:
 * pedido → descrição, orçamento → valor, usuário da cliente → nome, prestador → usuário → nome.
 * Cada campo é independente: o que não puder ser resolvido (registro que não existe mais) fica
 * ausente, sem derrubar os outros.
 */
export async function resumirContrato(
    contrato: Contrato,
    repositorios: RepositoriosResumoContrato
): Promise<ContratoComResumo> {
    const { solicitacaoRepository, orcamentoRepository, prestadorRepository, usuarioRepository } = repositorios

    const [solicitacao, orcamento, cliente, nomePrestador] = await Promise.all([
        solicitacaoRepository.buscarPorId(contrato.idSolicitacao),
        orcamentoRepository.buscarPorId(contrato.idOrcamento),
        usuarioRepository.buscarPorId(contrato.idCliente),
        buscarNomePrestador(contrato.idPrestador, prestadorRepository, usuarioRepository),
    ])

    const resumo: ResumoContrato = {
        descricaoSolicitacao: solicitacao?.descricao,
        valorEstimado: orcamento?.valorEstimado,
        nomeCliente: cliente?.nome,
        nomePrestador,
    }
    return Object.assign(contrato, resumo)
}

async function buscarNomePrestador(
    idPrestador: string,
    prestadorRepository: IPrestadorRepository,
    usuarioRepository: IUsuarioRepository
): Promise<string | undefined> {
    const prestador = await prestadorRepository.buscarPorId(idPrestador)
    if (!prestador) return undefined

    const usuario = await usuarioRepository.buscarPorId(prestador.idCliente)
    return usuario?.nome
}
