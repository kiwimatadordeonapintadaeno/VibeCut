# VibeCut — Progresso & Retomada

> **Para o Claude (ou quem retomar):** leia este arquivo primeiro. Ele diz exatamente
> o que já existe, como está arquitetado e o que fazer em seguida. Faça commits
> frequentes — cada passo concluído deve virar um commit para não se perder trabalho.

Última atualização: 2026-12-16.

## Objetivo
Alternativa open-source ao CapCut, **desktop web** (roda no navegador), publicada no
GitHub como repositório **público** chamado **VibeCut**. Construir incrementalmente
até cobrir as principais funcionalidades do CapCut, sempre clean-room (sem copiar
código/assets/marca de terceiros).

Pasta local: `C:\Users\Mateus\Documents\VibeCut`.
Conta git local: user.name=`kiwimatadordeonapintadaeno`, email=`mamateuzzz@gmail.com`.

## Stack escolhida
React + TypeScript + Vite · Zustand (estado) · Canvas 2D (preview) ·
Web Audio + MediaRecorder (export). Sem deps nativas.

## Estado atual — v0.1 (MVP) ✅ CÓDIGO ESCRITO
Arquitetura:
- `src/types.ts` — modelos (MediaAsset, Clip = MediaClip|TextClip, Track, constantes).
- `src/store.ts` — Zustand: assets, clips, tracks (overlay/visual/audio), currentTime,
  playing, seleção; ações: addAsset, addAssetToTimeline, addText, split, move, update,
  removeSelected, duration.
- `src/lib/media.ts` — importar arquivos → MediaAsset (lê duração/dimensões); fmtTime.
- `src/lib/engine.ts` — `VibeEngine`: render(time) desenha no canvas (vídeo/imagem contain
  + overlays de texto) e sincroniza elementos <video>/<audio>.
- `src/lib/export.ts` — `startExport` (MediaRecorder do canvas + Web Audio mix) → .webm.
- `src/lib/engineRef.ts` — handle global para a engine viva.
- `src/components/` — Toolbar, MediaPanel, Preview (roda o loop rAF), Timeline, PropertiesPanel.
- `src/App.tsx` — layout em grid + atalhos de teclado.

## ⏳ FALTA FAZER (nesta ordem) — próximos passos imediatos
1. [x] `npm install` + `npm run build` validados (build OK, 55 módulos). App roda em
   `npm run dev` (localhost:5173) e foi testado no navegador: UI, adicionar texto,
   preview renderizando, sem erros de console.
2. [x] `git init` + commits feitos (ver `git log`): MVP + fix + launch.json.
3. [x] GitHub CLI (`gh` 2.106.1) instalado via winget.
4. [x] **PUBLICADO no GitHub (público):**
   https://github.com/kiwimatadordeonapintadaeno/VibeCut (branch `main`).
   Conta: kiwimatadordeonapintadaeno. `gh` autenticado via PAT.

## 🗺️ Roadmap rumo à paridade com o CapCut (incrementos futuros, 1 commit cada)
- [x] Exportação **mp4 (H.264)** via `@ffmpeg/ffmpeg` (ffmpeg.wasm). Usei o core
      **single-thread** (`@ffmpeg/core@0.12.10` do unpkg) → NÃO precisa de COOP/COEP.
      `src/lib/mp4.ts` grava webm (MediaRecorder) e transcodifica p/ mp4. Toolbar tem
      seletor mp4/webm + progresso. Testado webm fim-a-fim no preview; mp4 precisa de
      internet na 1ª vez (baixa ~30MB do core) — não testável no preview sem rede.
- [ ] Export determinístico frame-a-frame (hoje é em tempo real via MediaRecorder).
- [ ] Múltiplas faixas de vídeo com composição/camadas + opacidade.
- [ ] Transições (fade, slide, zoom) entre clipes.
- [ ] Filtros/efeitos de cor (brilho, contraste, saturação, LUTs) via WebGL shaders.
- [ ] Keyframes de animação (posição/escala/opacidade de texto e clipes).
- [ ] Velocidade/slow-motion, reverse.
- [ ] Stickers/elementos, formas, emojis.
- [ ] Legendas automáticas (Whisper via whisper.cpp/wasm ou transformers.js).
- [ ] Remoção de fundo / chroma key (modelos abertos: RVM, MediaPipe Selfie Seg).
- [ ] Upscale/realce com Real-ESRGAN (wasm/webgpu).
- [ ] Waveform de áudio na timeline, fades de áudio, múltiplas faixas de áudio.
- [ ] Trim por arrastar as bordas do clipe (handles), snap, zoom da timeline.
- [ ] Projeto salvar/carregar (JSON) + persistência local (IndexedDB) dos assets.
- [ ] Importar/exportar formato de projeto (interoperabilidade) — aqui entra RE pontual.
- [ ] Empacotar como app desktop com Tauri (opcional).

