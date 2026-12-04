import { IContratoRepository } from "../../../repositories/contrato.repository";
import { IPrestadorRepository } from "../../../repositories/prestador.repository";
import { IUsuarioRepository } from "../../../repositories/usuario.repository";
import { ISolicitacaoRepository } from "../../../repositories/solicitacao.repository";
import { IOrcamentoRepository } from "../../../repositories/orcamento.repository";
import { RecursoNaoEncontradoError } from "../../../errors/recurso-nao-encontrado.error";
import { AcessoProibidoError } from "../../../errors/acesso-proibido.error";
import { ContratoComResumo, resumirContrato } from "../resumo-contrato";

export type ContratoComWhatsapp = ContratoComResumo & { whatsappPrestador?: string }

export class BuscarContratoPorIdUseCase {
    constructor(
        private readonly contratoRepository: IContratoRepository,
        private readonly prestadorRepository: IPrestadorRepository,
        private readonly usuarioRepository: IUsuarioRepository,
        private readonly solicitacaoRepository: ISolicitacaoRepository,
        private readonly orcamentoRepository: IOrcamentoRepository
    ) {}

    /**
     * Busca um contrato pelo ID, validando acesso, com o resumo (descrição do pedido,
     * valor e o nome das duas partes) e o WhatsApp do prestador quando
     * `whatsappLiberado === true` (RF15).
     *
     * @param id - ID do contrato.
     * @param idCliente - ID do usuário autenticado.
     * @param idPrestador - ID do prestador autenticado (pode ser `undefined`).
     * @returns O contrato encontrado, com o resumo.
     * @throws {RecursoNaoEncontradoError} Se o contrato não existir.
     * @throws {AcessoProibidoError} Se o usuário não for parte do contrato.
     */
    async execute(id: string, idCliente: string, idPrestador?: string): Promise<ContratoComWhatsapp> {
        const encontrado = await this.contratoRepository.buscarPorId(id)
        if (!encontrado) throw new RecursoNaoEncontradoError('Contrato')

        const eParte = encontrado.idCliente === idCliente || (idPrestador && encontrado.idPrestador === idPrestador)
        if (!eParte) throw new AcessoProibidoError()

        const contrato = await resumirContrato(encontrado, {
            solicitacaoRepository: this.solicitacaoRepository,
            orcamentoRepository: this.orcamentoRepository,
            prestadorRepository: this.prestadorRepository,
            usuarioRepository: this.usuarioRepository,
        })

        if (!contrato.whatsappLiberado) return contrato

        const prestador = await this.prestadorRepository.buscarPorId(contrato.idPrestador)
        if (!prestador) return contrato

        const usuario = await this.usuarioRepository.buscarPorId(prestador.idCliente)
        if (!usuario?.whatsapp) return contrato

        return Object.assign(contrato, { whatsappPrestador: usuario.whatsapp })
    }
}
