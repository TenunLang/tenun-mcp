# tenun-mcp

MCP server untuk bahasa **Tenun** & template **Batik**. Memberi Claude Code (atau agen LLM lain) akses ke dokumentasi Tenun, sehingga mudah membangun aplikasi dengan Tenun. Sumber dokumen: repo [web-docs](https://github.com/TenunLang/web-docs).

## Tools

- `tenun_daftar_dokumen` — daftar semua dokumen (bahasa, builtin, tiap modul).
- `tenun_dokumen(nama)` — ambil isi satu dokumen markdown (mis. `bahasa`, `builtin`, `web`, `orm`, `tampilan`, `contoh-toko`).
- `tenun_cari(kueri)` — cari kata kunci di seluruh dokumentasi.

## Pasang di Claude Code

Cara cepat (tanpa clone, butuh Node 18+):

```
claude mcp add tenun -- npx -y github:TenunLang/tenun-mcp
```

Atau dari lokal:

```
git clone https://github.com/TenunLang/tenun-mcp
cd tenun-mcp && npm install
claude mcp add tenun -- node /path/ke/tenun-mcp/index.js
```

Atau lewat file konfigurasi MCP (`.mcp.json` di proyek, atau config Claude Desktop):

```json
{
  "mcpServers": {
    "tenun": {
      "command": "node",
      "args": ["/path/ke/tenun-mcp/index.js"]
    }
  }
}
```

## Sumber dokumen

Default mengambil markdown dari GitHub raw `TenunLang/web-docs`. Untuk memakai server web-docs lokal:

```
TENUN_DOCS_BASE=http://localhost:8080 node index.js
```

## Pakai

Setelah terpasang, minta Claude Code: "buatkan REST API dengan Tenun" atau "pakai modul orm Tenun". Claude akan memanggil tool ini untuk membaca dokumentasi yang relevan lalu menulis kode Tenun yang benar.

## Lisensi

MIT.
