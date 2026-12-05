import bcrypt from 'bcrypt';

import { config } from "../../../../../shared/config"
import { IUsuarioRepository } from "../../../../repositories/usuario.repository";
import { UsuarioCadastroDTO } from "../../../../dto/usuario/usuario-cadastro.dto";
import { Usuario } from "../../../../entities/usuario/usuario.entity";
import { UsuarioFactory } from "../../../../factories/usuario.factory";

export class CadastrarClienteUseCase {

    constructor(private readonly usuarioRepository: IUsuarioRepository) {

    }

    /**
     * Cadastra um novo usuário (perfil cliente). O WhatsApp é opcional: quando vier, fica guardado; sem ele,
     * a conta é criada e o número é exigido só ao fazer um pedido ou enviar um orçamento.
     * @param usuarioDTO - Dados do cadastro (`nome`, `email`, `senha`, `whatsapp?`).
     * @returns O usuário persistido.
     * @throws {CampoObrigatorioVazioError} Se `nome`, `email` ou `senha` estiverem vazios.
     * @throws {FormatoInvalidoError} Se o `whatsapp` vier e não for um celular brasileiro válido.
     */
    async execute(usuarioDTO: UsuarioCadastroDTO): Promise<Usuario> {
        const usuario : Usuario = UsuarioFactory.criar({
            nome: usuarioDTO.nome,
            senha: usuarioDTO.senha,
            email: usuarioDTO.email,
            whatsapp: usuarioDTO.whatsapp,
            data_cadastro: new Date(),
            ativo: true,
            reputacao_flag_cancelamento: 0
        });
        usuario.senha = await bcrypt.hash(usuario.senha, config.bcryptSaltRounds)

        return this.usuarioRepository.inserir(usuario);
    }
}