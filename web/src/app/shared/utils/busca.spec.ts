import { combinaComBusca, normalizarBusca } from './busca';

describe('busca', () => {
  it('deve ignorar acento e maiúscula ao comparar (CA-17)', () => {
    expect(normalizarBusca('  Elétrica e Hidráulica ')).toBe('eletrica e hidraulica');
    expect(combinaComBusca('ELETRICA', 'Elétrica')).toBe(true);
    expect(combinaComBusca('elétrica', 'Eletrica')).toBe(true);
  });

  it('deve combinar com qualquer um dos textos (CA-17)', () => {
    expect(combinaComBusca('tecno', 'Conserto de celular', 'Tecnologia')).toBe(true);
    expect(combinaComBusca('celular', 'Conserto de celular', 'Tecnologia')).toBe(true);
    expect(combinaComBusca('pintura', 'Conserto de celular', 'Tecnologia')).toBe(false);
  });

  it('deve combinar com tudo quando o termo está vazio', () => {
    expect(combinaComBusca('', 'Pedreiro')).toBe(true);
  });
});
