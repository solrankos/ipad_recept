var GitHub = (function () {
  var REPO = 'https://api.github.com/repos/solrankos/ipad_recept';

  function getToken() {
    try {
      return localStorage.getItem('token') || '';
    } catch (error) {
      return '';
    }
  }

  function explain(status) {
    if (status === 0) return 'Ingen kontakt med GitHub.';
    if (status === 401) return 'Nyckeln är fel eller har gått ut.';
    if (status === 403 || status === 404) return 'Nyckeln saknar behörighet.';
    if (status === 409) return 'Något annat ändrades samtidigt. Försök igen.';
    return 'GitHub svarade med fel ' + status + '.';
  }

  function request(method, path, token, body, done) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, REPO + path);
    xhr.setRequestHeader('Authorization', 'Bearer ' + token);
    xhr.setRequestHeader('Accept', 'application/vnd.github+json');
    if (body) xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = 30000;
    xhr.onload = function () {
      if (xhr.status < 200 || xhr.status > 299) return done(explain(xhr.status));
      done(null, JSON.parse(xhr.responseText));
    };
    xhr.onerror = xhr.ontimeout = function () {
      done(explain(0));
    };
    xhr.send(body ? JSON.stringify(body) : null);
  }

  function removeRecipe(id, done) {
    var token = getToken();
    request('GET', '/contents/recept?t=' + Date.now(), token, null, function (error, files) {
      if (error) return done(error);
      var queue = files.filter(function (file) {
        return file.name === id + '.pdf' || file.name === id + '.txt';
      });
      (function next(error) {
        if (error || !queue.length) return done(error || null);
        var file = queue.shift();
        var body = { message: 'Ta bort recept', sha: file.sha };
        request('DELETE', '/contents/recept/' + encodeURIComponent(file.name), token, body, next);
      })(null);
    });
  }

  function check(token, done) {
    request('GET', '?t=' + Date.now(), token, null, done);
  }

  return { getToken: getToken, removeRecipe: removeRecipe, check: check };
})();
