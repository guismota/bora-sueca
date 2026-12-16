# Bora Sueca → App Store: plano de publicação e monetização

## O que já está decidido
- **Loja:** só App Store (iPhone).
- **Conta:** Apple Developer. Você vai assinar em breve. Custa US$ 99/ano, no nome de pessoa física por enquanto.
- **Dinheiro:** app grátis + **Bora Sueca PRO** em compra única de **R$ 14,90**.
- **O PRO libera:**
  - sem propagandas;
  - coringas e caos;
  - cartões da noite e retrospectiva.
- **Conteúdo:** fazer só os ajustes que a Apple exige. A carta 10 continua "Putinha", e o app sai classificado como 18+.
- **Ferramentas:** o Xcode 27.2 já está instalado neste Mac.

## Os 2 riscos de recusa que mais importam
1. **Diretriz 1.4.3 (álcool):** a Apple não aceita app que *incentive beber em excesso*. Existem jogos de bebida na loja, mas eles tratam o álcool como parte da brincadeira e não como meta. Por isso entram: tela 18+, aviso de beber com moderação, opção de jogar com "goles" ou "pontos", e textos que não comemoram ficar bêbado.
2. **Diretriz 4.2 (mínimo de funcionalidade):** um app que é "só um site dentro de uma moldura" é recusado. Por isso o app precisa funcionar 100% sem internet, ter vibração de verdade, compartilhar e tela acesa nativos, compra dentro do app e sensação de app de verdade.

## Ordem recomendada (e por quê)
Primeiro o que **não depende da conta Apple**, pra não pagar os US$ 99 antes de estar pronto.

### Fase 1 — Ajuste fino da "versão loja" (dá pra começar já)
1. **Tela de entrada 18+:** "Você tem 18 anos ou mais?" + aviso curto de beber com moderação. Aparece 1 vez.
2. **Modo de contagem:** shots, goles ou pontos. Usar "pontos" deixa o app jogável sem álcool, e isso ajuda na revisão.
3. **Revisão dos textos:** trocar o que soa "beba até cair" (ex: "CHAMA O SAMU", "fígado em greve") por zoeira que não comemora excesso. Os palavrões e a carta 10 continuam.
4. **Crédito:** tirar "não comercializar" e trocar por "© Bora Sueca".
5. **Funcionar sem internet:** embutir as fontes no app. Hoje elas vêm do Google Fonts. São gratuitas (licença OFL) e eu baixo com o seu ok.
6. **Telas obrigatórias:** "Sobre", "Política de privacidade" e "Termos". Ficam publicadas no site, porque a Apple pede o link.
7. **Estrutura do PRO, ainda sem cobrar:** travas nas funções PRO, uma tela "Bora Sueca PRO" bonita estilo Balatro e o botão "Restaurar compra".
8. **Lugar dos anúncios, ainda sem anúncio real:** veja a seção Monetização.

### Fase 2 — Virar app de verdade (Capacitor + Xcode)
1. Empacotar o app com **Capacitor**, que gera o projeto do Xcode a partir do mesmo código.
2. Trocar os recursos do navegador pelos nativos:
   - vibração Taptic;
   - compartilhar;
   - tela acesa;
   - barra de status;
   - tela de abertura nativa.
3. Ícone 1024×1024, nome curto e testar no simulador e no seu iPhone.

### Fase 3 — Conta Apple e loja (precisa da conta paga)
1. Assinar o Apple Developer.
2. Aceitar o contrato de apps pagos, que pede dados bancários e de impostos.
3. Entrar no **Small Business Program**, pra a Apple ficar com 15% em vez de 30%.
4. Criar o app no App Store Connect:
   - classificação **18+**;
   - "rótulos de privacidade";
   - link da política de privacidade.
5. Criar o produto de compra **"Bora Sueca PRO"**: não consumível, R$ 14,90.
6. Ligar a compra de verdade (StoreKit ou RevenueCat) e os anúncios (AdMob).

### Fase 4 — TestFlight com a galera
- Beta fechado com até 100 amigos (18+). Uma ou duas noites reais de jogo.
- Rodar de novo os agentes de teste (`qa/`) na versão final.

### Fase 5 — Página na loja
- **Nome:** "Bora Sueca".
- **Subtítulo:** ex: "Jogo de cartas pra galera".
- **Palavras-chave.**
- **Descrição.**
- **Prints:** tamanho 6,9" e 6,5" (eu gero com o robô).
- **Vídeo:** opcional, 15–30 s.

### Fase 6 — Enviar e responder a revisão
- Enviar com notas pro revisor: explicar o modo pontos e o 18+.
- Se recusar, ajustar e reenviar. Costuma levar de 1 a 3 dias por rodada.

## Monetização
| | Grátis | PRO (R$ 14,90, uma vez) |
|---|---|---|
| Jogo completo (roda, 52 cartas, placar, combo, conquistas, desfazer) | ✅ | ✅ |
| Modo rápido | ✅ | ✅ |
| Coringas e eventos de caos | ❌ | ✅ |
| Cartões da noite + retrospectiva | ❌ (prévia borrada) | ✅ |
| Anúncios | sim | **nenhum** |

**Anúncios sem estragar a festa (sugestão):**
- **Nunca** na mesa, no meio do jogo.
- **Banner pequeno** só na tela inicial e no placar.
- **1 anúncio de tela cheia** só em "FIM DA NOITE" e em "NOVO JOGO".
- **Anúncio recompensado:** "Assiste 30 s e libera o PRO por uma noite". Faz a pessoa provar o PRO e aumenta a venda.
- No iPhone, anúncio personalizado pede a permissão "Permitir rastreamento". Sem ela, o anúncio paga menos, mas funciona.

**Pra vender mais:**
- Na versão grátis, o cartão da noite aparece com "PRO" e borrado. Todo mundo vê o que está perdendo.
- O cartão postado leva a marca "Bora Sueca" e vira divulgação grátis nos stories.
- **Depois do lançamento:** pacotes de cartas separados (Universitário, Churrasco, Casal) por R$ 4,90 cada, ou incluídos no PRO.

**Conta de exemplo (hipotética, só pra ter noção):**
- A Apple fica com 15%, então sobram ~R$ 12,66 por venda, antes do imposto.
- Se 1.000 pessoas baixarem e 3% comprarem, são 30 vendas, uns R$ 380.
- Anúncio no Brasil paga pouco. Conte com ele como extra, não como renda principal.

**Imposto:** vendendo como pessoa física, a Apple paga direto na sua conta e você declara o rendimento. Vale uma conversa rápida com um contador antes do lançamento.

## Fontes
- [App Review Guidelines (Apple)](https://developer.apple.com/app-store/review/guidelines/)
- [App Review (Apple)](https://developer.apple.com/distribute/app-review)
- [Rejeição 4.2 no fórum da Apple](https://developer.apple.com/forums/thread/817622)
- [App com jogos de bebida no fórum da Apple](https://developer.apple.com/forums/thread/688592)
- [Guia de rejeições (RevenueCat)](https://www.revenuecat.com/blog/growth/the-ultimate-guide-to-app-store-rejections)
- [Novas classificações etárias (Apple)](https://developer.apple.com/news/?id=ks775ehf)
- [Classificações etárias no App Store Connect](https://developer.apple.com/help/app-store-connect/reference/age-ratings)
- [MacRumors sobre as classificações](https://www.macrumors.com/2025/07/25/apple-overhauls-app-store-age-ratings/)
