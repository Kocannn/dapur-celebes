import { Buffer } from 'node:buffer'
import {
  bolehDimodifikasiPengunjung,
  buatSlug,
  type DataEditKontribusi,
  type DataHapusKontribusi,
  type DataKontribusi,
} from '../../src/lib/aturan-kontribusi'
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
    super('Permintaan serupa sudah terlalu banyak di antrean.')
    this.name = 'GalatSlugKonflik'
  }
}

export class GalatResepTidakDitemukan extends Error {
  constructor() {
    super('Resep yang dimaksud tidak ditemukan.')
    this.name = 'GalatResepTidakDitemukan'
  }
}

export class GalatResepTerkunci extends Error {
  constructor() {
    super('Resep bawaan ebook dikunci dan tidak dapat diubah atau dihapus.')
    this.name = 'GalatResepTerkunci'
  }
}

export class GalatTidakAdaPerubahan extends Error {
  constructor() {
    super('Belum ada perubahan pada isi resep.')
    this.name = 'GalatTidakAdaPerubahan'
  }
}

const MAKS_PR_ANTREAN = 25
const LABEL_KONTRIBUSI = 'kontribusi'
const REGEX_GAMBAR_KONTRIBUSI = /^\/foto\/[a-z0-9-]+\.(webp|jpg|jpeg|png)$/i

interface EntriTreeGitHub {
  path: string
  mode: '100644'
  type: 'blob'
  sha: string | null
}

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
    head?: { ref?: string }
  }>

  const jumlah = daftar.filter((pr) => {
    const berlabel =
      Array.isArray(pr.labels) &&
      pr.labels.some((lbl) => lbl.name === LABEL_KONTRIBUSI)
    const branchKontribusi =
      typeof pr.head?.ref === 'string' && pr.head.ref.startsWith('kontribusi/')
    return berlabel || branchKontribusi
  }).length

  if (jumlah >= MAKS_PR_ANTREAN) {
    throw new GalatAntreanPenuh()
  }
}

function adalahGambarKontribusi(gambar: unknown): gambar is string {
  return typeof gambar === 'string' && REGEX_GAMBAR_KONTRIBUSI.test(gambar)
}

function encodePath(jalur: string): string {
  return encodeURIComponent(jalur).replace(/%2F/g, '/')
}

async function fileAdaDiBranch(
  konfig: KonfigGitHub,
  pathRepo: string,
  branch: string
): Promise<boolean> {
  const res = await fetchGitHub(
    konfig,
    `contents/${encodePath(pathRepo)}?ref=${encodeURIComponent(branch)}`,
    { izinkan404: true }
  )
  return res.status === 200
}

async function cariBranchUnik(
  konfig: KonfigGitHub,
  awalanBranch: string,
  maksPercobaan: number
): Promise<string> {
  for (let i = 1; i <= maksPercobaan; i += 1) {
    const kandidat = i === 1 ? awalanBranch : `${awalanBranch}-${i}`
    const sudahAda = await refSudahAda(konfig, kandidat)
    if (!sudahAda) return kandidat
  }
  throw new GalatSlugKonflik()
}

async function ambilKeadaanUtama(konfig: KonfigGitHub): Promise<{
  mainSha: string
  baseTreeSha: string
  daftarResep: Resep[]
}> {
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

  return {
    mainSha,
    baseTreeSha,
    daftarResep: recipesMentah as Resep[],
  }
}

