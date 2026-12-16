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
4. [ ] **PENDENTE (ação do usuário):** publicar no GitHub.
   - Usuário roda uma vez, no terminal dele: `gh auth login` (interativo, escolher
     GitHub.com → HTTPS → login no browser).
   - Depois o Claude pode rodar:
     `gh repo create VibeCut --public --source . --remote origin --push`
   - Conta git local: email `mamateuzzz@gmail.com`.

## 🗺️ Roadmap rumo à paridade com o CapCut (incrementos futuros, 1 commit cada)
- [ ] Exportação **mp4 (H.264)** via `@ffmpeg/ffmpeg` (ffmpeg.wasm) — precisa de headers
      COOP/COEP no vite.config (crossOriginIsolated) para SharedArrayBuffer.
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

## Notas / decisões
- Export MVP é `.webm` (MediaRecorder) por ser confiável sem headers especiais; mp4 fica
  para o passo ffmpeg.wasm.
- Preview é 1280×720 (16:9). Texto é escalado a partir de uma baseline de 1080p.
- Nada é enviado à rede: assets viram object URLs locais.
