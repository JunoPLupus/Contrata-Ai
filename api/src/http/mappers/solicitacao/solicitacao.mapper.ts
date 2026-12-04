import { SolicitacaoRespostaDTO } from "../../dto/solicitacao/solicitacao-resposta.dto";
import { SolicitacaoComQtdOrcamentos } from "../../../domain/use-cases/solicitacao/buscar-solicitacoes-cliente-logado/buscar-solicitacoes-cliente-logado.use-case";

export class SolicitacaoMapper {
    public static paraRespostaDTO(solicitacao: SolicitacaoComQtdOrcamentos): SolicitacaoRespostaDTO {
        return {
            id: solicitacao.id,
            idCliente: solicitacao.idCliente,
            idCategoria: solicitacao.idCategoria,
            idPrestadorDireto: solicitacao.idPrestadorDireto,
            descricao: solicitacao.descricao,
            status: solicitacao.status,
            dataSolicitacao: solicitacao.dataSolicitacao,
            qtdOrcamentos: solicitacao.qtdOrcamentos
        }
    }

    public static paraListaRespostaDTO(solicitacoes: SolicitacaoComQtdOrcamentos[]): SolicitacaoRespostaDTO[] {
        return solicitacoes.map(SolicitacaoMapper.paraRespostaDTO)
    }
}
