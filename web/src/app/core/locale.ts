import { DEFAULT_CURRENCY_CODE, LOCALE_ID, Provider } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';

// Os pipes `currency`, `number` e `date` formatam pelo locale: sem ele, o valor sai "R$1,800.00".
registerLocaleData(localePt, 'pt-BR');

/** Locale pt-BR e moeda em reais: o pipe `currency` sem argumentos dá "R$ 1.800,00". Usado no app e nos testes. */
export function provideLocalePtBr(): Provider[] {
  return [
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'BRL' },
  ];
}
