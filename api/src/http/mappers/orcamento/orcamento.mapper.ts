import { OrcamentoRespostaDTO } from "../../dto/orcamento/orcamento-resposta.dto";
import { OrcamentoDaSolicitacao } from "../../../domain/use-cases/orcamento/buscar-orcamentos-da-solicitacao/buscar-orcamentos-da-solicitacao.use-case";

export class OrcamentoMapper {
    public static paraRespostaDTO(orcamento: OrcamentoDaSolicitacao): OrcamentoRespostaDTO {
        return {
            id: orcamento.id,
            idSolicitacao: orcamento.idSolicitacao,
            idPrestador: orcamento.idPrestador,
            valorEstimado: orcamento.valorEstimado,
            descricao: orcamento.descricao,
            prazoEstimadoHoras: orcamento.prazoEstimadoHoras,
            status: orcamento.status,
            dataCriacao: orcamento.dataCriacao,
            dataAceite: orcamento.dataAceite,
            nomePrestador: orcamento.nomePrestador,
            idContrato: orcamento.idContrato
        }
    }

    public static paraListaRespostaDTO(orcamentos: OrcamentoDaSolicitacao[]): OrcamentoRespostaDTO[] {
        return orcamentos.map(OrcamentoMapper.paraRespostaDTO)
    }
}
