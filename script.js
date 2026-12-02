const cartas = Array.from(document.querySelectorAll('.carta'));
const tabuleiro = document.getElementById('tabuleiro');
const mensagemVez = document.getElementById('mensagem-vez');
const resultado = document.getElementById('resultado');
const resultadoTexto = document.getElementById('resultado-texto');

// Arquivos disponíveis na pasta img.
const imagens = [
    'c_nitido.png', 'html5_nitido.png', 'cpp_nitido.png',
    'css3_nitido.png', 'java_nitido.png', 'javascript_nitido.png',
    'php_nitido.png', 'python_nitido.png'
];

let primeiraCarta = null;
let segundaCarta = null;
let bloqueado = false;
let jogadorAtual = 1;
let pontos = [0, 0];
let tempoVirada = null;

cartas.forEach(carta => {
   carta.querySelector('img').src = 'Imagens/' + imagens[Number(carta.dataset.par) - 1];
    carta.addEventListener('click', virarCarta);
});

document.getElementById('btn-reiniciar').addEventListener('click', iniciarJogo);

function mostrarCarta(carta, virada) {
    carta.classList.toggle('virada', virada);
    // Impede que o foco do teclado revele uma carta sem clicar nela.
    carta.querySelector('.carta-interna').style.transform =
        virada ? 'rotateY(180deg)' : 'rotateY(0deg)';
    carta.setAttribute('aria-label', virada ? 'Carta virada para cima' : 'Carta virada para baixo');
}

function virarCarta() {
    if (bloqueado || this === primeiraCarta || this.classList.contains('acertou')) return;

    mostrarCarta(this, true);

    if (!primeiraCarta) {
        primeiraCarta = this;
        return;
    }

    segundaCarta = this;
    verificarPar();
}

function verificarPar() {
    const ehPar = primeiraCarta.dataset.par === segundaCarta.dataset.par;

    if (ehPar) {
        primeiraCarta.classList.add('acertou');
        segundaCarta.classList.add('acertou');
        primeiraCarta.disabled = true;
        segundaCarta.disabled = true;
        pontos[jogadorAtual - 1]++;
        atualizarPlacar();
        reiniciarJogada();

        if (pontos[0] + pontos[1] === cartas.length / 2) finalizarJogo();
    } else {
        bloqueado = true;

        tempoVirada = setTimeout(() => {
            mostrarCarta(primeiraCarta, false);
            mostrarCarta(segundaCarta, false);
            jogadorAtual = jogadorAtual === 1 ? 2 : 1;
            atualizarPlacar();
            reiniciarJogada();
            tempoVirada = null;
        }, 1000);
    }
}

function reiniciarJogada() {
    primeiraCarta = null;
    segundaCarta = null;
    bloqueado = false;
}

function atualizarPlacar() {
    document.getElementById('pontos-1').textContent = pontos[0];
    document.getElementById('pontos-2').textContent = pontos[1];
    document.getElementById('painel-1').classList.toggle('ativo', jogadorAtual === 1);
    document.getElementById('painel-2').classList.toggle('ativo', jogadorAtual === 2);
    mensagemVez.textContent = 'Vez do Jogador ' + jogadorAtual;
}

function finalizarJogo() {
    bloqueado = true;
    mensagemVez.textContent = 'Fim de jogo!';
    document.getElementById('painel-1').classList.remove('ativo');
    document.getElementById('painel-2').classList.remove('ativo');

    if (pontos[0] === pontos[1]) {
        resultadoTexto.textContent = `Empate! (${pontos[0]} × ${pontos[1]})`;
    } else {
        const vencedor = pontos[0] > pontos[1] ? 1 : 2;
        resultadoTexto.textContent = `Jogador ${vencedor} venceu! (${pontos[0]} × ${pontos[1]})`;
    }

    resultado.hidden = false;
}

function iniciarJogo() {
    clearTimeout(tempoVirada);
    tempoVirada = null;
    reiniciarJogada();
    pontos = [0, 0];
    jogadorAtual = 1;
    resultado.hidden = true;
    atualizarPlacar();

    cartas.forEach(carta => {
        mostrarCarta(carta, false);
        carta.classList.remove('acertou');
        carta.disabled = false;
    });

    // Embaralhamento Fisher-Yates.
    for (let i = cartas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
    }

    cartas.forEach(carta => tabuleiro.appendChild(carta));
}

iniciarJogo();
