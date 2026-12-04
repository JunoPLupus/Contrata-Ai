import { Contrato } from "../../../domain/entities/contrato/contrato.entity";
import { ContratoRespostaDTO } from "../../dto/contrato/contrato-resposta.dto";
import { ContratoComWhatsapp } from "../../../domain/use-cases/contrato/buscar-contrato-por-id/buscar-contrato-por-id.use-case";

export class ContratoMapper {
    public static paraRespostaDTO(contrato: Contrato | ContratoComWhatsapp): ContratoRespostaDTO {
        const completo = contrato as ContratoComWhatsapp
        return {
            id: contrato.id,
            idSolicitacao: contrato.idSolicitacao,
            idOrcamento: contrato.idOrcamento,
            idCliente: contrato.idCliente,
            idPrestador: contrato.idPrestador,
            status: contrato.status,
            dataAceite: contrato.dataAceite,
            dataInicioEstimada: contrato.dataInicioEstimada,
            prazoEstimado: contrato.prazoEstimado,
            dataConclusao: contrato.dataConclusao,
            cienciaPagamento: contrato.cienciaPagamento,
            whatsappLiberado: contrato.whatsappLiberado,
            motivoCancelamento: contrato.motivoCancelamento,
            canceladoPor: contrato.canceladoPor,
            problema: contrato.problema,
            descricaoSolicitacao: completo.descricaoSolicitacao,
            valorEstimado: completo.valorEstimado,
            nomeCliente: completo.nomeCliente,
            nomePrestador: completo.nomePrestador,
            whatsappPrestador: completo.whatsappPrestador,
        }
    }

    public static paraListaRespostaDTO(contratos: (Contrato | ContratoComWhatsapp)[]): ContratoRespostaDTO[] {
        return contratos.map(c => this.paraRespostaDTO(c))
    }
}
