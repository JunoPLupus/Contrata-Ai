import { Usuario } from "../../entities/usuario/usuario.entity";

/** Dados do cadastro. O `whatsapp` é opcional: é exigido só para fazer pedido ou enviar orçamento. */
export type UsuarioCadastroDTO = Pick<Usuario, 'nome' | 'email' | 'senha'> & { whatsapp?: string }