日本語の共有画像（`app/[locale]/opengraph-image.tsx`）用の Noto Sans JP Bold。使う文字だけに絞ってある。

文言を変えたら `@fontsource/noto-sans-jp` の 700 の woff（latin と japanese）から作り直す:

```
pyftsubset noto-sans-jp-japanese-700-normal.woff --text="<文言>" --flavor=woff --output-file=noto-sans-jp-japanese.woff
```
