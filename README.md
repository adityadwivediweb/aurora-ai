# Aurora AI: Phase 1 (Foundation and Dashboard)

Working now: navigation, responsive layout, tasks (add, edit, complete, delete), live completion stats, saved in your browser.
Not yet: AI, backend, database, login. Those pages say so.

## 1. The technologies
- **Node.js** runs JavaScript outside the browser. **npm** comes with it and downloads libraries.
- **React** builds the UI from reusable functions called components. **JSX** is HTML-like syntax inside JavaScript.
- **Next.js** adds pages and routing to React: a folder in `src/app` becomes a URL.
- **Tailwind CSS** styles with small class names (`p-4` means padding).
- **Lucide React** supplies icons. **Git** records versions; **GitHub** hosts them online.
- shadcn/ui (copy-in components) is left out until we need dialogs and similar.

## 2. Install (PowerShell, any folder)
    winget install OpenJS.NodeJS.LTS
    winget install Git.Git
    winget install Microsoft.VisualStudioCode
Close PowerShell, open it again, then check: `node -v`, `npm -v`, `git --version`.
If npm says "running scripts is disabled", run:
    Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

## 3. Run
1. Right-click the zip, **Extract All**.
2. In VS Code: **File > Open Folder** and pick the `aurora-ai` folder that contains this README.
3. **Terminal > New Terminal**, then:

       cd frontend
       npm install
       npm run dev

4. Open http://localhost:3000. Stop with Ctrl+C.

The project is already created, so do not run `create-next-app`.

## 4. How the code fits (all under `frontend/`)
| File | Job |
|---|---|
| `package.json` | Libraries and commands (`package-lock.json` pins exact versions) |
| `postcss.config.mjs` | Turns Tailwind on |
| `jsconfig.json` | Lets `@/` mean `src/` |
| `src/app/layout.jsx` | Frame around every page |
| `src/app/page.jsx` | Overview dashboard |
| `src/app/lifeos/page.jsx` | LifeOS page |
| `src/app/[section]/page.jsx` | Placeholder pages |
| `src/app/globals.css` | Colours and shared styles |
| `src/components/` | Sidebar and task list |
| `src/hooks/useTasks.js` | Task data and saving |
| `src/lib/nav.js` | Menu items |

Key ideas: `useState` holds data that redraws the screen when it changes. `useEffect` runs code after drawing, here to load and save tasks. **Props** pass data into components (`<Tasks {...store} />`).

There is no frontend-to-backend communication yet. In Phase 2, `useTasks.js` will send HTTP requests (`fetch`) to FastAPI, which reads and writes PostgreSQL and replies with JSON.

## 5. Test checklist
- [ ] Add a task: it appears and the open count rises
- [ ] Tick it: the percentage ring updates
- [ ] Edit it and save
- [ ] Refresh: the task is still there
- [ ] Delete it, confirming the prompt
- [ ] Visit every sidebar link
- [ ] Press F12, then Ctrl+Shift+M: at phone width the menu button works

## 6. Upload to GitHub
Create an empty repository named `aurora-ai` on github.com (no README). Then, in the `aurora-ai` folder (`cd ..` if you are in `frontend`):

    git config --global user.name "Your Name"
    git config --global user.email "you@example.com"
    git init
    git add .
    git commit -m "feat: add dashboard, navigation and local task management"
    git branch -M main
    git remote add origin https://github.com/YOUR-USERNAME/aurora-ai.git
    git push -u origin main

## If something breaks
Copy the whole error message and the command you ran, and send both to me.

---
# Update: UPSC 2029 section

## Upgrade steps
1. In the running terminal press Ctrl+C.
2. Extract `aurora-ai-phase1-upsc.zip` to a new folder and open it in VS Code. If you have changed code yourself, instead copy in only `src/lib/nav.js`, `src/lib/upsc.js` and `src/app/upsc/page.jsx`.
3. `cd frontend`, `npm install`, `npm run dev`.
4. Open http://localhost:3000/upsc. Data saved earlier at this address in the same browser stays.

## How the PW link works
The button opens the PW website, where you sign in as usual. It does not sync lectures or progress: I found no public PW API for that. Log each session yourself. Aurora never asks for your PW password.

## Test
- [ ] "Open Physics Wallah" opens in a new tab
- [ ] Choose a day type, add to tasks, check LifeOS; adding again makes no duplicates
- [ ] Save a session: hours rise; remove it: hours fall
- [ ] Tick a topic, refresh: still ticked

## Change the plan
Edit `src/lib/upsc.js` (topics, routines, phases).
