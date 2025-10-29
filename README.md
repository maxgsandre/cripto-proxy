# cripto-proxy (Binance Proxy Local)

Proxy local para chamadas assinadas (SIGNED) da Binance. Ideal para usar com Vercel sem expor suas chaves.

## Requisitos
- Node.js 18+
- cloudflared (Cloudflare Tunnel) opcional para exposição pública

## Setup
```bash
cd C:/Projects/cripto-proxy
cp .env.example .env
# edite .env e preencha BINANCE_API_KEY e BINANCE_API_SECRET
npm install
npm start
```

## Endpoints
- `GET /health` → status
- `GET /time` → forward para Binance /api/v3/time
- `GET /account` → chamada SIGNED para /api/v3/account

## Segurança
- CORS restrito via `ALLOWED_ORIGINS`
- Rate limit 60 req/min
- Header opcional `x-proxy-auth` validado por `PROXY_AUTH_TOKEN`

## Cloudflare Tunnel
```bash
cloudflared tunnel login
cloudflared tunnel create binance-local
cloudflared tunnel route dns binance-local <subdominio>.trycloudflare.com
cloudflared tunnel run binance-local
```

## Teste rápido
```bash
curl "http://localhost:3000/health"
curl "http://localhost:3000/time"
# autenticado (se PROXY_AUTH_TOKEN setado)
curl "http://localhost:3000/account" -H "x-proxy-auth: <token>"
```

> Dica: gere um token simples
```bash
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```
