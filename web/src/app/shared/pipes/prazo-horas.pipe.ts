import { Pipe, PipeTransform } from '@angular/core';

/**
 * Mostra um prazo guardado em horas (como a API guarda) de um jeito que não obriga a fazer conta:
 * abaixo de 24 h, "8 h"; a partir de 24 h, em dias com as horas que sobram ("1 dia", "3 dias e 23 h").
 */
@Pipe({ name: 'prazoHoras', standalone: true })
export class PrazoHorasPipe implements PipeTransform {
  transform(horas: number | null | undefined): string {
    if (horas == null || !Number.isFinite(horas)) return '';
    if (horas < 24) return `${horas} h`;

    const dias = Math.floor(horas / 24);
    const resto = horas % 24;
    const textoDias = `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
    return resto ? `${textoDias} e ${resto} h` : textoDias;
  }
}
