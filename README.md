# VibeCut

Editor de vídeo **open-source** que roda no navegador — uma alternativa livre, estilo CapCut, construída com tecnologias web abertas. Sem nuvem, sem upload: tudo acontece localmente no seu navegador.

> ⚖️ VibeCut é um projeto independente. Não é afiliado ao CapCut/ByteDance e não contém código, assets ou marcas de terceiros. É uma reimplementação limpa ("clean-room") de funcionalidades comuns de edição de vídeo.

## ✨ Funcionalidades (v0.1 — MVP)

- Importar **vídeo, imagem e áudio** (arrastar da sua máquina, nada é enviado para servidores)
- **Timeline** com faixas de vídeo/imagem, texto/overlay e áudio
- **Preview** em tempo real num canvas 1280×720
- **Cortar / dividir** clipes no playhead, **mover** e **excluir**
- **Trim** (ponto de entrada) e **volume** por clipe
- **Texto/legenda** com cor, negrito, fundo, tamanho e posição
- Reprodução com **espaço** (play/pause), `S` (dividir), `Delete` (excluir)
- **Exportar** o resultado como `.webm` (gravação do preview + áudio mixado)

## 🚀 Rodando localmente

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar (ex.: http://localhost:5173).

Build de produção:

```bash
npm run build
npm run preview
```

## 🧱 Stack

- **React + TypeScript + Vite**
- **Zustand** para o estado do editor
- **Canvas 2D** para compor o preview
- **Web Audio + MediaRecorder** para exportar

Sem dependências nativas; roda em qualquer navegador moderno (Chrome/Edge/Firefox).

## 🗺️ Roadmap

Veja [PROGRESS.md](PROGRESS.md) para o estado atual e o plano rumo à paridade com o CapCut
(exportação mp4 via ffmpeg.wasm, transições, filtros/efeitos, keyframes de animação,
remoção de fundo e legendas automáticas com modelos abertos, múltiplas faixas, etc.).

## 🤝 Contribuindo

PRs são bem-vindos. O projeto é modular: `src/lib/engine.ts` (render),
`src/lib/export.ts` (exportação), `src/store.ts` (estado), `src/components/*` (UI).

## 📄 Licença

MIT — veja [LICENSE](LICENSE).
