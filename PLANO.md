# Bora Sueca — Plano

## O que é
App de celular (PWA) pra jogar a Sueca alcoólica com a galera. Abre no navegador, "Adicionar à Tela de Início" e vira ícone de app. Funciona sem internet depois de aberto 1 vez.

## Tecnologia (simples)
- HTML + CSS + JavaScript puro. Sem framework, sem build.
- Hospedagem: GitHub Pages (grátis).
- PWA: `manifest.json` + `sw.js` (offline) + ícones.
- Dados salvos no próprio celular (`localStorage`): jogadores, regras ativas, placar.

## Telas
1. **Início** — logo SUECA, botões JOGAR / REGRAS.
2. **Roda** — adicionar nomes, marcar ♀/♂, arrastar pra ordenar a roda (ordem = quem está à esquerda).
3. **Mesa** — monte de cartas no meio ("TOCA"), "vez de: NOME", painel de regras ativas em cima, faixa de jogadores com shots embaixo.
4. **Carta virada** — carta grande com nome da regra e texto. Ações conforme a carta.
5. **Placar** — ranking de shots, coroa pro campeão.
6. **Regras** — lista de todas as cartas.

## Lógica das cartas
| Carta | App faz |
|---|---|
| A, 2, 3 | Toca nos nomes pra distribuir 1/2/3 shots → confirma |
| 4 | Já marca +1 pra quem tirou |
| 5 Memória | Só texto. Botão "quem errou?" |
| 6 CS Composto | Liga chip "CS COMPOSTO" no painel (texto cita modo extremo) |
| 7 Pi | Só texto (cita opção do 4). Botão "quem errou?" |
| 8 Regra geral | Campo pra escrever a regra → vira chip no painel. Novo 8 troca |
| 9 Continência | Chip "9 com NOME". Botão "usou!" → escolhe quem foi o último → +1 e some |
| 10 Putinha | Escolhe a pessoa + apelido novo → chip. Liga cafetão↔putinha |
| J | Já marca quem está à esquerda |
| Q / K | Já marca todas as ♀ / ♂ |

- Cadeia da Putinha: quando o cafetão ganha shot, app sugere +1 pra putinha também (e regra dos 2 shots se for mútuo).
- Baralho infinito, sorteio com 4 naipes.
- "Quem errou?" fica sempre à mão pras regras do 5, 6, 7, 8.

## Dopamina
- Carta voa do monte, gira e vira, com tremida e faíscas.
- Shots: número pula, "+1" voando, cor muda conforme sobe.
- Vibração (Android), sons curtos gerados no próprio app, botão de mudo.
- Fundo azul que se mexe devagar, textura de TV velha.

## Etapas
1. Prévias visuais (agora) → você aprova ou pede ajuste.
2. Montar app: telas + lógica das cartas.
3. Efeitos, sons, vibração.
4. PWA (ícone, offline).
5. Publicar no GitHub Pages + te ensinar a adicionar na tela inicial.
