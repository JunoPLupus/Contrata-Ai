import { StringValueObject } from "../../value-objects/shared/string/string.vo";

export type CategoriaProps = {
    id ?: string,
    idCategoriaPai ?: string,
    nome : StringValueObject,
    descricao ?: StringValueObject
}
