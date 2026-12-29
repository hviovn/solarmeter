# solarmeter

Cloudflare Worker and D1-based solar telemetry collector. The Worker and database
migrations are prepared, but have not been deployed because no Cloudflare account
is currently configured.

## Worker setup (when Cloudflare is available)

```bash
cd worker
npm install
wrangler d1 create solarmeter-db
```

Put the generated database ID in `worker/wrangler.toml`, then apply migrations and
deploy:

```bash
npm run d1:migrate
wrangler secret put MASTER_PHRASE
npm run deploy
```

Local development also requires Wrangler and a local D1 database:

```bash
npm run d1:migrate:local
npm run dev
```

## API

- `POST /api/register` — bootstrap a station and receive a per-device bearer token
- `POST /api/data` — submit telemetry with `Authorization: Bearer <device_token>`
- `GET /api/stations` — list registered stations
- `GET /api/history?station_id=<id>&days=<days>` — retrieve historical measurements

## Related repositories

- [aisvn-data/solarpower](https://github.com/aisvn-data/solarpower) Some tinkering and documenting of early steps in May 2020
- [kreier/solarmeter](https://github.com/kreier/solarmeter) Software repository for the 4 collectors of data 2020-2021
- [aisvn-data/solardata](https://github.com/aisvn-data/solardata) Analyze, clean and display collected solar data.
- [kreier/solar](https://github.com/kreier/solar) Endpoint for different measuring stations and point to visualize historic solar data back to 2020, and temperature data back to 2015 in Hofkoh
