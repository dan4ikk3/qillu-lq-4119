/** Физическая папка на столе. Собрана из CSS, чтобы читаться крупнее спрайта 32×32. */
export function folderMarkup(size: number): string {
  return (
    '<span class="folder-prop" style="--folder-w:' + size + 'px">' +
    '<span class="folder-tab"></span>' +
    '<span class="folder-paper">' +
    '<span class="folder-paper-lines"></span>' +
    '<span class="folder-paper-stamp">ДСП</span>' +
    '</span>' +
    '<span class="folder-front">' +
    '<span class="folder-label"><b>LQ-4119</b><i>ЛЮСАЙН А.</i></span>' +
    '<span class="folder-stamp">QILLU · ВНУТРЕННИЙ НАДЗОР</span>' +
    '<span class="folder-seal"><img src="/assets/textures/qillu-mark.png" alt=""></span>' +
    '</span></span>'
  );
}
