import { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import { STATIONS, isHls, playbackUrl, stationMark, type Station } from "./stations";

const FAV_KEY = "lr-favs";
const CUSTOM_KEY = "lr-custom";
const VOL_KEY = "lr-volume";
const ONLY_KEY = "lr-fav-only";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function metaLine(station: Station): string {
  const bits = [...station.genres];
  if (station.city) bits.push(station.city);
  return bits.join(" · ");
}

export function RadioApp() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [query, setQuery] = useState("");
  const [favs, setFavs] = useState<string[]>([]);
  const [custom, setCustom] = useState<Station[]>([]);
  const [volume, setVolume] = useState(1);
  const [favOnly, setFavOnly] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [sheet, setSheet] = useState<"add" | "settings" | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftUrl, setDraftUrl] = useState("");
  const [draftError, setDraftError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setFavs(readJson<string[]>(FAV_KEY, []));
    setCustom(readJson<Station[]>(CUSTOM_KEY, []));
    setVolume(readJson<number>(VOL_KEY, 1));
    setFavOnly(readJson<boolean>(ONLY_KEY, false));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  }, [favs, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom));
  }, [custom, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(VOL_KEY, JSON.stringify(volume));
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(ONLY_KEY, JSON.stringify(favOnly));
  }, [favOnly, ready]);

  const all = useMemo(() => [...STATIONS, ...custom], [custom]);
  const current = all.find((s) => s.id === currentId) ?? null;

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("lt");
    return all
      .filter((s) => (favOnly ? favs.includes(s.id) : true))
      .filter((s) => {
        if (!q) return true;
        const hay = `${s.name} ${s.genres.join(" ")} ${s.city ?? ""}`.toLocaleLowerCase("lt");
        return hay.includes(q);
      })
      .sort((a, b) => Number(favs.includes(b.id)) - Number(favs.includes(a.id)));
  }, [all, favOnly, favs, query]);

  function stopHls() {
    hlsRef.current?.destroy();
    hlsRef.current = null;
  }

  async function playStation(station: Station) {
    const audio = audioRef.current;
    if (!audio) return;
    setProblem(null);
    if (currentId === station.id && playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    setCurrentId(station.id);
    stopHls();
    audio.volume = volume;
    const src = playbackUrl(station.stream);
    try {
      if (isHls(station) && Hls.isSupported()) {
        const hls = new Hls({ enableWorker: true });
        hlsRef.current = hls;
        hls.loadSource(src);
        hls.attachMedia(audio);
        await new Promise<void>((resolve, reject) => {
          const timer = window.setTimeout(() => reject(new Error("timeout")), 12000);
          hls.once(Hls.Events.MANIFEST_PARSED, () => {
            window.clearTimeout(timer);
            resolve();
          });
          hls.once(Hls.Events.ERROR, (_e, data) => {
            if (data.fatal) {
              window.clearTimeout(timer);
              reject(new Error("hls"));
            }
          });
        });
      } else {
        audio.src = src;
        audio.load();
      }
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      setProblem("Can't reach this stream");
    }
  }

  function toggleFav(id: string) {
    setFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function addStation() {
    const name = draftName.trim();
    const stream = draftUrl.trim();
    let url: URL;
    try {
      url = new URL(stream);
    } catch {
      setDraftError("Paste a full stream address.");
      return;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      setDraftError("Use an http or https stream.");
      return;
    }
    if (!name) {
      setDraftError("Name the station.");
      return;
    }
    const station: Station = {
      id: `custom-${Date.now()}`,
      name,
      genres: ["custom"],
      stream,
      format: stream.includes(".m3u8") ? "hls" : "mp3",
      color: "#007aff",
      custom: true,
    };
    setCustom((prev) => [...prev, station]);
    setDraftName("");
    setDraftUrl("");
    setDraftError("");
    setSheet(null);
  }

  return (
    <div className="app">
      <header>
        <div className="search-box">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stations..."
            autoComplete="off"
            aria-label="Search stations"
          />
        </div>
      </header>

      <main>
        {visible.length === 0 ? (
          <p className="empty">{favOnly ? "No starred stations yet." : "No stations match."}</p>
        ) : (
          visible.map((station) => {
            const on = currentId === station.id && playing;
            return (
              <div key={station.id} className={on ? "station playing" : "station"}>
                <button
                  type="button"
                  className="station-logo"
                  style={{ background: station.color, color: station.color === "#ffd700" ? "#1a1a1a" : "#fff" }}
                  onClick={() => void playStation(station)}
                  aria-label={`Play ${station.name}`}
                >
                  {stationMark(station.name)}
                </button>
                <button type="button" className="station-info" onClick={() => void playStation(station)}>
                  <div className="station-name">{station.name}</div>
                  <div className="station-meta">{metaLine(station)}</div>
                </button>
                <button
                  type="button"
                  className={favs.includes(station.id) ? "star fav" : "star"}
                  aria-label={favs.includes(station.id) ? `Unstar ${station.name}` : `Star ${station.name}`}
                  onClick={() => toggleFav(station.id)}
                >
                  {favs.includes(station.id) ? "★" : "☆"}
                </button>
                <button
                  type="button"
                  className={on ? "play-btn playing" : "play-btn"}
                  aria-label={on ? `Pause ${station.name}` : `Play ${station.name}`}
                  onClick={() => void playStation(station)}
                >
                  {on ? "❚❚" : "▶"}
                </button>
              </div>
            );
          })
        )}
      </main>

      <div className="bottom-actions">
        <button
          type="button"
          className="action-btn"
          id="add-station"
          onClick={() => {
            setDraftError("");
            setSheet("add");
          }}
        >
          + Add new station
        </button>
        <button type="button" className="action-btn" id="settings" onClick={() => setSheet("settings")}>
          ⚙ Settings
        </button>
      </div>

      <div className="player" id="player">
        <div
          className="player-logo"
          id="player-logo"
          style={current ? { background: current.color, color: current.color === "#ffd700" ? "#1a1a1a" : "#fff" } : undefined}
        >
          {current ? stationMark(current.name) : "LR"}
        </div>
        <div className="player-info">
          <div className="now-playing" id="now-playing">
            {current ? current.name : "Select a station"}
          </div>
          <div className="station-genre" id="station-genre">
            {problem ?? (current ? metaLine(current) : "Lithuanian radio")}
          </div>
        </div>
        <button
          id="play-pause"
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => {
            if (current) void playStation(current);
          }}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <audio
          id="audio"
          ref={audioRef}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setProblem("Can't reach this stream");
          }}
        />
      </div>

      {sheet ? (
        <div className="sheet-back" onClick={() => setSheet(null)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={sheet === "add" ? "Add station" : "Settings"}
            onClick={(e) => e.stopPropagation()}
          >
            {sheet === "add" ? (
              <>
                <h2>Add a station</h2>
                {draftError ? <p className="sheet-error">{draftError}</p> : null}
                <label>
                  Name
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="My station"
                    autoFocus
                  />
                </label>
                <label>
                  Stream address
                  <input
                    type="url"
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    placeholder="https://…"
                  />
                </label>
                <div className="sheet-actions">
                  <button type="button" className="action-btn" onClick={() => setSheet(null)}>
                    Cancel
                  </button>
                  <button type="button" className="action-btn primary" onClick={addStation}>
                    Save
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>Settings</h2>
                <label className="row-check">
                  Favorites only
                  <input type="checkbox" checked={favOnly} onChange={(e) => setFavOnly(e.target.checked)} />
                </label>
                <label>
                  Volume
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                  />
                </label>
                <div className="sheet-actions">
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => {
                      setCustom([]);
                      setSheet(null);
                    }}
                  >
                    Remove added stations
                  </button>
                  <button type="button" className="action-btn primary" onClick={() => setSheet(null)}>
                    Done
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
