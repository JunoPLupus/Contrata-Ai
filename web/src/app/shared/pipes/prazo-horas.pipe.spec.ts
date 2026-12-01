import { PrazoHorasPipe } from './prazo-horas.pipe';

describe('PrazoHorasPipe', () => {
  const pipe = new PrazoHorasPipe();

  it('deve mostrar o prazo em horas ou em dias e horas (CA-05)', () => {
    expect(pipe.transform(1)).toBe('1 h');
    expect(pipe.transform(8)).toBe('8 h');
    expect(pipe.transform(23)).toBe('23 h');
    expect(pipe.transform(24)).toBe('1 dia');
    expect(pipe.transform(26)).toBe('1 dia e 2 h');
    expect(pipe.transform(48)).toBe('2 dias');
    expect(pipe.transform(95)).toBe('3 dias e 23 h');
  });

  it('deve devolver vazio sem prazo', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
