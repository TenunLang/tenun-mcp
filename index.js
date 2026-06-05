#!/usr/bin/env node
// MCP server untuk bahasa Tenun & template Batik.
// Menyediakan dokumentasi (dari repo web-docs) ke Claude Code / agen LLM
// agar mudah membangun aplikasi dengan Tenun.
//
// Sumber dokumen (urutan): env TENUN_DOCS_BASE (mis. http://localhost:8080),
// lalu default GitHub raw web-docs.

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const RAW = "https://raw.githubusercontent.com/TenunLang/web-docs/main/content";
const SERVER = process.env.TENUN_DOCS_BASE || ""; // mis. http://localhost:8080

// URL isi dokumen markdown.
function docUrl(nama) {
  const n = nama.replace(/\.md$/, "");
  return SERVER ? `${SERVER}/${n}` : `${RAW}/${n}.md`;
}
function daftarUrl() {
  return SERVER ? `${SERVER}/daftar` : `${RAW}/daftar.json`;
}

async function ambil(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} untuk ${url}`);
  return await r.text();
}

async function daftarDokumen() {
  try {
    const txt = await ambil(daftarUrl());
    const data = JSON.parse(txt);
    // SERVER /daftar = ["index",...]; RAW daftar.json = [{nama,judul}]
    if (Array.isArray(data) && typeof data[0] === "string") {
      return data.map((nama) => ({ nama, judul: "" }));
    }
    return data;
  } catch {
    return [
      "index", "bahasa", "grammar", "builtin", "web", "rute", "tampilan",
      "json", "websocket", "socketio", "orm", "mysql", "postgres", "redis",
      "auth", "sesi", "mail", "contoh-toko",
    ].map((nama) => ({ nama, judul: "" }));
  }
}

const server = new Server(
  { name: "tenun-mcp", version: "0.1.0" },
  { capabilities: { tools: {} } }
);

const TOOLS = [
  {
    name: "tenun_daftar_dokumen",
    description:
      "Daftar semua dokumen Tenun yang tersedia (bahasa, builtin, dan tiap modul). Panggil ini dulu untuk tahu topik apa saja yang bisa dibaca.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "tenun_dokumen",
    description:
      "Ambil isi satu dokumen Tenun (markdown) berdasarkan nama, mis. 'bahasa', 'builtin', 'web', 'orm', 'tampilan', 'contoh-toko'. Gunakan untuk belajar sintaks/modul saat membangun aplikasi Tenun.",
    inputSchema: {
      type: "object",
      properties: { nama: { type: "string", description: "Nama dokumen (lihat tenun_daftar_dokumen)" } },
      required: ["nama"],
      additionalProperties: false,
    },
  },
  {
    name: "tenun_cari",
    description:
      "Cari kata kunci di seluruh dokumentasi Tenun. Mengembalikan baris yang cocok beserta nama dokumennya. Berguna untuk menemukan fungsi/fitur tertentu.",
    inputSchema: {
      type: "object",
      properties: { kueri: { type: "string", description: "Kata kunci pencarian" } },
      required: ["kueri"],
      additionalProperties: false,
    },
  },
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name === "tenun_daftar_dokumen") {
      const d = await daftarDokumen();
      const teks = d.map((x) => `- ${x.nama}${x.judul ? " — " + x.judul : ""}`).join("\n");
      return { content: [{ type: "text", text: "Dokumen Tenun:\n" + teks }] };
    }
    if (name === "tenun_dokumen") {
      const md = await ambil(docUrl(args.nama));
      return { content: [{ type: "text", text: md }] };
    }
    if (name === "tenun_cari") {
      const q = (args.kueri || "").toLowerCase();
      const d = await daftarDokumen();
      const hasil = [];
      for (const { nama } of d) {
        let md;
        try { md = await ambil(docUrl(nama)); } catch { continue; }
        md.split("\n").forEach((baris, i) => {
          if (baris.toLowerCase().includes(q)) hasil.push(`${nama}:${i + 1}: ${baris.trim()}`);
        });
      }
      const out = hasil.length ? hasil.slice(0, 80).join("\n") : "Tidak ada hasil.";
      return { content: [{ type: "text", text: out }] };
    }
    return { content: [{ type: "text", text: "Tool tidak dikenal: " + name }], isError: true };
  } catch (e) {
    return { content: [{ type: "text", text: "Error: " + e.message }], isError: true };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("tenun-mcp siap (sumber: " + (SERVER || RAW) + ")");
