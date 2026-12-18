# Calculadora com histórico

Calculadora feita em HTML, CSS e JavaScript puro, sem bibliotecas. Cada conta fica guardada num painel de histórico que sobrevive ao fecho da página.

## O que faz

- Soma, subtração, multiplicação, divisão e percentagem
- Respeita a ordem das operações: 2 + 3 × 4 dá 14, não 20
- Mostra o resultado em tempo real enquanto escreves
- Guarda as últimas 50 contas no localStorage
- Clicas numa conta do histórico e o resultado volta para o ecrã
- Funciona com o teclado: números, + - * /, Enter para calcular, Backspace para apagar e Esc para limpar
- Avisa quando tentas dividir por zero
- Layout adaptado a telemóvel

## Como correr

Não precisa de instalar nada. Descarrega o repositório e abre o ficheiro `index.html` no navegador.

```
git clone https://github.com/SEU-UTILIZADOR/calculadora-js.git
cd calculadora-js
```

Para publicar online, ativa o GitHub Pages em Settings > Pages, escolhendo a branch `main`.

## Estrutura

```
calculadora-js/
  index.html   estrutura da página
  style.css    tema escuro e layout responsivo
  script.js    parser da expressão, histórico e teclado
```

## O que aprendi

A parte mais interessante foi evitar o `eval()`. Em vez disso, a expressão é dividida em tokens e lida por um parser recursivo, uma função para somas e subtrações, outra para multiplicações e divisões. É assim que a precedência fica certa sem abrir brechas de segurança.

## Ideias para continuar

- Parênteses
- Memória (M+, M-, MR)
- Tema claro

## Autor

Ricardo Albano, estudante de Técnico de Informática no Instituto Politécnico Industrial de Luanda.
