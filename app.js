(function () {
  var search = document.getElementById('search');
  var items = document.querySelectorAll('#list li');
  var buttons = document.querySelectorAll('#tags button');
  var empty = document.getElementById('empty');
  var edit = document.getElementById('edit');
  var tag = '';
  var editing = false;
  var removed = recentlyRemoved();

  function recentlyRemoved() {
    var recent = {};
    try {
      var saved = JSON.parse(localStorage.getItem('removed') || '{}');
      for (var id in saved) {
        if (Date.now() - saved[id] < 3600000) recent[id] = saved[id];
      }
    } catch (error) {}
    return recent;
  }

  function update() {
    var query = search.value.toLowerCase().trim();
    var shown = 0;
    for (var i = 0; i < items.length; i++) {
      var title = items[i].querySelector('strong').textContent.toLowerCase();
      var tags = items[i].getAttribute('data-tags').split(',');
      var match = !removed[items[i].getAttribute('data-id')] &&
        title.indexOf(query) !== -1 && (!tag || tags.indexOf(tag) !== -1);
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

  function toggleEditing() {
    editing = !editing;
    document.getElementById('list').className = editing ? 'editing' : '';
    edit.textContent = editing ? 'Klar' : 'Ta bort recept';
  }

  function remove(event) {
    var button = event.currentTarget;
    var item = button.parentNode;
    var id = item.getAttribute('data-id');
    var title = item.querySelector('strong').textContent;
    if (!confirm('Ta bort "' + title + '"?')) return;
    button.disabled = true;
    button.textContent = 'Tar bort…';
    GitHub.removeRecipe(id, function (error) {
      button.disabled = false;
      button.textContent = 'Ta bort';
      if (error) {
        alert('Kunde inte ta bort "' + title + '". ' + error);
        return;
      }
      removed[id] = Date.now();
      try {
        localStorage.setItem('removed', JSON.stringify(removed));
      } catch (ignored) {}
      update();
    });
  }

  for (var i = 0; i < buttons.length; i++) buttons[i].addEventListener('click', select);
  search.addEventListener('input', update);
  document.getElementById('refresh').addEventListener('click', function () {
    location.reload();
  });

  if (GitHub.getToken()) {
    for (var j = 0; j < items.length; j++) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'remove';
      button.textContent = 'Ta bort';
      button.setAttribute('aria-label', 'Ta bort ' + items[j].querySelector('strong').textContent);
      button.addEventListener('click', remove);
      items[j].appendChild(button);
    }
    edit.style.display = '';
    edit.addEventListener('click', toggleEditing);
  }

  update();
})();
