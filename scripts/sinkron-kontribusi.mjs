const token = process.env.GITHUB_TOKEN?.trim()
const repo = process.env.GITHUB_REPOSITORY?.trim()
const baseBranchEnv = process.env.GITHUB_BASE_BRANCH?.trim() || ''

if (!token || !repo) {
  console.error('GITHUB_TOKEN dan GITHUB_REPOSITORY wajib tersedia.')
  process.exit(1)
}

const REGEX_PENANDA_ID = /<!--\s*kontribusi-id:\s*([a-z0-9-]+)\s*-->/
const REGEX_PENANDA_AKSI =
  /<!--\s*kontribusi-aksi:\s*(tambah|edit|hapus)\s*-->/
const REGEX_GAMBAR_KONTRIBUSI = /^\/foto\/[a-z0-9-]+\.(webp|jpg|jpeg|png)$/i

function headerGitHub(accept = 'application/vnd.github+json') {
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'dapur-celebes-sinkron',
  }
}

async function fetchGitHub(
  jalur,
  { method = 'GET', body, accept, izinkan404 = false } = {}
) {
  const url = jalur
    ? `https://api.github.com/repos/${repo}/${jalur}`
    : `https://api.github.com/repos/${repo}`
  const headers = headerGitHub(accept)
  let bodyStr
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    bodyStr = JSON.stringify(body)
  }

  const res = await fetch(url, { method, headers, body: bodyStr })
  if (izinkan404 && res.status === 404) {
    return res
  }
  if (!res.ok) {
    const teks = await res.text().catch(() => '')
    throw new Error(
      `GitHub API ${method} ${jalur} gagal (${res.status}): ${teks.slice(0, 300)}`
    )
  }
  return res
}

function encodeRef(ref) {
  return encodeURIComponent(ref).replace(/%2F/g, '/')
}

function adalahGambarKontribusi(gambar) {
  return typeof gambar === 'string' && REGEX_GAMBAR_KONTRIBUSI.test(gambar)
}

async function ambilMetaFileDiRef(pathFile, ref) {
  const res = await fetchGitHub(
    `contents/${encodeRef(pathFile)}?ref=${encodeURIComponent(ref)}`,
    { izinkan404: true }
  )
  if (res.status === 404) return null
  return res.json()
}

async function tentukanBaseBranch() {
  if (baseBranchEnv) return baseBranchEnv
  const res = await fetchGitHub('')
  const info = await res.json()
  return typeof info.default_branch === 'string' && info.default_branch.trim()
    ? info.default_branch.trim()
    : 'master'
}

