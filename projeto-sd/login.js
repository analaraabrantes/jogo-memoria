function login() {
  window.location.href =
    "https://us-east-1nu4vrvpju.auth.us-east-1.amazoncognito.com/oauth2/authorize?client_id=5ejjhib8g8bat50ekh2at6d9an&response_type=token&scope=openid+email+profile&redirect_uri=http%3A%2F%2Flocalhost%3A5500%2Fjogo.html";
}

function entrarSemLogin() {
  window.location.href = "jogo.html";
}