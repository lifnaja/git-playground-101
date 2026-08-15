# Git 101 Workshop

เว็บ interactive สอน Git แบบเห็นภาพ ภาษาไทย สำหรับ beginner — จำลองการทำงานของ Git แบบกดเล่นได้ทีละสเต็ป

## Live Demo

Deploy ด้วย GitHub Pages:

**https://lifnaja.github.io/git-playground-101/**

ติดตั้งและรัน local ด้วย Vite:

```bash
npm install
npm run dev
```

ตรวจ production build:

```bash
npm run build
npm run preview
```

รัน tests ของ simulation models:

```bash
npm test
```

## เว็บ interactive (React + Vite)

เครื่องมือจำลองการทำงานของ Git แบบกดเล่นได้ทีละสเต็ป มี 3 หน้า:

1. **Basic Flow (Push/Commit)** — จำลอง lifecycle ของไฟล์: Working Directory → Staging → Local Repo → GitHub (`add` → `commit` → `push`)
2. **Collaboration (Clone/Push/Pull)** — จำลองการทำงานร่วมกัน 2 คน (User A ↔ User B) ผ่าน GitHub เป็นตัวกลาง: `init` → `push` → `clone` → `pull` เห็นภาพว่างานไหลระหว่างเครื่องยังไง
3. **Git Flow (Branch & Merge)** — จำลองการแตก `feature/login` และ `feature/payment` จาก `develop` → merge กลับ `develop` → release ขึ้น `main`

## โครงสร้างโปรเจกต์

```
index.html            Vite entrypoint
src/
  main.jsx            React root
  App.jsx             React shell และ tab navigation
  index.css           Tailwind build styles + graph animations
  pages/
    BasicPage.jsx           หน้า Basic Flow
    CollaborationPage.jsx   หน้า Collaboration
    GitFlowPage.jsx         หน้า Git Flow
  domain/            pure simulation models + tests (vitest)
    basic.js / basic.test.js
    collab.js / collab.test.js
    gitflow.js / gitflow.test.js
.github/workflows/
  deploy.yml         GitHub Actions: install → test → build → deploy dist/
```

## Deploy (GitHub Pages)

Deploy อัตโนมัติผ่าน GitHub Actions ทุกครั้งที่ push เข้า `main`

ตั้งค่าครั้งเดียว: repo → **Settings → Pages → Source: `GitHub Actions`**

Workflow จะ run tests, build แล้ว publish เฉพาะ `dist/`
