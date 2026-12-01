export interface Subcategoria {
  id: string;
  nome: string;
}

export interface Categoria {
  _id: string;
  id?: string;
  nome: string;
  descricao?: string;
  /** `GET /categorias` devolve os pais com as subcategorias aninhadas. */
  subcategorias?: Subcategoria[];
}
