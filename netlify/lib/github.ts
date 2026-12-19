import { Buffer } from 'node:buffer'
import { buatSlug, type DataKontribusi } from '../../src/lib/aturan-kontribusi'
import type { Resep } from '../../src/types/resep'

export interface KonfigGitHub {
  token: string
  repo: string
  baseBranch: string
}

export class GalatAntreanPenuh extends Error {
  constructor() {
    super('Antrean kontribusi sedang penuh.')
    this.name = 'GalatAntreanPenuh'
  }
}

export class GalatSlugKonflik extends Error {
  constructor() {
    super('Judul resep yang sama sudah terlalu banyak di antrean.')
    this.name = 'GalatSlugKonflik'
  }
}

const MAKS_PR_ANTREAN = 25
const LABEL_KONTRIBUSI = 'kontribusi'

function headerGitHub(token: string, accept = 'application/vnd.github+json') {
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'dapur-celebes-kontribusi',
  }
}

async function fetchGitHub(
  konfig: KonfigGitHub,
  jalur: string,
  opsi: {
    method?: string
    body?: unknown
    accept?: string
    izinkan404?: boolean
  } = {}
): Promise<Response> {
  const url = `https://api.github.com/repos/${konfig.repo}/${jalur}`
  const headers: Record<string, string> = headerGitHub(
    konfig.token,
    opsi.accept
  )
  let bodyStr: string | undefined
  if (opsi.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    bodyStr = JSON.stringify(opsi.body)
  }

  const res = await fetch(url, {
    method: opsi.method ?? 'GET',
    headers,
    body: bodyStr,
  })

  if (opsi.izinkan404 && res.status === 404) {
    return res
  }

  if (!res.ok) {
    const teks = await res.text().catch(() => '')
    throw new Error(
      `GitHub API ${opsi.method ?? 'GET'} ${jalur} gagal (${res.status}): ${teks.slice(0, 300)}`
    )
  }

  return res
}

