import React, { useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  Plus,
  Search,
  Download,
  Upload,
  Check,
  ChevronDown,
  CalendarDays,
  Link2,
  ListChecks,
  Pencil,
  Copy,
  ExternalLink,
  Trash2,
  X,
  CheckCircle2,
  NotebookPen,
  Play,
} from "lucide-react";
import "./style.css";
const tasks = [
  ["Name the upload file", "Use a clear filename that describes the topic."],
  [
    "Prepare title & thumbnail",
    "Check the pairing at phone size. Does it promise something the video delivers?",
  ],
  [
    "Write description & keywords",
    "Put the viewer benefit first. Add natural search terms and useful links.",
  ],
  ["Add chapters", "Start at 0:00 and name each topic clearly."],
  ["Place video cards", "Offer a relevant video when you mention it."],
  [
    "Set up the end screen",
    "Recommend one specific follow-up in the narration and link it here.",
  ],
  [
    "Add to a playlist",
    "Choose a viewing sequence and record the playlist name and time in Notes.",
  ],
  ["Pin a comment", "Ask a question viewers can answer and pin it once live."],
  [
    "Schedule the video",
    "Confirm visibility, date, time and time zone in YouTube Studio.",
  ],
  ["Plan a Community post", "Try a teaser and link 15 minutes after launch."],
  ["Create a smart link (optional)", "Skip for native-only posts. Link to a related video, full version or playlist and test on mobile."],
  ["Check your bio link (optional)", "For a profile call to action, verify the destination. Otherwise skip."],
  ["Cut short clips", "Open with a hook. Choose one action in Posts or Links."],
  [
    "Set up comment automation",
    "If using ManyChat, test a keyword reply with the correct link.",
  ],
  ["Share an Instagram Story", "Upload directly. Add a link sticker only if the goal is a click."],
  [
    "Reply to viewers",
    "Respond to questions and collect ideas for future videos.",
  ],
  [
    "Schedule the remaining Shorts",
    "Stagger additional clips and record each one under Posts.",
  ],
  [
    "Review results & test alternatives",
    "After 3–4 days compare CTR and watch time with similar uploads. Record changes and results in the performance log under Notes.",
  ],
  ["Check thumbnail reuse", "Have you used this thumbnail or its main image before? Compare it with recent uploads on your channel and in playlists."],
];
// Keep saved check indexes and toolbox IDs stable across display changes.
tasks.push(["Check the related video", "For Shorts, choose a relevant next watch in YouTube Studio. Verify the link on mobile after publishing. Skip for other formats."]);
const orderedTasks = tasks.map((task, index) => ({ task, index }));
[orderedTasks[7], orderedTasks[8]] = [orderedTasks[8], orderedTasks[7]];

const relatedTask = orderedTasks.pop();
orderedTasks.splice(2, 0, orderedTasks.pop());
orderedTasks.splice(9, 0, relatedTask);
const groups = ["Prepare the upload", "Launch & share", "Promote & review"];
const key = "postroll.v1",
  uid = () => crypto.randomUUID(),
  blank = (title = "", channel = "") => ({
    id: uid(),
    title,
    channel,
    date: "",
    video: "",
    playlist: "",
    smart: "",
    notes: "",
    checks: Array(tasks.length).fill(0),
    posts: [],
  });
