# scrollcraft engine (vendored)

Source: https://github.com/nateherkai/scroll-craft
(`plugins/nateherk-design/skills/scroll-craft/engine/`, commit `75d81f74e83692add18cd7a8a8e078b8a887a579`). MIT licence, see `LICENSE`.

Do not edit these files. The engine is the mechanism. Theme it through the
`--sc-*` tokens in `src/app/globals.css` and write bespoke behaviour in page code
(see `src/components/motion/`).

It is mounted once per route by `src/components/motion/ScrollCraftRoot.tsx`,
which imports the script on the client and calls `ScrollCraft.mount()` and
`destroy()` around client-side navigation.