function bersihkanInlineCode(teks: string): string {
  return teks.replace(/`/g, '').replace(/\r?\n/g, ' ').trim()
}

export async function cekBatasAntrean(konfig: KonfigGitHub): Promise<void> {
  const res = await fetchGitHub(
    konfig,
    `pulls?state=open&per_page=100&base=${encodeURIComponent(konfig.baseBranch)}`
  )
  const daftar = (await res.json()) as Array<{
    labels?: Array<{ name?: string }>
  }>

  const jumlah = daftar.filter(
    (pr) =>
      Array.isArray(pr.labels) &&
      pr.labels.some((lbl) => lbl.name === LABEL_KONTRIBUSI)
  ).length

  if (jumlah >= MAKS_PR_ANTREAN) {
    throw new GalatAntreanPenuh()
  }
}

async function refSudahAda(
  konfig: KonfigGitHub,
  namaBranch: string
): Promise<boolean> {
  const res = await fetchGitHub(
    konfig,
    `git/ref/heads/${encodeURIComponent(namaBranch).replace(/%2F/g, '/')}`,
    { izinkan404: true }
  )
  return res.status !== 404
}

async function cariIdUnik(
  konfig: KonfigGitHub,
  judul: string,
  idTerpakai: Set<string>
): Promise<string> {
  const dasar = buatSlug(judul)

  for (let i = 1; i <= 20; i += 1) {
    const kandidat = i === 1 ? dasar : `${dasar}-${i}`
    if (idTerpakai.has(kandidat)) continue
    const sudahAda = await refSudahAda(konfig, `kontribusi/${kandidat}`)
    if (!sudahAda) return kandidat
  }

  throw new GalatSlugKonflik()
}

async function buatBlob(
  konfig: KonfigGitHub,
  content: string,
  encoding: 'utf-8' | 'base64'
): Promise<string> {
  const res = await fetchGitHub(konfig, 'git/blobs', {
    method: 'POST',
    body: { content, encoding },
  })
  const data = (await res.json()) as { sha: string }
  return data.sha
}

export async function buatPrKontribusi(
  konfig: KonfigGitHub,
  data: DataKontribusi,
  fotoWebp: Buffer | null
): Promise<{ id: string; nomorPr: number }> {
  const baseEnc = encodeURIComponent(konfig.baseBranch)

  const refRes = await fetchGitHub(konfig, `git/ref/heads/${baseEnc}`)
  const refData = (await refRes.json()) as { object: { sha: string } }
  const mainSha = refData.object.sha

  const commitRes = await fetchGitHub(konfig, `git/commits/${mainSha}`)
  const commitData = (await commitRes.json()) as { tree: { sha: string } }
  const baseTreeSha = commitData.tree.sha

  const recipesRes = await fetchGitHub(
    konfig,
    `contents/public/recipes.json?ref=${baseEnc}`,
    { accept: 'application/vnd.github.raw+json' }
  )
  const recipesMentah = (await recipesRes.json()) as unknown
  if (!Array.isArray(recipesMentah)) {
    throw new Error('public/recipes.json di branch utama bukan array.')
  }

  const daftarResep = recipesMentah as Resep[]
  const idTerpakai = new Set(
    daftarResep
      .map((r) => (r && typeof r.id === 'string' ? r.id : ''))
      .filter(Boolean)
  )

  const id = await cariIdUnik(konfig, data.judul, idTerpakai)
  const jalurGambar = fotoWebp ? `/foto/${id}.webp` : null

  const entriBaru: Resep = {
    id,
    judul: data.judul,
    asal: data.asal,
    kategori: data.kategori,
    deskripsi: data.deskripsi,
    gambar: jalurGambar,
    waktuMenit: data.waktuMenit,
    porsi: data.porsi,
    bahan: data.bahan,
    langkah: data.langkah,
    tips: data.tips,
    sumber: data.sumber,
    statusKonten: 'siap',
    kontributor: { nama: data.nama },
  }

  const kontenRecipes = `${JSON.stringify([...daftarResep, entriBaru], null, 2)}\n`
  const recipesBlobSha = await buatBlob(konfig, kontenRecipes, 'utf-8')

  const treeEntries: Array<{
    path: string
    mode: '100644'
    type: 'blob'
    sha: string
  }> = [
    {
      path: 'public/recipes.json',
      mode: '100644',
      type: 'blob',
      sha: recipesBlobSha,
    },
  ]

  if (fotoWebp && jalurGambar) {
    const fotoBlobSha = await buatBlob(
      konfig,
      fotoWebp.toString('base64'),
      'base64'
    )
    treeEntries.push({
      path: `public${jalurGambar}`,
      mode: '100644',
      type: 'blob',
      sha: fotoBlobSha,
    })
  }

  const treeRes = await fetchGitHub(konfig, 'git/trees', {
    method: 'POST',
    body: {
      base_tree: baseTreeSha,
      tree: treeEntries,
    },
  })
  const treeData = (await treeRes.json()) as { sha: string }

  const newCommitRes = await fetchGitHub(konfig, 'git/commits', {
    method: 'POST',
    body: {
      message: `kontribusi: tambah resep "${data.judul}"`,
      tree: treeData.sha,
      parents: [mainSha],
    },
  })
  const newCommitData = (await newCommitRes.json()) as { sha: string }

  const namaBranch = `kontribusi/${id}`
  await fetchGitHub(konfig, 'git/refs', {
    method: 'POST',
    body: {
      ref: `refs/heads/${namaBranch}`,
      sha: newCommitData.sha,
    },
  })

  const judulAman = bersihkanInlineCode(data.judul)
  const namaAman = bersihkanInlineCode(data.nama)
  const bodyPr = [
    '## Kontribusi Resep Baru',
    '',
    `- **Judul:** \`${judulAman}\``,
    `- **Kontributor:** \`${namaAman}\``,
    `- **ID resep:** \`${id}\``,
    `- **Foto:** ${jalurGambar ? 'Ya (WebP terkompresi)' : 'Tidak ada'}`,
    '',
    '### Daftar Periksa Admin',
    '- [ ] Periksa isi resep di diff `public/recipes.json` (bahan, langkah, ejaan, dan tidak ada spam)',
    '- [ ] Periksa foto dan kepatutan hak cipta (jika ada)',
    '- [ ] Buka tautan **Deploy Preview** Netlify untuk melihat tampilan resep',
    '- [ ] **Setujui (ACC):** klik **Merge pull request** — situs akan terbit otomatis',
    '- [ ] **Tolak:** klik **Close pull request** lalu hapus branch ini',
    '',
    `<!-- kontribusi-id: ${id} -->`,
  ].join('\n')

  const prRes = await fetchGitHub(konfig, 'pulls', {
    method: 'POST',
    body: {
      title: `Kontribusi resep: ${data.judul}`,
      head: namaBranch,
      base: konfig.baseBranch,
      body: bodyPr,
    },
  })
  const prData = (await prRes.json()) as { number: number }

  try {
    await fetchGitHub(konfig, `issues/${prData.number}/labels`, {
      method: 'POST',
      body: { labels: [LABEL_KONTRIBUSI] },
    })
  } catch (err) {
    console.error('[kirim-resep] Gagal menambahkan label kontribusi:', err)
  }

  return { id, nomorPr: prData.number }
}