const post = (title = "", platform = "YouTube Shorts") => ({
  id: uid(),
  title,
  platform,
  date: "",
  status: "Idea",
  url: "",
  caption: "",
});
const stages = ["Idea", "Draft", "Scheduled", "Published"];
function examples() {
  return [
    ["Ovechkin’s biggest career hit", "The Prospector", 6],
    ["Set the clock on your coffee maker", "J of All Trades", 3],
    ["Bennu and his brush", "Bennu", 1],
  ].map(([title, channel, n], i) => ({
    ...blank(title, channel),
    sample: true,
    checks: tasks.map((_, j) => +(j < n)),
    posts: i
      ? []
      : [
          post("Would you have guessed 29?", "YouTube Community"),
          post("The impact in slow motion"),
          post("Inside the player stats", "Instagram Reel"),
        ],
  }));
}
function valid(a) {
  return (
    Array.isArray(a) &&
    new Set(a.map((c) => c.id)).size === a.length &&
    a.every(
      (c) =>
        Object.keys(blank()).every(
          (k) => ["checks", "posts"].includes(k) || typeof c[k] === "string",
        ) &&
        Array.isArray(c.checks) &&
        [18, 19, tasks.length].includes(c.checks.length) &&
        (c.sharePlatform === undefined || (Number.isInteger(c.sharePlatform) && !!shareRoutes[c.sharePlatform])) &&
        (c.shareGoal === undefined || ["native","video","subscribe"].includes(c.shareGoal)) &&
        (c.subscribeUrl === undefined || typeof c.subscribeUrl === "string") &&
        (c.history === undefined || (Array.isArray(c.history) && c.history.every(validEntry))) &&
        validTests(c.optimizations) &&
        c.checks.every((n) => [0, 1, 2].includes(n)) &&
        Array.isArray(c.posts) &&
        c.posts.every(
          (p) =>
            Object.keys(post()).every((k) => typeof p[k] === "string") &&
            stages.includes(p.status),
        ),
    )
  );
}
let warning = "";
function upgrade(data) {
  return data.map(c => ({...c, checks: tasks.map((_,i) => c.checks[i] ?? 0)}));
}
function read() {
  try {
    let raw = localStorage.getItem(key);
    if (raw === null) return examples();
    let a = JSON.parse(raw);
    if (valid(a)) return upgrade(a);
    throw Error();
  } catch {
    warning = "Cannot read local data. Export before closing.";
    return [];
  }
}
function safe(s) {
  try {
    let u = new URL(s);
    return /^https?:$/.test(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}
function combine(c) {
  try {
    let u = new URL(safe(c.video)),
      id =
        u.hostname === "youtu.be"
          ? u.pathname.slice(1)
          : /^(www\.|m\.)?youtube\.com$/.test(u.hostname)
            ? u.searchParams.get("v") ||
              u.pathname.match(/^\/(?:shorts|live)\/([^/]+)/)?.[1]
            : "";
    let list =
      (safe(c.playlist)
        ? new URL(c.playlist).searchParams.get("list")
        : c.playlist) || u.searchParams.get("list");
    if (
      !/^[\w-]{11}$/.test(id || "") ||
      !/^[\w-]+$/.test(list || "") ||
      ["WL", "LL"].includes(list)
    )
      return "";
    return "https://www.youtube.com/watch?v=" + id + "&list=" + list;
  } catch {
    return "";
  }
}
function Field({
  label,
  k,
  obj,
  set,
  type = "text",
  options,
  required = false,
}) {
  const attrs = {
    value: obj[k],
    required,
    onChange: (e) => set({ ...obj, [k]: e.target.value }),
  };
  return (
    <label>
      {label}
      {options ? (
        <select {...attrs}>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea {...attrs} />
      ) : (
        <input
          {...attrs}
          type={type}
          pattern={required && type === "text" ? ".*\\S.*" : undefined}
        />
      )}
    </label>
  );
}
const count = (c) => c.checks.filter(Boolean).length;
const toolboxKey = "postroll.tools.v1";
const defaults = [
  [
    "studio",
    "YouTube Studio",
    "https://studio.youtube.com/",
    "Publishing",
    [4, 5, 6, 7, 8, 9, 10, 16, 18],
  ],
  ["tube", "TubeBuddy", "https://www.tubebuddy.com/", "Research", [2, 3, 18]],
  [
    "chat",
    "ChatGPT",
    "https://chatgpt.com/",
    "Writing",
    [1, 2, 3, 4, 8, 10, 13],
  ],
  ["canva", "Canva", "https://www.canva.com/", "Design", [2, 13, 15]],
  ["trends", "Google Trends", "https://trends.google.com/", "Research", [3]],
 [
  "open",
  "OpeninApp",
  "https://openinapp.com/",
  "Promotion",
  [11, 12],
],
  ["many", "ManyChat", "https://manychat.com/", "Promotion", [14]],
  ["hey", "HeyCatch", "https://heycatch.ai/", "Publishing", [9, 13, 15, 17]],
].map(([id, name, url, category, steps]) => ({
  id,
  name,
  url,
  category,
  steps,
}));
function validTools(a) {
  return (
    Array.isArray(a) &&
    a.every(
      (t) =>
        t &&
        ["id", "name", "url", "category"].every(
          (k) => typeof t[k] === "string" && t[k].trim(),
        ) &&
        safe(t.url) &&
        Array.isArray(t.steps) &&
        t.steps.every(
          (n) => Number.isInteger(n) && n >= 1 && n <= tasks.length,
        ),
    ) &&
    new Set(a.map((t) => t.id)).size === a.length
  );
}
function readTools() {
  try {
    let a = JSON.parse(localStorage.getItem(toolboxKey));
    return validTools(a) ? a : defaults;
  } catch {
    return defaults;
  }
}
function Shortcut({ tool }) {
  return (
    <a
      className="shortcut"
      href={safe(tool.url)}
      title={tool.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {tool.name} <ExternalLink size={12} />
    </a>
  );
}
function Toolbox({ tools, save, close }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    ref.current.showModal();
  }, []);
  const [draft, set] = state(null),
    [error, fail] = state("");
  const categories = [...new Set(tools.map((t) => t.category))].sort();
  function start(obj) {
    fail("");
    set(obj);
    ref.current.scrollTop = 0;
  }
  function submit(e) {
    e.preventDefault();
    const t = {
      ...draft,
      name: draft.name.trim(),
      category: draft.category.trim(),
      url: safe(draft.url),
    };
    if (!validTools([t]))
      return fail("Enter a name, category and valid http or https address.");
    save(
      tools.some((x) => x.id === t.id)
        ? tools.map((x) => (x.id === t.id ? t : x))
        : [...tools, t],
    );
    start(null);
  }
  return (
    <dialog
      ref={ref}
      className="toolbox"
      aria-label="Creator Toolbox"
      onClose={close}
    >
      <div className="line">
        <h2>{draft ? "Tool details" : "Creator Toolbox"}</h2>
        <span className="space" />
        <button onClick={close} aria-label="Close toolbox">
          <X />
        </button>
      </div>
      {draft ? (
        <form onSubmit={submit}>
          {["name", "url", "category"].map((k) => (
            <label key={k}>
              {
                { name: "Tool name", url: "Website URL", category: "Category" }[
                  k
                ]
              }
              <input
                type={k === "url" ? "url" : "text"}
                required
                list={k === "category" ? "categories" : undefined}
                value={draft[k]}
                onChange={(e) => set({ ...draft, [k]: e.target.value })}
              />
            </label>
          ))}
          <datalist id="categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <fieldset>
            <legend>Show beside these tasks</legend>
            {orderedTasks.map(({ task: [title], index: i }, position) => (
              <label key={title}>
                <input
                  type="checkbox"
                  checked={draft.steps.includes(i + 1)}
                  onChange={(e) =>
                    set({
                      ...draft,
                      steps: e.target.checked
                        ? [...draft.steps, i + 1]
                        : draft.steps.filter((n) => n !== i + 1),
                    })
                  }
                />
                {position + 1}. {title}
              </label>
            ))}
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="line foot">
            <button type="button" onClick={() => start(null)}>
              Cancel
            </button>
            <span className="space" />
            <button className="primary">Save tool</button>
          </div>
        </form>
      ) : (
        <>
          <p>
            Shared across all campaigns. Edit a tool to choose its checklist
            shortcuts.
          </p>
          <button
            className="primary full"
            onClick={() =>
              start({ id: uid(), name: "", url: "", category: "", steps: [] })
            }
          >
            <Plus />
            Add tool
          </button>
          {categories.map((cat) => (
            <section key={cat}>
              <h3>{cat}</h3>
              {tools
                .filter((t) => t.category === cat)
                .map((t) => (
                  <div className="line resource" key={t.id}>
                    <div>
                      <Shortcut tool={t} />
                      <p>
                        {new URL(t.url).hostname} · {t.steps.length} tasks
                      </p>
                    </div>
                    <span className="space" />
                    <button
                      aria-label={"Edit " + t.name}
                      onClick={() => start(t)}
                    >
                      <Pencil />
                    </button>
                    <button
                      aria-label={"Remove " + t.name}
                      onClick={() => {
                        if (
                          confirm(
                            "Remove " +
                              t.name +
                              " and its shortcuts from all campaigns?",
                          )
                        )
                          save(tools.filter((x) => x.id !== t.id));
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
            </section>
          ))}
          {defaults.some((d) => !tools.some((t) => t.id === d.id)) && (
            <button
              onClick={() =>
                save([
                  ...tools,
                  ...defaults.filter((d) => !tools.some((t) => t.id === d.id)),
                ])
              }
            >
              Restore missing defaults
            </button>
          )}
        </>
      )}
    </dialog>
  );
}

const stats = [
  ["Views"], ["Views in last hour"], ["Shorts feed views"], ["Playlist views"],
  ["Thumbnail impressions"], ["CTR (%)", 100], ["Stayed to watch (%)", 100],
  ["Average view (m:ss)", "duration"], ["Search impressions"], ["Search CTR (%)", 100],
  ["Likes"], ["Subscribers gained"],
];
const moments = ["Baseline", "Change", "Follow-up"];
function validEntry(row) {
  return row && typeof row.id === "string" && moments.includes(row.kind) &&
    typeof row.note === "string" && typeof row.at === "string" &&
    Number.isFinite(Date.parse(row.at)) && Array.isArray(row.values) &&
    row.values.length === stats.length && row.values.every((v, i) => {
      const limit = stats[i][1];
      if (v === "") return true;
      if (limit === "duration") return typeof v === "string" && /^\d+:[0-5]\d$/.test(v);
      return Number.isFinite(v) && v >= 0 && (limit ? v <= limit : Number.isInteger(v));
    });
}
import OptimizationHistory, { validTests } from "./OptimizationHistory.js";

function PerformanceLog({ entries = [], patch }) {
  function record(e) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    const values = stats.map(([label, limit]) => {
      const value = data.get(label);
      return value === "" || limit === "duration" ? value : Number(value);
    });
    const row = {
      id: uid(), at: new Date(data.get("at") || Date.now()).toISOString(),
      kind: data.get("kind"), note: data.get("note").trim(), values,
    };
    if (!row.note && values.every(v => v === "")) return alert("Enter a change or a metric.");
    patch({ history: [row, ...entries].sort((a,b) => Date.parse(b.at) - Date.parse(a.at)) });
    form.reset();
  }
  return <section className="box history">
    <h3>Performance log</h3>
    <p>Copy totals since publication from Studio unless a field specifies another period. Leave unknown values blank.</p>
    <form onSubmit={record}>
      <div className="metrics">
        <label>Entry type<select name="kind" defaultValue={entries.length ? "Follow-up" : "Baseline"}>
          {moments.map(m => <option key={m}>{m}</option>)}
        </select></label>
        <label>Local time (blank for now)<input name="at" type="datetime-local" /></label>
      </div>
      <label>What changed?<input name="note" placeholder="New photo, title, tags or playlist placement" /></label>
      <div className="metrics">
        {stats.map(([label, limit]) => <label key={label}>{label}
          {limit === "duration"
            ? <input name={label} pattern="[0-9]+:[0-5][0-9]" placeholder="1:11" />
            : <input name={label} type="number" min="0" step={limit ? "any" : 1} max={limit} />}
        </label>)}
      </div>
      <button className="primary">Save entry</button>
    </form>
    {entries.map((row,i) => {
      const previous = entries[i+1];
      return <section className="snapshot" key={row.id}>
        <strong>{row.kind} · {new Date(row.at).toLocaleString()}</strong>
        <p>{row.note}</p>
        <div className="metrics">{stats.map(([label],j) => {
          const value = row.values[j], prior = previous?.values[j];
          if (value === "") return null;
          const diff = typeof value === "number" && typeof prior === "number"
            ? Number((value - prior).toFixed(2)) : null;
          return <div key={label}>{label}<br/><b>{value}</b>
            {diff !== null && <small> ({diff > 0 ? "+" : ""}{diff} vs previous)</small>}</div>;
        })}</div>
        <button onClick={() => {
          if (confirm("Delete this log entry?")) patch({history: entries.filter(x => x.id !== row.id)});
        }}>Delete entry</button>
      </section>;
    })}
  </section>;
}


const shareRoutes = [
  ["Facebook Reel","First comment if the link is tappable. Otherwise use your profile."],
  ["Facebook post","Include the link in the post."],
  ["Instagram Reel","Use your bio link and mention it in the caption."],
  ["Instagram Story","Use a link sticker on the Story."],
  ["TikTok","Use your profile link if available."],
  ["Threads","Put the link in a reply."],
  ["X","Use the post or its first reply."]
];
function SharingGuide({c,patch}) {
  const platform = c.sharePlatform ?? 0;
  const goal = c.shareGoal ?? "native";
  const [status,setStatus]=React.useState("");
  const video=goal==="video";
  const destination=video ? c.smart : c.subscribeUrl;
  const valid = !!safe(destination);
  return <section className="box" style={{marginBlock:16}}>
    <h3>Share to social</h3>
    <p>Upload the clip directly. Choose one action per post. These settings remember your last choice for this campaign and leave saved captions unchanged.</p>
    <label>Platform<select value={platform} onChange={e=>{patch({sharePlatform:Number(e.target.value)});setStatus("")}}>
      {shareRoutes.map(([name],i)=><option value={i} key={name}>{name}</option>)}
    </select></label>
    <label>Goal<select value={goal} onChange={e=>{patch({shareGoal:e.target.value});setStatus("")}}>
      <option value="native">Start a conversation</option>
      <option value="video">Watch another video</option>
      <option value="subscribe">Dedicated subscriber campaign</option>
    </select></label>
    {goal==="native" ? <p>Ask one specific question about the clip. Leave out links.</p> :
      <div>
        <p>{video ? "Sharing the complete clip? Offer a different video. For a teaser, link to the full version." : "Invite viewers to subscribe. Keep this link for channel promotions, profiles or your website."}</p>
        <strong>{shareRoutes[platform][1]}</strong>
        <label>{video ? "Smart link · shared with campaign links" : "Subscribe link · this campaign"}
          <input type="url" placeholder="https://" value={destination||""} onChange={e=>{patch({[video?"smart":"subscribeUrl"]:e.target.value});setStatus("")}} />
        </label>
        <button type="button" disabled={!valid} onClick={async()=>{
          try{await navigator.clipboard.writeText(destination);setStatus("Copied. Test on mobile before posting.")}
          catch{setStatus("Select the link above and copy manually.")}
        }}>Copy {video?"video":"subscribe"} link</button>
        <p role="status">{status}</p>
      </div>}
  </section>
}

function App() {
  const [tools, setTools] = state(readTools),
    [toolbox, openTools] = state(false);
  function saveTools(a) {
    try {
      localStorage.setItem(toolboxKey, JSON.stringify(a));
    } catch {
      alert("Tools are only saved for this session. Export a backup.");
    }
    setTools(a);
  }

  const [all, setAll] = state(read),
    [id, select] = state(all[0]?.id),
    [query, filter] = state(""),
    [tab, show] = state(0),
    [modal, edit] = state(null),
    [fold, toggle] = state({}),
    [msg, toast] = state(""),
    [pending, only] = state(false);
  const c = all.find((x) => x.id === id) || all[0],
    isPost = modal && "platform" in modal;
  function save(a) {
    setAll(a);
    try {
      localStorage.setItem(key, JSON.stringify(a));
      warning = "";
    } catch {
      warning = "Storage unavailable. Export before closing.";
    }
  }
  function patch(x) {
    save(all.map((y) => (y === c ? { ...y, ...x } : y)));
  }
  function change(i, v) {
    patch({ checks: c.checks.map((n, j) => (i === j ? v : n)) });
  }
  function choose(x) {
    select(x.id);
    show(0);
    toggle({});
    only(false);
  }
  function submit(e) {
    e.preventDefault();
    if (isPost)
      patch({ posts: [...c.posts.filter((p) => p.id !== modal.id), modal] });
    else {
      save([modal, ...all.filter((p) => p.id !== modal.id)]);
      choose(modal);
      filter("");
    }
    edit(null);
  }
  function remove() {
    if (
      !confirm(
        "Delete “" + modal.title + "”" + (isPost ? "?" : " and its posts?"),
      )
    )
      return;
    if (isPost) patch({ posts: c.posts.filter((p) => p.id !== modal.id) });
    else save(all.filter((p) => p.id !== modal.id));
    edit(null);
  }
  function backup() {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ campaigns: all, tools }, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "postroll-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function restore(e) {
    try {
      const raw = JSON.parse(await e.target.files[0].text());
      const legacy = Array.isArray(raw);
      if (!legacy && !validTools(raw.tools)) throw Error();
      const data = legacy ? raw : raw.campaigns;
      if (!valid(data)) throw Error();
      if (
        confirm(
          "Replace this workspace with " +
            data.length +
            (legacy
              ? " campaigns? Your tools will stay unchanged."
              : " campaigns and the imported toolbox?"),
        )
      ) {
        save(upgrade(data));
        if (!legacy) saveTools(raw.tools);
        choose(data[0] || {});
        filter("");
      }
    } catch {
      alert("Choose a valid Postroll JSON backup.");
    }
    e.target.value = "";
  }
  async function copy(s) {
    try {
      await navigator.clipboard.writeText(s);
      toast("Copied");
      setTimeout(() => toast(""), 1500);
    } catch {
      prompt("Copy this link", s);
    }
  }
  const list = all.filter((x) =>
    (x.title + " " + x.channel).toLowerCase().includes(query.toLowerCase()),
  );
  const field = (label, k, type, options, required) => (
    <Field {...{ label, k, type, options, required }} obj={modal} set={edit} />
  );
  const existing =
    modal && (isPost ? c.posts : all).some((x) => x.id === modal.id);
  return (
    <>
      <header>
        <div className="line">
          <b className="logo">
            <i>
              <Play size={17} fill="white" />
            </i>
            Postroll
          </b>
          <span className="quiet">Creator workspace</span>
          <span className="space" />
          <button className="tooltrigger" onClick={() => openTools(true)}>
            <Link2 />
            <span>Creator </span>Toolbox
          </button>
          <button onClick={backup}>
            <Download />
            Export
          </button>
          <label className="btn">
            <Upload />
            Import
            <input hidden type="file" accept=".json" onChange={restore} />
          </label>
        </div>
      </header>
      {warning && <p role="alert">{warning}</p>}
      <main>
        <aside>
          <div className="line">
            <h2>Campaigns</h2>
            <small>{all.length}</small>
          </div>
          <button
            className="primary full"
            onClick={() => edit(blank("", c?.channel))}
          >
            <Plus />
            New campaign
          </button>
          <div className="search">
            <Search />
            <input
              placeholder="Find title or channel"
              value={query}
              onChange={(e) => filter(e.target.value)}
            />
          </div>
          <section>
            {list.map((x) => (
              <button
                key={x.id}
                className={"campaign " + (c === x ? "active" : "")}
                onClick={() => choose(x)}
              >
                <div className="line">
                  <em>{x.channel}</em>
                  {x.sample && <small>Demo</small>}
                </div>
                <strong>{x.title}</strong>
                <div className="line">
                  <progress max={tasks.length} value={count(x)} />
                  {count(x)}/{tasks.length}
                </div>
              </button>
            ))}
          </section>
          {!list.length && <p>No matching campaigns.</p>}
          {all.some((x) => x.sample) && (
            <button
              className="quiet"
              onClick={() => {
                if (confirm("Remove all demo campaigns and any edits to them?"))
                  save(all.filter((x) => !x.sample));
              }}
            >
              Remove demos
            </button>
          )}
          <p className="hint">
            Saved in this browser. Export a backup before moving devices or
            clearing browser data.
          </p>
        </aside>
        {c ? (
          <article>
            <div className="hero">
              <div>
                <em>
                  {c.channel}
                  {c.sample ? "  /  DEMO" : ""}
                </em>
                <h1>{c.title}</h1>
                <div className="line">
                  <CalendarDays />
                  {c.date
                    ? new Date(c.date).toLocaleString([], {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "No release date"}
                  <button onClick={() => edit(c)}>
                    <Pencil />
                    Edit
                  </button>
                </div>
              </div>
              <div
                className="ring"
                style={{ "--pct": (count(c) / tasks.length) * 360 + "deg" }}
              >
                <b>{Math.round((count(c) / tasks.length) * 100)}%</b>
                <span>Covered</span>
              </div>
            </div>
            <nav>
              {["Checklist", "Posts", "Links", "Notes"].map((name, i) => {
                let Icon = [ListChecks, Layers, Link2, NotebookPen][i];
                return (
                  <button
                    key={name}
                    className={tab === i ? "selected" : ""}
                    onClick={() => show(i)}
                  >
                    <Icon />
                    {name}
                    {i === 1 && <small>{c.posts.length}</small>}
                  </button>
                );
              })}
            </nav>
            {tab === 0 && (
              <>
                <div className="line">
                  <h2>Launch checklist</h2>
                  <span className="space" />
                  <button className="sub" onClick={() => only(!pending)}>
                    {pending ? "Show all" : "Remaining only"}
                  </button>
                </div>
                <p>
                  {c.checks.filter((n) => n === 1).length} complete ·{" "}
                  {c.checks.filter((n) => n === 2).length} skipped ·{" "}
                  {tasks.length - count(c)} remaining
                </p>
                {groups.map((g, i) => {
                  let start = [0, 9, 14][i],
                    end = [9, 14, tasks.length][i],
                    done = orderedTasks.slice(start, end).filter(({ index }) => c.checks[index]).length;
                  return pending && done === end - start ? null : (
                    <section className="card" key={g}>
                      <button
                        className="group"
                        onClick={() => toggle({ ...fold, [i]: !fold[i] })}
                      >
                        <em>0{i + 1}</em>
                        {g}
                        <span className="space" />
                        <small>
                          {done}/{end - start}
                        </small>
                        <ChevronDown
                          style={{ transform: fold[i] ? "rotate(-90deg)" : "" }}
                        />
                      </button>
                      {!fold[i] &&
                        orderedTasks.map(({ task: [title, desc], index: j }, position) =>
                          position >= start &&
                          position < end &&
                          (!pending || !c.checks[j]) ? (
                            <div className={"task n" + c.checks[j]} key={title}>
                              <button
                                onClick={() =>
                                  change(j, c.checks[j] === 1 ? 0 : 1)
                                }
                              >
                                <i>{c.checks[j] === 1 && <Check />}</i>
                                <div>
                                  <strong>
                                    {position + 1}. {title}
                                  </strong>
                                  <p>{desc}</p>
                                </div>
                              </button>
                              <div className="shortcuts">
                                {tools
                                  .filter((t) => t.steps.includes(j + 1))
                                  .map((t) => (
                                    <Shortcut key={t.id} tool={t} />
                                  ))}
                              </div>
                              <button
                                onClick={() =>
                                  change(j, c.checks[j] === 2 ? 0 : 2)
                                }
                              >
                                {c.checks[j] === 2 ? "Restore" : "Skip"}
                              </button>
                            </div>
                          ) : null,
                        )}
                    </section>
                  );
                })}
                {count(c) === tasks.length && (
                  <p>
                    <CheckCircle2 /> All {tasks.length} items reviewed.
                  </p>
                )}
              </>
            )}
            {tab === 1 && (
              <>
                <div className="line">
                  <h2>Post schedule</h2>
                  <span className="space" />
                  <button className="primary" onClick={() => edit(post())}>
                    <Plus />
                    Add post
                  </button>
                </div>
                <p>
                  Local time · Planning only. Publish through your usual
                  platform.
                </p>
                {!c.posts.length && (
                  <p className="box">
                    Add your first Short, community post or social update.
                  </p>
                )}
                {[...c.posts]
                  .sort((a, b) => (a.date || "z").localeCompare(b.date || "z"))
                  .map((p) => (
                    <div className="box" key={p.id}>
                      <div className="line">
                        <em>{p.platform}</em>
                        <span className="space" />
                        <button onClick={() => edit(p)}>
                          <Pencil />
                          Edit
                        </button>
                      </div>
                      <h3>{p.title}</h3>
                      <p style={{ whiteSpace: "pre-wrap" }}>{p.caption}</p>
                      <div className="line wrap">
                        {p.date
                          ? new Date(p.date).toLocaleString()
                          : "Unscheduled"}
                        {safe(p.url) && (
                          <a
                            href={safe(p.url)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open post
                          </a>
                        )}
                        <span className="space" />
                        <select
                          aria-label="Post status"
                          value={p.status}
                          onChange={(e) =>
                            patch({
                              posts: c.posts.map((x) =>
                                x === p ? { ...x, status: e.target.value } : x,
                              ),
                            })
                          }
                        >
                          {stages.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
              </>
            )}
            {tab === 2 && (
              <div className="box">
                <h2>Link builder</h2>
                {[
                  ["video", "YouTube video URL"],
                  ["playlist", "Public playlist URL or ID"],
                  ["smart", "Smart link URL (optional)"],
                ].map(([k, label]) => (
                  <React.Fragment key={k}>
                    <Field {...{ label, k }} obj={c} set={patch} />
                    {k === "playlist" && (
                      <>
                        <p>
                          {combine(c) ||
                            "Enter a video and a shareable playlist. Avoid private Watch Later links."}
                        </p>
                        <div className="line wrap">
                          <button
                            disabled={!combine(c)}
                            onClick={() => copy(combine(c))}
                          >
                            <Copy />
                            Copy playlist link
                          </button>
                          {tools
                            .filter((t) => t.steps.includes(11))
                            .map((t) => (
                              <Shortcut tool={t} key={t.id} />
                            ))}
                        </div>
                        <p>
                          Use a related video or playlist in your smart-link tool. Test on mobile. Skip for native-only posts.</p>
                      </>
                    )}
                  </React.Fragment>
                ))}
                <button disabled={!safe(c.smart)} onClick={() => copy(c.smart)}>
                  <Copy />
                  Copy smart link
                </button>{" "}
                {msg}
              </div>
            )}
            {tab === 3 && <OptimizationHistory key={"tests-"+c.id} tests={c.optimizations} patch={patch} />}
            {(tab === 1 || tab === 2) && <SharingGuide key={"share-"+c.id} c={c} patch={patch} />}
            {tab === 3 && <PerformanceLog key={c.id} entries={c.history} patch={patch} />}
            {tab === 3 && (
              <div className="box">
                <Field
                  label="Production notes, titles, CTR, watch time & test results"
                  k="notes"
                  type="area"
                  obj={c}
                  set={patch}
                />
                <a
                  href="https://www.youtube.com/watch?v=2Sc_Xwg4UsE"
                  target="_blank"
                  rel="noreferrer"
                >
                  Vanessa Lau’s original walkthrough ↗
                </a>
              </div>
            )}
          </article>
        ) : (
          <article className="box">
            <h2>Start with a video</h2>
            <p>Create a campaign to get your {tasks.length}-step checklist.</p>
          </article>
        )}
      </main>
      {toolbox && (
        <Toolbox
          tools={tools}
          save={saveTools}
          close={() => openTools(false)}
        />
      )}
      {modal && (
        <div className="shade">
          <form
            onSubmit={submit}
            onKeyDown={(e) => e.key === "Escape" && edit(null)}
          >
            <div className="line">
              <h2>
                {existing ? "Edit" : "New"} {isPost ? "post" : "campaign"}
              </h2>
              <span className="space" />
              <button
                type="button"
                aria-label="Close"
                onClick={() => edit(null)}
              >
                <X />
              </button>
            </div>
            {field(
              isPost ? "Post title" : "Video title",
              "title",
              "text",
              null,
              true,
            )}
            {isPost ? (
              <>
                {field("Platform or format", "platform", "text", null, true)}
                {field("Status", "status", "text", stages)}
                {field("Caption or notes", "caption", "area")}
                {field("Post URL", "url", "url")}
              </>
            ) : (
              field("Channel", "channel", "text", null, true)
            )}
            {field("Publication time (local)", "date", "datetime-local")}
            <div className="line">
              {existing && (
                <button type="button" onClick={remove}>
                  <Trash2 />
                  Delete
                </button>
              )}
              <span className="space" />
              <button className="primary">
                Save {isPost ? "post" : "campaign"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
