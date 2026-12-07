(() => {
  // Regras originais do jogo
  const REDUCAO_POR_CLIQUE = 15;

  let pontos = 0;
  let pontosPorClique = 1;
  let tamanhoOriginalCookie = 270;
  let tamanhoCookie = 270;
  let somAtivo = false;
  let audioContext = null;
  let avisoTimer = null;
  let musicaTimer = null;
  let passoMusica = 0;

  const elementos = {
    score: document.getElementById("score"),
    cookie: document.getElementById("cookieButton"),
    cookieArea: document.getElementById("cookieArea"),
    perClick: document.getElementById("perClick"),
    cookieSize: document.getElementById("cookieSize"),
    notice: document.getElementById("notice"),
    soundToggle: document.getElementById("soundToggle"),
    soundIcon: document.getElementById("soundIcon"),
    soundLabel: document.getElementById("soundLabel")
  };

  tamanhoOriginalCookie = elementos.cookie.getBoundingClientRect().width;
  tamanhoCookie = tamanhoOriginalCookie;

  function formatarPontos(valor) {
    return valor.toLocaleString("pt-BR");
  }

  function atualizarInterface() {
    elementos.score.textContent = pontos.toString().padStart(4, "0");
    elementos.perClick.textContent = formatarPontos(pontosPorClique) + (pontosPorClique === 1 ? " ponto" : " pontos");

    if (Math.abs(tamanhoCookie - tamanhoOriginalCookie) < 1) {
      elementos.cookieSize.textContent = "Tamanho original";
    } else if (tamanhoCookie <= 65) {
      elementos.cookieSize.textContent = "Quase acabou!";
    } else {
      elementos.cookieSize.textContent = "Mordido";
    }

    document.getElementById("level2").textContent = "PRÓXIMO CLIQUE: +" + formatarPontos(pontosPorClique + 2);
    document.getElementById("level5").textContent = "PRÓXIMO CLIQUE: +" + formatarPontos(pontosPorClique + 5);
    document.getElementById("level50").textContent = "PRÓXIMO CLIQUE: +" + formatarPontos(pontosPorClique + 50);
  }

  function mostrarAviso(mensagem) {
    elementos.notice.textContent = mensagem;
    elementos.notice.classList.add("show");
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => elementos.notice.classList.remove("show"), 2300);
  }

  function prepararAudio() {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { mostrarAviso("Seu navegador não liberou áudio Web Audio."); return false; }
      audioContext = new AudioCtx();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return true;
  }

  function tocarSom(frequencia = 180, duracao = .12, tipo = "sawtooth", volumeBase = .38) {
    if (!somAtivo || !prepararAudio()) return;
    try {
      const oscilador = audioContext.createOscillator();
      const volume = audioContext.createGain();
      const inicio = audioContext.currentTime;
      oscilador.type = tipo;
      oscilador.frequency.setValueAtTime(frequencia, inicio);
      oscilador.frequency.exponentialRampToValueAtTime(Math.max(55, frequencia * .58), inicio + duracao);
      volume.gain.setValueAtTime(volumeBase, inicio);
      volume.gain.exponentialRampToValueAtTime(.001, inicio + duracao);
      oscilador.connect(volume); volume.connect(audioContext.destination);
      oscilador.start(inicio); oscilador.stop(inicio + duracao);
    } catch (erro) { mostrarAviso("Não consegui iniciar o som. Confira o áudio do navegador."); }
  }

  // Trilha original sintetizada no navegador, sem depender de arquivo externo.
  function tocarNotaMusical(nota, duracao = .19) {
    if (!audioContext || audioContext.state !== 'running') return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const inicio = audioContext.currentTime;
    osc.type = 'sine'; osc.frequency.setValueAtTime(nota, inicio);
    gain.gain.setValueAtTime(.0001, inicio);
    gain.gain.linearRampToValueAtTime(.16, inicio + .035);
    gain.gain.exponentialRampToValueAtTime(.0001, inicio + duracao);
    osc.connect(gain); gain.connect(audioContext.destination);
    osc.start(inicio); osc.stop(inicio + duracao + .02);
  }
  function iniciarMusica() {
    if (!prepararAudio()) return;
    const notas = [392,523.25,659.25,783.99,698.46,587.33,523.25,659.25,880,783.99,698.46,587.33,440,587.33,698.46,880];
    passoMusica = 0; clearInterval(musicaTimer);
    tocarNotaMusical(notas[passoMusica++]);
    musicaTimer = setInterval(() => {
      if (!somAtivo) return;
      tocarNotaMusical(notas[passoMusica % notas.length], .28);
      if (passoMusica % 2 === 0) tocarNotaMusical(notas[(passoMusica + 4) % notas.length] / 2, .42);
      if (passoMusica % 4 === 0) tocarNotaMusical(notas[(passoMusica + 7) % notas.length] * 1.5, .18);
      passoMusica++;
    }, 260);
  }
  function pararMusica() { clearInterval(musicaTimer); musicaTimer = null; }

  function mostrarPontosFlutuantes(valor) {
    const texto = document.createElement("span");
    texto.className = "floating-point";
    texto.textContent = "+" + formatarPontos(valor);
    texto.style.left = (35 + Math.random() * 30) + "%";
    texto.style.top = (28 + Math.random() * 28) + "%";
    elementos.cookieArea.appendChild(texto);
    texto.addEventListener("animationend", () => texto.remove(), { once: true });
  }

  function animarClique() {
    elementos.cookieArea.classList.remove("is-clicking");
    // Reinicia a animação visual sem alterar o tamanho do botão.
    void elementos.cookieArea.offsetWidth;
    elementos.cookieArea.classList.add("is-clicking");
  }

  function clicarCookie() {
    tocarSom(155, .10, "sawtooth", .48);
    animarClique();

    if (tamanhoCookie > 50) {
      tamanhoCookie = Math.max(50, tamanhoCookie - REDUCAO_POR_CLIQUE);
      elementos.cookie.style.width = tamanhoCookie + "px";
      elementos.cookie.style.height = tamanhoCookie + "px";
    }

    const ganho = pontosPorClique;
    pontos += ganho;
    mostrarPontosFlutuantes(ganho);

    atualizarInterface();

  }

  function comprarMelhoria(custo, aumento, descricao) {
    if (pontos < custo) {
      mostrarAviso("Pontos insuficientes para comprar " + descricao + "!");
      return;
    }

    pontos -= custo;
    pontosPorClique += aumento;
    atualizarInterface();
    tocarSom(420, .18, "square", .42);
    mostrarAviso("Melhoria comprada! Agora você ganha +" + formatarPontos(pontosPorClique) + " por clique.");
  }

  function comprarNovoCookie() {
    if (pontos < 10) {
      mostrarAviso("Pontos insuficientes para comprar um novo Cookie!");
      return;
    }

    pontos -= 10;
    tamanhoCookie = tamanhoOriginalCookie;
    elementos.cookie.style.width = tamanhoOriginalCookie + "px";
    elementos.cookie.style.height = tamanhoOriginalCookie + "px";
    atualizarInterface();
    tocarSom(600, .20, "sawtooth", .44);
    mostrarAviso("Cookie novinho em folha!");
  }

  elementos.cookie.addEventListener("click", clicarCookie);

  document.getElementById("buy2").addEventListener("click", () => {
    comprarMelhoria(10, 2, "+2 por clique");
  });

  document.getElementById("buy5").addEventListener("click", () => {
    comprarMelhoria(100, 5, "+5 por clique");
  });

  document.getElementById("buy50").addEventListener("click", () => {
    comprarMelhoria(350, 50, "+50 por clique");
  });

  document.getElementById("newCookie").addEventListener("click", comprarNovoCookie);

  elementos.soundToggle.addEventListener("click", () => {
    somAtivo = !somAtivo;
    elementos.soundToggle.setAttribute("aria-pressed", String(somAtivo));
    elementos.soundIcon.textContent = somAtivo ? "♫" : "♪";
    elementos.soundLabel.textContent = somAtivo ? "Som ligado" : "Som desligado";
    if (somAtivo) {
      iniciarMusica(); tocarSom(660, .25, 'sawtooth', .5);
      elementos.soundLabel.textContent = 'Música ligada';
      mostrarAviso('TRILHA SONORA DO CAOS ATIVADA');
    } else {
      pararMusica(); elementos.soundLabel.textContent = 'Música desligada';
      mostrarAviso('Silêncio no hospício.');
    }
  });

  const memes = [
    ['https://i.imgflip.com/1g8my4.jpg','O COOKIE É MEU PATRÃO'],
    ['https://i.imgflip.com/26am.jpg','EU APÓS 1 CLIQUE'],
    ['https://i.imgflip.com/1bij.jpg','NÃO SEI PARAR'],
    ['https://i.imgflip.com/1ur9b0.jpg','MINHA CONTA BANCÁRIA'],
    ['https://i.imgflip.com/1otk96.jpg','3 PONTOS. SOU RICO.'],
    ['https://i.imgflip.com/2fm6x.jpg','CINEMA ABSOLUTO'],
    ['https://i.imgflip.com/4t0m5.jpg','ELE ESTÁ ME JULGANDO'],
    ['https://i.imgflip.com/3lmzyx.jpg','EU TENHO UM PLANO'],
    ['https://i.imgflip.com/1g8my4.jpg','A FIRMA NÃO PODE PARAR'],
    ['https://i.imgflip.com/26am.jpg','MINHA ÚNICA HABILIDADE'],
    ['https://i.imgflip.com/1bij.jpg','CLIQUEI, LOGO EXISTO'],
    ['https://i.imgflip.com/1ur9b0.jpg','INVESTIMENTO DE ALTO RISCO'],
    ['https://i.imgflip.com/1otk96.jpg','O PIX CAIU EM COOKIE'],
    ['https://i.imgflip.com/2fm6x.jpg','OBRA-PRIMA DUVIDOSA'],
    ['https://i.imgflip.com/4t0m5.jpg','MINHA MÃE VENDO ISSO'],
    ['https://i.imgflip.com/3lmzyx.jpg','CONFIA NO PROCESSO'],
    ['https://i.imgflip.com/1bij.jpg','EU SOU O PRÓPRIO PROBLEMA'],
    ['https://i.imgflip.com/26am.jpg','CADÊ MEU AUMENTO?']
  ];
  function criarFigurinha(dados, container, indice, espalhar = false) {
    const [imagem, frase] = dados;
    const figurinha = document.createElement('div'); figurinha.className = 'meme-sticker';
    const foto = document.createElement('img'); foto.src = imagem; foto.alt = frase; foto.loading = 'lazy'; foto.referrerPolicy = 'no-referrer';
    foto.onerror = () => figurinha.remove();
    const legenda = document.createElement('span'); legenda.className = 'meme-caption'; legenda.textContent = frase;
    figurinha.append(foto, legenda); figurinha.style.animationDelay = (indice * -.31) + 's';
    if (espalhar) { figurinha.style.left = (2 + Math.random() * 88) + '%'; figurinha.style.top = (3 + Math.random() * 88) + '%'; }
    container.appendChild(figurinha);
  }
  function espalharMemes() {
    const nuvem = document.getElementById('memeCloud');
    const mural = document.getElementById('memeWall');
    [...memes].sort(() => Math.random() - .5).slice(0,8).forEach((m,i) => criarFigurinha(m,nuvem,i));
    [...memes].sort(() => Math.random() - .5).slice(0,15).forEach((m,i) => criarFigurinha(m,mural,i,true));
  }
  espalharMemes();
  atualizarInterface();
})();