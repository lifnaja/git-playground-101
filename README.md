# Git 101 Workshop

ชุดสอน Git 1 ชั่วโมง ภาษาไทย สำหรับ beginner โดยใช้ VS Code UI ทั้งหมด ไม่ใช้ CLI

## Live Demo

เว็บ interactive สำหรับสอน Git แบบเห็นภาพ (deploy ด้วย GitHub Pages):

**https://lifnaja.github.io/git-101/**

ติดตั้งและรัน local ด้วย Vite:

```bash
npm install
npm run dev
```

สำหรับตรวจ production build:

```bash
npm run build
npm run preview
```

## เว็บ interactive (React + Vite)

เครื่องมือจำลองการทำงานของ Git แบบกดเล่นได้ทีละสเต็ป มี 3 หน้า:

1. **Basic Flow (Push/Commit)** — จำลอง lifecycle ของไฟล์: Working Directory → Staging → Local Repo → GitHub (`add` → `commit` → `push`)
2. **Collaboration (Clone/Push/Pull)** — จำลองการทำงานร่วมกัน 2 คน (User A ↔ User B) ผ่าน GitHub เป็นตัวกลาง: `init` → `push` → `clone` → `pull` เห็นภาพว่างานไหลระหว่างเครื่องยังไง
3. **Git Flow (Branch & Merge)** — จำลองการแตก `feature/login` และ `feature/profile` จาก `develop` → merge กลับ `develop` → release ขึ้น `main`

## โครงสร้างโปรเจกต์

```
index.html            Vite entrypoint
src/
  App.jsx             React shell และ tab navigation
  pages/              Basic, Collaboration และ Git Flow pages
  domain/             pure simulation models และ tests
  index.css           Tailwind build styles + graph animations
.github/workflows/
  deploy.yml          GitHub Actions: build + test + deploy dist/
```

## Deploy (GitHub Pages)

Deploy อัตโนมัติผ่าน GitHub Actions ทุกครั้งที่ push เข้า `main`

ตั้งค่าครั้งเดียว: repo → **Settings → Pages → Source: `GitHub Actions`**

Workflow จะ build และ publish เฉพาะ `dist/` (ไฟล์เอกสาร/PDF/สไลด์อื่นจะไม่ถูกเผยแพร่)

## ไฟล์เอกสารประกอบการสอน

- `workshop-1hr-facilitator.md`: **คู่มือผู้สอน** run of show 60 นาที + talk track + checkpoint + จุดที่คนมักติด (flow fork → PR)
- `workshop-1hr-handout.md`: **ใบงานผู้เรียน** ทำตามทีละสเต็ป แจกก่อนเริ่มคลาส
- `workshop-1hr-canva-deck.md`: **Canva deck content** 30 สไลด์ พร้อม on-slide copy / visual / animation / speaker notes / screenshot map
- `vscode-ui-hands-on-canva.md`: เนื้อหาและ storyboard สำหรับ Canva

### เวอร์ชันเก่า (Marp slide deck)

- `slides.md`: Marp deck เวอร์ชันเก่า
- `git-101.html`: HTML ที่ export จาก Marp — กด `→` / `Space` ไปสไลด์ถัดไป, `←` ย้อนกลับ, `F` fullscreen
- `git-101.pdf`: PDF เวอร์ชันเก่า

## Workshop flow (เวอร์ชันใช้สอน 60 นาที)

ดูรายละเอียดและเวลาที่ `workshop-1hr-facilitator.md`

| เวลา | ช่วง | หัวข้อ |
|---|---|---|
| 00:00 | อธิบาย | Git คืออะไร ทำงานยังไง ทำไมต้องใช้ |
| 00:05 | WS 1 | Fork repo |
| 00:10 | WS 2 | Sign in GitHub ใน VS Code + `git config` name/email ผ่าน Git Bash |
| 00:18 | WS 3 | Clone repo ด้วย VS Code UI |
| 00:24 | อธิบาย | Local vs Origin (`git-101/16.png`) |
| 00:29 | อธิบาย | Branch คืออะไร |
| 00:33 | WS 4 | สร้าง branch `student/<github-name>` |
| 00:38 | WS 5 | สร้างไฟล์ + commit |
| 00:45 | อธิบาย | commit อยู่แค่ในเครื่อง (`git-101/18.png`) |
| 00:48 | WS 6 | Publish branch / push |
| 00:52 | อธิบาย | Feature branch workflow |
| 00:55 | WS 7 | เปิด PR เข้า repo หลัก |
| 00:59 | อธิบาย | Recap |

## Exercise

ให้แต่ละคนสร้างไฟล์ของตัวเองใน `students/` เช่น:

```txt
students/may.md
```

ใส่เนื้อหา:

```txt
Name: May
Today I learned: Git commit and sync
```

อย่าให้ทุกคนแก้ `README.md` พร้อมกัน เพราะจะเกิด conflict และเสียเวลาคลาส
