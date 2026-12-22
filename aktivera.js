(function () {
  var form = document.getElementById('activate');
  var input = document.getElementById('token');
  var status = document.getElementById('status');
  var forget = document.getElementById('forget');

  function show(message) {
    var active = Boolean(GitHub.getToken());
    status.textContent = message || (active ? 'Enheten kan ta bort recept.' : 'Enheten är inte aktiverad.');
    forget.style.display = active ? '' : 'none';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var token = input.value.trim();
    if (!token) return;
    show('Kontrollerar…');
    GitHub.check(token, function (error) {
      if (error) return show(error);
      try {
        localStorage.setItem('token', token);
      } catch (failure) {
        return show('Nyckeln kunde inte sparas. Stäng av privat surfning.');
      }
      input.value = '';
      show();
    });
  });

  forget.addEventListener('click', function () {
    localStorage.removeItem('token');
    show();
  });

  show();
})();
