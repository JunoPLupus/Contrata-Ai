import { MENSAGEM_BANCO_FORA_DO_DEV, MENSAGEM_SEM_DEMO_SENHA, validarAmbienteDemo } from "./demo.seed";

describe('Testes Unitários do Seed: Demo (validarAmbienteDemo)', () => {

    const uriDev = 'mongodb://localhost:27017/contrataai-dev'

    it('deve aceitar banco terminado em -dev com DEMO_SENHA', () => {
        expect(() => validarAmbienteDemo(uriDev, 'senha-da-demo')).not.toThrow()
        expect(() => validarAmbienteDemo('mongodb://usuario:s3nha@host1:27017,host2:27017/contrataai-dev?authSource=admin', 'x')).not.toThrow()
    })

    it.each([
        ['banco de produção', 'mongodb://localhost:27017/contrataai'],
        ['-dev fora do fim', 'mongodb://localhost:27017/contrataai-dev-copia'],
        ['-dev só nas opções', 'mongodb://localhost:27017/contrataai?appName=x-dev'],
        ['sem banco na URI', 'mongodb://localhost:27017'],
        ['-dev só no host', 'mongodb://mongo-dev:27017/'],
        ['URI ausente', undefined],
    ])('deve recusar banco que não termina em -dev (CA-03)', (_caso, uri) => {
        expect(() => validarAmbienteDemo(uri, 'senha-da-demo')).toThrow(MENSAGEM_BANCO_FORA_DO_DEV)
    })

    it.each([
        ['ausente', undefined],
        ['vazia', ''],
        ['só espaços', '   '],
    ])('deve recusar sem DEMO_SENHA (CA-04)', (_caso, senha) => {
        expect(() => validarAmbienteDemo(uriDev, senha)).toThrow(MENSAGEM_SEM_DEMO_SENHA)
    })

    it('deve ter as mensagens combinadas na task', () => {
        expect(MENSAGEM_BANCO_FORA_DO_DEV).toBe('O seed de demo só roda num banco terminado em -dev.')
        expect(MENSAGEM_SEM_DEMO_SENHA).toBe('Defina DEMO_SENHA no .env para criar as contas de demo.')
    })
})
