/**
 * Só para os testes: o jsdom tem o `<dialog>`, mas não o `showModal()` nem o `close()`. Aqui eles fazem o
 * que o navegador faz de visível: põem e tiram o atributo `open` e disparam o evento `close` ao fechar
 * (o mesmo evento que o navegador dispara no Esc).
 */
export function simularDialogoNoJsdom(): void {
  const prototipo = HTMLDialogElement.prototype;
  prototipo.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  prototipo.close ??= function (this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
  if (!('open' in prototipo)) {
    Object.defineProperty(prototipo, 'open', {
      get(this: HTMLDialogElement) { return this.hasAttribute('open'); },
    });
  }
}
