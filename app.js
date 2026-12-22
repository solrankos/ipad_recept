(function () {
  var search = document.getElementById('search');
  var items = document.querySelectorAll('#list li');
  var buttons = document.querySelectorAll('#tags button');
  var empty = document.getElementById('empty');
  var tag = '';

  function update() {
    var query = search.value.toLowerCase().trim();
    var shown = 0;
    for (var i = 0; i < items.length; i++) {
      var title = items[i].querySelector('strong').textContent.toLowerCase();
      var tags = items[i].getAttribute('data-tags').split(',');
      var match = title.indexOf(query) !== -1 && (!tag || tags.indexOf(tag) !== -1);
      items[i].style.display = match ? '' : 'none';
      if (match) shown++;
    }
    empty.style.display = shown ? 'none' : '';
  }

  function select(event) {
    tag = event.currentTarget.getAttribute('data-tag');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i] === event.currentTarget));
    }
    update();
  }

  for (var i = 0; i < buttons.length; i++) buttons[i].addEventListener('click', select);
  search.addEventListener('input', update);
  update();
})();
