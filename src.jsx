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
    "Choose a viewing sequence and feature the playlist on your channel.",
  ],
  ["Pin a comment", "Ask a question viewers can answer and pin it once live."],
  [
    "Schedule the video",
    "Confirm visibility, date, time and time zone in YouTube Studio.",
  ],
  ["Plan a Community post", "Try a teaser and link 15 minutes after launch."],
  [
    "Create a smart link",
    "Use the playlist URL in a deep-link service and test it on mobile.",
  ],
  [
    "Refresh your bio link",
    "Update your profile links with the new destination.",
  ],
  ["Cut short clips", "Give each clip a hook and point to the full video."],
  [
    "Set up comment automation",
    "If using ManyChat, test a keyword reply with the correct link.",
  ],
  ["Share an Instagram Story", "Include a trailer and a link sticker."],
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
    "After 3–4 days compare CTR and watch time with similar uploads. Log title or thumbnail tests under Notes.",
  ],
];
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
    checks: Array(18).fill(0),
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
        c.checks.length === 18 &&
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
function read() {
  try {
    let raw = localStorage.getItem(key);
    if (raw === null) return examples();
    let a = JSON.parse(raw);
    if (valid(a)) return a;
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
function App() {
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
      new Blob([JSON.stringify(all, null, 2)], { type: "application/json" }),
    );
    a.download = "postroll-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function restore(e) {
    try {
      let data = JSON.parse(await e.target.files[0].text());
      if (!valid(data)) throw Error();
      if (
        confirm("Replace this workspace with " + data.length + " campaigns?")
      ) {
        save(data);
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
                  <progress max="18" value={count(x)} />
                  {count(x)}/18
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
                style={{ "--pct": (count(c) / 18) * 360 + "deg" }}
              >
                <b>{Math.round((count(c) / 18) * 100)}%</b>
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
                  {18 - count(c)} remaining
                </p>
                {groups.map((g, i) => {
                  let start = [0, 7, 12][i],
                    end = [7, 12, 18][i],
                    done = c.checks.slice(start, end).filter(Boolean).length;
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
                        tasks.map(([title, desc], j) =>
                          j >= start &&
                          j < end &&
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
                                    {j + 1}. {title}
                                  </strong>
                                  <p>{desc}</p>
                                </div>
                              </button>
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
                {count(c) === 18 && (
                  <p>
                    <CheckCircle2 /> All 18 items reviewed.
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
                  ["smart", "Smart link from OpeninApp"],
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
                          <a
                            href="https://yt.openinapp.co/YT-home-page"
                            target="_blank"
                            rel="noreferrer"
                          >
                            OpeninApp ↗
                          </a>
                        </div>
                        <p>
                          Paste the playlist link into the external smart-link
                          tool. Save the result below and test it on mobile.
                        </p>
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
            <p>Create a campaign to get your 18-step checklist.</p>
          </article>
        )}
      </main>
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
