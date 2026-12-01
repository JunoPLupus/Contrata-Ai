import { Schema, model, Types } from "mongoose";

export interface ICategoriaDocument {
    id_categoria_pai?: Types.ObjectId,
    nome: string,
    descricao?: string
}

const CategoriaSchema = new Schema<ICategoriaDocument>({
    id_categoria_pai: { type: Types.ObjectId, ref: 'Categoria' },
    nome: { type: String, required: true },
    descricao: String
})

export const CategoriaModel = model("Categoria", CategoriaSchema, "categorias")