## Git — como está / como salvar
Fazer commits atômicos a cada item concluído. Mensagem no imperativo. Terminar
mensagens de commit com:
`Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>`

## UI fiel ao layout do CapCut — ✅ FEITO (feat/capcut-ui, merge na main)
Implementado: TopBar, TabRail, LeftPanel (por aba), Player (header+preview+transporte,
timecode HH:MM:SS:FF), Inspector (Vídeo/Animação/Ajuste + subtabs), BottomToolbar,
layout em grid no App, CSS novo. Toolbar.tsx removido (lógica migrou p/ TopBar/BottomToolbar).
Testado no navegador: layout fiel, adicionar texto + preview + propriedades OK, sem erros.
Abas Importar e Texto funcionais; Áudio/Stickers/Efeitos/Transições/Filtros/Ajustes são
placeholders ligados ao roadmap. Spec original do print abaixo (referência):

### Spec do layout (referência textual — não commitar o print do CapCut)
O usuário mandou um print do CapCut e pediu a UI "bem fiel" às MESMAS POSIÇÕES.
Replicar o LAYOUT/estrutura, mantendo identidade VibeCut (sem logo/nome/ícones do
CapCut — só a disposição). Layout observado (da esquerda p/ direita, cima p/ baixo):

TOPO (barra fina):
- Esquerda: logo + menu "Menu ▾".
- Centro-esq: indicador "Auto saved: hh:mm:ss" com check.
- Centro: nome do projeto.
- Direita: ícone de layout ▾, botão "Shortcuts", botão "Export" (destaque/teal),
  controles de janela.

SEGUNDA LINHA (só sobre a coluna esquerda): abas ícone+rótulo, em linha:
Import | Audio | Text | Stickers | Effects | Transitions | Filters | Adjustment.

ÁREA CENTRAL — 3 COLUNAS:
- Coluna ESQUERDA (conteúdo da aba ativa; ex. Effects): sub-cabeçalho "Video effects ▾",
  sub-navegação vertical (Trending, Opening & closing, Lens, Nightclub, 2024, Light
  Effect, Retro) e GRID de miniaturas (nome embaixo + ícone de download no canto).
  Título de seção acima do grid ("Opening & closing").
- Coluna CENTRO: cabeçalho "Player" (+ menu ☰ à direita). Preview do vídeo com alças de
  seleção. Abaixo: timecode "atual / total" (formato HH:MM:SS:FF), play, e à direita
  ícones de zoom/"Ratio"/fullscreen.
- Coluna DIREITA: abas "Video | Animation | Adjustment"; sub-abas "Basic | Remove bg |
  Mask | Retouch". Seção "Transform": Scale (slider + campo %), toggle "Uniform scale",
  "Position" X/Y (campos numéricos com stepper), "Rotate" (campo + roda). Linha de ícones
  de alinhamento embaixo.

BARRA DE FERRAMENTAS (acima da timeline): seleção (ponteiro ▾), undo, redo, split
(3 variantes), delete, duplicate, ..., mirror, rotate, crop; à direita: zoom −/+ e slider
de zoom da timeline, ajustar à tela.

TIMELINE: régua com timecodes (00:00, 00:05, 00:10...). Gutter à esquerda com controles
da faixa (play, cadeado, olho, mute) e uma miniatura "Cover". Clipes como blocos com
nome + duração.

Sugestão de implementação: um novo layout em grid (CSS) com esses 5 blocos; componentes
TopBar, TabRail, LeftPanel (por aba), Player, InspectorRight (Video/Animation/Adjustment),
BottomToolbar, Timeline (já existe — adaptar visual). Manter a lógica/store atuais; é
sobretudo reorganização visual + abas. NÃO commitar o print do CapCut no repo (direitos).

## Notas / decisões
- Export MVP é `.webm` (MediaRecorder) por ser confiável sem headers especiais; mp4 fica
  para o passo ffmpeg.wasm.
- Preview é 1280×720 (16:9). Texto é escalado a partir de uma baseline de 1080p.
- Nada é enviado à rede: assets viram object URLs locais.
