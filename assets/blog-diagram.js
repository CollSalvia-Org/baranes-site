(() => {
  const figure = document.querySelector('.blog-diagram');
  const dialog = document.querySelector('.blog-diagram-zoom');
  if (!figure || typeof dialog?.showModal !== 'function') return;

  const link = figure.querySelector('figcaption a');
  const image = figure.querySelector('img');
  const imageArea = dialog.querySelector('.blog-diagram-scroll');
  link.setAttribute('aria-haspopup', 'dialog');

  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!imageArea.hasChildNodes()) imageArea.append(image.cloneNode());
    dialog.showModal();
  });
})();
