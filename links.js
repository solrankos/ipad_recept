(function () {
  if (!navigator.standalone) return;
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a');
    if (!link || link.target === '_blank' || link.origin !== location.origin) return;
    event.preventDefault();
    location.href = link.href;
  });
})();
