# iching

**Shared primitives for Chinese metaphysics in TypeScript — by [AstroZi](https://astrozi.ai)**

Stems and branches (干支), five phases (五行), solar terms (节气) and explicit time conventions: the common ground that BaZi, Zi Wei Dou Shu and Liu Yao calculations build on. Every convention is stated explicitly, so the same input always gives the same result.

> **Status: pre-release.** The package is reserved and the API is not published yet.

| Package | What it does | Status |
| --- | --- | --- |
| [`@iching/core`](packages/core) | 干支 · 五行 · 节气 · time conventions | planned |

## Built on iching

| Repository | System |
| --- | --- |
| [astrozi-ai/bazi](https://github.com/astrozi-ai/bazi) | BaZi · Four Pillars of Destiny · 八字排盘 |
| [astrozi-ai/mingli-ui](https://github.com/astrozi-ai/mingli-ui) | NSH components for 命理 apps: charts, boards and birth input |
| astrozi-ai/ziwei | Zi Wei Dou Shu · 紫微斗数 (later) |
| astrozi-ai/liuyao | Liu Yao · 六爻 (later) |

想看命盘解读？在 [AstroZi](https://astrozi.ai) 排盘即可看到完整分析。
Want a full reading of your chart? Try it on [AstroZi](https://astrozi.ai).

## Development

```sh
bun install
bun run check
```

## Contributing

Please open an issue for questions or suggestions. Pull requests are accepted from collaborators only.

## License

[Apache-2.0](LICENSE) © AstroZi. Package versions already published to npm stay under MIT.
