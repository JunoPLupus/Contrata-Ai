import { CategoriaProps } from "./categoria.props";

export class Categoria {
    private constructor(private readonly props : CategoriaProps) {
    }

    public static criarCategoria(props: CategoriaProps) : Categoria {
        return new Categoria(props);
    }

    get id(): string | undefined {
        return this.props.id;
    }

    get idCategoriaPai() : string | undefined {
        return this.props.idCategoriaPai;
    }

    get nome() : string {
        return this.props.nome.valor;
    }

    get descricao() : string | undefined {
        return this.props.descricao?.valor;
    }

    /** Com 2 níveis fixos, só a subcategoria (folha) tem pai; serviço e solicitação usam sempre uma. */
    public ehSubcategoria() : boolean {
        return this.idCategoriaPai !== undefined;
    }
}
