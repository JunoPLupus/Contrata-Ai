import { IContratoRepository } from "../../../repositories/contrato.repository";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";
import { IPrestadorRepository } from "../../../repositories/prestador.repository";
import { IUsuarioRepository } from "../../../repositories/usuario.repository";
import { ContratoComResumo, resumirContrato } from "../resumo-contrato";

export class BuscarContratosDoUsuarioUseCase {
    constructor(
        private readonly contratoRepository: IContratoRepository,
        private readonly solicitacaoRepository: ISolicitacaoRepository,
        private readonly orcamentoRepository: IOrcamentoRepository,
        private readonly prestadorRepository: IPrestadorRepository,
        private readonly usuarioRepository: IUsuarioRepository
    ) {}

    /**
     * Retorna todos os contratos nos quais o usuário está envolvido
     * (como cliente ou como prestador), cada um com o resumo (descrição do pedido,
     * valor e o nome das duas partes).
     *
     * @param idCliente - ID do usuário autenticado (sempre presente no token).
     * @param idPrestador - ID do prestador vinculado ao usuário (pode ser `undefined`).
     * @returns Lista unificada de contratos do usuário, sem duplicatas, com o resumo.
     */
    async execute(idCliente: string, idPrestador?: string): Promise<ContratoComResumo[]> {
        const comoCliente = await this.contratoRepository.buscarPorIdCliente(idCliente)
        const comoPrestador = idPrestador ? await this.contratoRepository.buscarPorIdPrestador(idPrestador) : []

        const ids = new Set(comoCliente.map(c => c.id))
        const unificados = [...comoCliente, ...comoPrestador.filter(c => !ids.has(c.id))]

        const repositorios = {
            solicitacaoRepository: this.solicitacaoRepository,
            orcamentoRepository: this.orcamentoRepository,
            prestadorRepository: this.prestadorRepository,
            usuarioRepository: this.usuarioRepository,
        }
        return Promise.all(unificados.map(contrato => resumirContrato(contrato, repositorios)))
    }
}
