# Radar de Assinaturas

Aplicativo web estatico em portugues para cadastrar servicos recorrentes, acompanhar custo mensal normalizado, projecao em 12 meses, simular cortes e gerar lembretes de renovacao em formato `.ics`.

## Funcionalidades

- Cadastro de assinaturas com ciclo mensal, trimestral ou anual, categoria (Streaming, Nuvem, Musica, Academia e Apps) e dia de cobranca.
- Alerta visual para itens que vencem nos proximos dias.
- Grafico SVG de gasto mensal por categoria.
- Modo Simular Cortes com checkboxes que calculam na hora a economia anual.
- Exportacao de lembretes `.ics` (3 dias antes do vencimento) e backup JSON com validacao de tamanho (1 MB) e estrutura.

## Execucao local

Abra `index.html` no navegador ou sirva a pasta localmente:

```bash
python3 -m http.server 8000
```

## Publicacao na Vercel e GitHub Pages

Nao exige build nem dependencias externas. Na Vercel, importe o repositorio como site estatico: os headers de seguranca (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP e CORP) ja estao configurados em `vercel.json`. No GitHub Pages, publique a branch principal na raiz.

## Verificacao

```bash
python3 tests/verify.py
```

## Licenca

MIT - 2026 Carlos.
