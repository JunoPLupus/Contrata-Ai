import swaggerJSDoc from 'swagger-jsdoc'
import { opcoesSwagger, swaggerSpec } from './swagger.config'

type Especificacao = { paths: Record<string, Record<string, { summary?: string }>> }

describe('swagger.config', () => {
    it('deve montar a documentação sem erro de YAML nos arquivos de rotas (CA-02)', () => {
        // Act & Assert
        expect(() => swaggerJSDoc({ ...opcoesSwagger, failOnErrors: true })).not.toThrow()
    })

    it('deve documentar o PATCH da solicitação (CA-01)', () => {
        // Arrange
        const { paths } = swaggerSpec as Especificacao
        // Assert
        expect(paths['/solicitacoes/{id}']?.patch?.summary).toBe('Atualiza uma solicitação')
        expect(paths['/solicitacoes/{id}']?.get).toBeDefined()
    })
})