async function main() {
  const baseBranch = await tentukanBaseBranch()
  console.log(`Menggunakan branch utama: ${baseBranch}`)
  const baseEnc = encodeRef(baseBranch)

  const mainRefRes = await fetchGitHub(`git/ref/heads/${baseEnc}`)
  const mainRef = await mainRefRes.json()
  const mainSha = mainRef.object.sha

  const mainCommitRes = await fetchGitHub(`git/commits/${mainSha}`)
  const mainCommit = await mainCommitRes.json()
  const mainTreeSha = mainCommit.tree.sha

  const mainRecipesRes = await fetchGitHub(
    `contents/public/recipes.json?ref=${baseEnc}`,
    { accept: 'application/vnd.github.raw+json' }
  )
  const mainRecipes = await mainRecipesRes.json()
  if (!Array.isArray(mainRecipes)) {
    throw new Error('public/recipes.json di branch utama bukan array.')
  }
  const idDiMain = new Set(
    mainRecipes
      .map((r) => (r && typeof r.id === 'string' ? r.id : ''))
      .filter(Boolean)
  )

  const pullsRes = await fetchGitHub(
    `pulls?state=open&per_page=100&base=${encodeURIComponent(baseBranch)}`
  )
  const pulls = await pullsRes.json()

  const prKontribusi = pulls.filter((pr) => {
    const berlabel =
      Array.isArray(pr.labels) &&
      pr.labels.some((lbl) => lbl.name === 'kontribusi')
    const punyaPenanda =
      typeof pr.body === 'string' && REGEX_PENANDA_ID.test(pr.body)
    const repoSama = pr.head?.repo?.full_name === repo
    const branchValid =
      typeof pr.head?.ref === 'string' && pr.head.ref.startsWith('kontribusi/')
    return repoSama && branchValid && (berlabel || punyaPenanda)
  })

  console.log(`Ditemukan ${prKontribusi.length} PR kontribusi terbuka.`)

  for (const pr of prKontribusi) {
    const headRef = pr.head.ref
    const headSha = pr.head.sha
    try {
      const bodyStr = typeof pr.body === 'string' ? pr.body : ''
      const cocokId = bodyStr.match(REGEX_PENANDA_ID)
      if (!cocokId) {
        console.warn(
          `PR #${pr.number}: penanda kontribusi-id tidak ditemukan, dilewati.`
        )
        continue
      }
      const id = cocokId[1]
      const cocokAksi = bodyStr.match(REGEX_PENANDA_AKSI)
      const aksi = cocokAksi ? cocokAksi[1] : 'tambah'

      const compareRes = await fetchGitHub(`compare/${mainSha}...${headSha}`)
      const compare = await compareRes.json()
      if (compare.behind_by === 0) {
        console.log(`PR #${pr.number} (${aksi} ${id}): sudah mutakhir, dilewati.`)
        continue
      }

      let recipesBaru = null
      const treeEntries = []

      if (aksi === 'tambah') {
        if (idDiMain.has(id)) {
          console.log(
            `PR #${pr.number} (${id}): sudah ada di ${baseBranch}, dilewati.`
          )
          continue
        }

        const headRecipesRes = await fetchGitHub(
          `contents/public/recipes.json?ref=${headSha}`,
          { accept: 'application/vnd.github.raw+json' }
        )
        const headRecipes = await headRecipesRes.json()
        if (!Array.isArray(headRecipes)) {
          console.warn(
            `PR #${pr.number} (${id}): recipes.json bukan array, dilewati.`
          )
          continue
        }

        const entri = headRecipes.find((r) => r && r.id === id)
        if (!entri) {
          console.warn(
            `PR #${pr.number} (${id}): entri tidak ditemukan di head, dilewati.`
          )
          continue
        }

        recipesBaru = [...mainRecipes, entri]

        if (adalahGambarKontribusi(entri.gambar)) {
          const pathGambar = `public${entri.gambar}`
          const meta = await ambilMetaFileDiRef(pathGambar, headSha)
          if (meta && typeof meta.sha === 'string') {
            treeEntries.push({
              path: pathGambar,
              mode: '100644',
              type: 'blob',
              sha: meta.sha,
            })
          }
        }
      } else if (aksi === 'edit') {
        if (!idDiMain.has(id)) {
          console.log(
            `PR #${pr.number} (edit ${id}): resep sudah tidak ada di ${baseBranch}, dilewati.`
          )
          continue
        }

        const headRecipesRes = await fetchGitHub(
          `contents/public/recipes.json?ref=${headSha}`,
          { accept: 'application/vnd.github.raw+json' }
        )
        const headRecipes = await headRecipesRes.json()
        if (!Array.isArray(headRecipes)) {
          console.warn(
            `PR #${pr.number} (edit ${id}): recipes.json bukan array, dilewati.`
          )
          continue
        }

        const entriHead = headRecipes.find((r) => r && r.id === id)
        const entriMain = mainRecipes.find((r) => r && r.id === id)
        if (!entriHead || !entriMain) {
          console.warn(
            `PR #${pr.number} (edit ${id}): entri tidak ditemukan, dilewati.`
          )
          continue
        }

        recipesBaru = mainRecipes.map((r) => (r && r.id === id ? entriHead : r))

        if (adalahGambarKontribusi(entriHead.gambar)) {
          const pathBaru = `public${entriHead.gambar}`
          const metaHead = await ambilMetaFileDiRef(pathBaru, headSha)
          if (metaHead && typeof metaHead.sha === 'string') {
            treeEntries.push({
              path: pathBaru,
              mode: '100644',
              type: 'blob',
              sha: metaHead.sha,
            })
          }
        }

        if (
          adalahGambarKontribusi(entriMain.gambar) &&
          entriMain.gambar !== entriHead.gambar
        ) {
          const pathLama = `public${entriMain.gambar}`
          const [metaMain, metaHeadLama] = await Promise.all([
            ambilMetaFileDiRef(pathLama, mainSha),
            ambilMetaFileDiRef(pathLama, headSha),
          ])
          if (metaMain && !metaHeadLama) {
            treeEntries.push({
              path: pathLama,
              mode: '100644',
              type: 'blob',
              sha: null,
            })
          }
        }
      } else if (aksi === 'hapus') {
        if (!idDiMain.has(id)) {
          console.log(
            `PR #${pr.number} (hapus ${id}): resep sudah terhapus di ${baseBranch}, dilewati.`
          )
          continue
        }

        const entriMain = mainRecipes.find((r) => r && r.id === id)
        recipesBaru = mainRecipes.filter((r) => r && r.id !== id)

        if (entriMain && adalahGambarKontribusi(entriMain.gambar)) {
          const pathLama = `public${entriMain.gambar}`
          const metaMain = await ambilMetaFileDiRef(pathLama, mainSha)
          if (metaMain) {
            treeEntries.push({
              path: pathLama,
              mode: '100644',
              type: 'blob',
              sha: null,
            })
          }
        }
      }

      if (!recipesBaru) continue

      const kontenBaru = `${JSON.stringify(recipesBaru, null, 2)}\n`
      const blobRes = await fetchGitHub('git/blobs', {
        method: 'POST',
        body: { content: kontenBaru, encoding: 'utf-8' },
      })
      const blobData = await blobRes.json()

      treeEntries.unshift({
        path: 'public/recipes.json',
        mode: '100644',
        type: 'blob',
        sha: blobData.sha,
      })

      const treeRes = await fetchGitHub('git/trees', {
        method: 'POST',
        body: {
          base_tree: mainTreeSha,
          tree: treeEntries,
        },
      })
      const treeData = await treeRes.json()

      const commitRes = await fetchGitHub('git/commits', {
        method: 'POST',
        body: {
          message: `sinkron kontribusi ${aksi} ${id} dengan ${baseBranch}`,
          tree: treeData.sha,
          parents: [headSha, mainSha],
        },
      })
      const commitData = await commitRes.json()

      await fetchGitHub(`git/refs/heads/${encodeRef(headRef)}`, {
        method: 'PATCH',
        body: {
          sha: commitData.sha,
          force: false,
        },
      })

      console.log(`PR #${pr.number} (${aksi} ${id}): berhasil disinkronkan.`)
    } catch (err) {
      console.error(`PR #${pr.number} (${headRef}): gagal disinkronkan:`, err)
    }
  }
}

main().catch((err) => {
  console.error('Sinkronisasi gagal:', err)
  process.exit(1)
})
