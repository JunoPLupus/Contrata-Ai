import { HydratedDocument, Types } from "mongoose";

import { ICategoriaDocument } from "../../models/categoria/categoria.model";
import { Categoria } from "../../../domain/entities/categoria/categoria.entity";
import { CategoriaFactory } from "../../../domain/factories/categoria.factory";

export class CategoriaMapper {
    public static paraEntidade(doc: HydratedDocument<ICategoriaDocument>): Categoria {
        return CategoriaFactory.criar({
            id: doc.id.toString(),
            idCategoriaPai: doc.id_categoria_pai?.toString(),
            nome: doc.nome,
            descricao: doc.descricao
        })
    }

    public static paraDocumento(categoria: Categoria): ICategoriaDocument {
        return {
            id_categoria_pai: categoria.idCategoriaPai == undefined
                ? undefined
                : new Types.ObjectId(categoria.idCategoriaPai),
            nome: categoria.nome,
            descricao: categoria.descricao
        }
    }
}