async function terbitkanPrDariTree(
  konfig: KonfigGitHub,
  opsi: {
    mainSha: string
    baseTreeSha: string
    treeEntries: EntriTreeGitHub[]
    pesanCommit: string
    namaBranch: string
    judulPr: string
    bodyPr: string
  }
): Promise<number> {
  const treeRes = await fetchGitHub(konfig, 'git/trees', {
    method: 'POST',
    body: {
      base_tree: opsi.baseTreeSha,
      tree: opsi.treeEntries,
    },
  })
  const treeData = (await treeRes.json()) as { sha: string }

  const newCommitRes = await fetchGitHub(konfig, 'git/commits', {
    method: 'POST',
    body: {
      message: opsi.pesanCommit,
      tree: treeData.sha,
      parents: [opsi.mainSha],
    },
  })
  const newCommitData = (await newCommitRes.json()) as { sha: string }

  await fetchGitHub(konfig, 'git/refs', {
    method: 'POST',
    body: {
      ref: `refs/heads/${opsi.namaBranch}`,
      sha: newCommitData.sha,
    },
  })

  const prRes = await fetchGitHub(konfig, 'pulls', {
    method: 'POST',
    body: {
      title: opsi.judulPr,
      head: opsi.namaBranch,
      base: konfig.baseBranch,
      body: opsi.bodyPr,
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

  return prData.number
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
    '<!-- kontribusi-aksi: tambah -->',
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

export async function buatPrEditKontribusi(
  konfig: KonfigGitHub,
  data: DataEditKontribusi,
  fotoWebp: Buffer | null
): Promise<{ id: string; nomorPr: number }> {
  const { mainSha, baseTreeSha, daftarResep } = await ambilKeadaanUtama(konfig)

  const indeks = daftarResep.findIndex((r) => r && r.id === data.id)
  if (indeks === -1) {
    throw new GalatResepTidakDitemukan()
  }

  const entriLama = daftarResep[indeks]
  if (!bolehDimodifikasiPengunjung(entriLama)) {
    throw new GalatResepTerkunci()
  }

  let gambarBaru: string | null = entriLama.gambar
  if (data.modeFoto === 'hapus') {
    gambarBaru = null
  } else if (data.modeFoto === 'ganti') {
    if (!fotoWebp) {
      throw new Error('Foto baru wajib tersedia saat modeFoto adalah ganti.')
    }
    gambarBaru = `/foto/${entriLama.id}.webp`
  }

  const entriBaru: Resep = {
    id: entriLama.id,
    judul: data.judul,
    asal: data.asal,
    kategori: data.kategori,
    deskripsi: data.deskripsi,
    gambar: gambarBaru,
    waktuMenit: data.waktuMenit,
    porsi: data.porsi,
    bahan: data.bahan,
    langkah: data.langkah,
    tips: data.tips,
    sumber: data.sumber,
    statusKonten: 'siap',
    kontributor: { nama: data.nama },
  }

  if (
    JSON.stringify(entriBaru) === JSON.stringify(entriLama) &&
    data.modeFoto !== 'ganti'
  ) {
    throw new GalatTidakAdaPerubahan()
  }

  const daftarBaru = daftarResep.map((item, i) =>
    i === indeks ? entriBaru : item
  )
  const kontenRecipes = `${JSON.stringify(daftarBaru, null, 2)}\n`
  const recipesBlobSha = await buatBlob(konfig, kontenRecipes, 'utf-8')

  const treeEntries: EntriTreeGitHub[] = [
    {
      path: 'public/recipes.json',
      mode: '100644',
      type: 'blob',
      sha: recipesBlobSha,
    },
  ]

  if (data.modeFoto === 'ganti' && fotoWebp && gambarBaru) {
    const fotoBlobSha = await buatBlob(
      konfig,
      fotoWebp.toString('base64'),
      'base64'
    )
    treeEntries.push({
      path: `public${gambarBaru}`,
      mode: '100644',
      type: 'blob',
      sha: fotoBlobSha,
    })

    if (
      adalahGambarKontribusi(entriLama.gambar) &&
      entriLama.gambar !== gambarBaru
    ) {
      const pathLama = `public${entriLama.gambar}`
      if (await fileAdaDiBranch(konfig, pathLama, konfig.baseBranch)) {
        treeEntries.push({
          path: pathLama,
          mode: '100644',
          type: 'blob',
          sha: null,
        })
      }
    }
  } else if (
    data.modeFoto === 'hapus' &&
    adalahGambarKontribusi(entriLama.gambar)
  ) {
    const pathLama = `public${entriLama.gambar}`
    if (await fileAdaDiBranch(konfig, pathLama, konfig.baseBranch)) {
      treeEntries.push({
        path: pathLama,
        mode: '100644',
        type: 'blob',
        sha: null,
      })
    }
  }

  const namaBranch = await cariBranchUnik(
    konfig,
    `kontribusi/edit-${entriLama.id}`,
    10
  )

  const judulAman = bersihkanInlineCode(entriBaru.judul)
  const namaAman = bersihkanInlineCode(data.nama)
  const namaLamaAman = bersihkanInlineCode(entriLama.kontributor?.nama ?? '-')
  const alasanAman = bersihkanInlineCode(data.alasan)
  const keteranganFoto =
    data.modeFoto === 'ganti'
      ? 'Diganti foto baru (WebP terkompresi)'
      : data.modeFoto === 'hapus'
        ? 'Foto dihapus'
        : 'Tetap menggunakan foto sebelumnya'

  const bodyPr = [
    '## Usulan Edit Resep Kontributor',
    '',
    `- **ID resep:** \`${entriLama.id}\``,
    `- **Judul:** \`${judulAman}\``,
    `- **Nama kontributor sebelumnya:** \`${namaLamaAman}\``,
    `- **Pengaju perubahan:** \`${namaAman}\``,
    `- **Foto:** ${keteranganFoto}`,
    `- **Alasan perubahan:** \`${alasanAman}\``,
    '',
    '### Daftar Periksa Admin',
    '- [ ] Bandingkan diff `public/recipes.json` dan pastikan perubahan wajar & tidak merusak resep',
    '- [ ] Periksa foto baru bila diganti',
    '- [ ] Buka tautan **Deploy Preview** Netlify untuk mengecek tampilan',
    '- [ ] **Setujui (ACC):** klik **Merge pull request** — situs akan diperbarui otomatis',
    '- [ ] **Tolak:** klik **Close pull request** lalu hapus branch ini',
    '',
    '<!-- kontribusi-aksi: edit -->',
    `<!-- kontribusi-id: ${entriLama.id} -->`,
  ].join('\n')

  const nomorPr = await terbitkanPrDariTree(konfig, {
    mainSha,
    baseTreeSha,
    treeEntries,
    pesanCommit: `kontribusi: edit resep "${entriBaru.judul}" (${entriLama.id})`,
    namaBranch,
    judulPr: `Edit resep: ${entriBaru.judul}`,
    bodyPr,
  })

  return { id: entriLama.id, nomorPr }
}

export async function buatPrHapusKontribusi(
  konfig: KonfigGitHub,
  data: DataHapusKontribusi
): Promise<{ id: string; nomorPr: number }> {
  const { mainSha, baseTreeSha, daftarResep } = await ambilKeadaanUtama(konfig)

  const entriLama = daftarResep.find((r) => r && r.id === data.id)
  if (!entriLama) {
    throw new GalatResepTidakDitemukan()
  }

  if (!bolehDimodifikasiPengunjung(entriLama)) {
    throw new GalatResepTerkunci()
  }

  const daftarBaru = daftarResep.filter((r) => r && r.id !== entriLama.id)
  const kontenRecipes = `${JSON.stringify(daftarBaru, null, 2)}\n`
  const recipesBlobSha = await buatBlob(konfig, kontenRecipes, 'utf-8')

  const treeEntries: EntriTreeGitHub[] = [
    {
      path: 'public/recipes.json',
      mode: '100644',
      type: 'blob',
      sha: recipesBlobSha,
    },
  ]

  if (adalahGambarKontribusi(entriLama.gambar)) {
    const pathLama = `public${entriLama.gambar}`
    if (await fileAdaDiBranch(konfig, pathLama, konfig.baseBranch)) {
      treeEntries.push({
        path: pathLama,
        mode: '100644',
        type: 'blob',
        sha: null,
      })
    }
  }

  const namaBranch = await cariBranchUnik(
    konfig,
    `kontribusi/hapus-${entriLama.id}`,
    5
  )

  const judulAman = bersihkanInlineCode(entriLama.judul)
  const namaAman = bersihkanInlineCode(data.nama)
  const namaAsliAman = bersihkanInlineCode(entriLama.kontributor?.nama ?? '-')
  const alasanAman = bersihkanInlineCode(data.alasan)

  const bodyPr = [
    '## Pengajuan Hapus Resep Kontributor',
    '',
    `- **ID resep:** \`${entriLama.id}\``,
    `- **Judul resep:** \`${judulAman}\``,
    `- **Kontributor asli:** \`${namaAsliAman}\``,
    `- **Pengaju penghapusan:** \`${namaAman}\``,
    `- **Alasan penghapusan:** \`${alasanAman}\``,
    '',
    '### Daftar Periksa Admin',
    '- [ ] Pastikan alasan penghapusan sah dan bukan penyalahgunaan pihak lain',
    '- [ ] Periksa diff `public/recipes.json` (dan penghapusan foto terkait bila ada)',
    '- [ ] **Setujui (ACC):** klik **Merge pull request** untuk menghapus resep dari situs',
    '- [ ] **Tolak:** klik **Close pull request** lalu hapus branch ini',
    '',
    '<!-- kontribusi-aksi: hapus -->',
    `<!-- kontribusi-id: ${entriLama.id} -->`,
  ].join('\n')

  const nomorPr = await terbitkanPrDariTree(konfig, {
    mainSha,
    baseTreeSha,
    treeEntries,
    pesanCommit: `kontribusi: hapus resep "${entriLama.judul}" (${entriLama.id})`,
    namaBranch,
    judulPr: `Hapus resep: ${entriLama.judul}`,
    bodyPr,
  })

  return { id: entriLama.id, nomorPr }
}
