export type Station = {
  id: string;
  name: string;
  genres: string[];
  city?: string;
  stream: string;
  format: "mp3" | "aac" | "hls";
  color: string;
  custom?: boolean;
};

/** Stations recovered from lietuvos-radijas.vercel.app, with the broken Žinių row repaired. */
export const STATIONS: Station[] = [
  {
    id: "lrt",
    name: "LRT Radijas",
    genres: ["news", "talk", "lithuanian"],
    city: "Vilnius",
    stream: "https://stream-live.lrt.lt/radijas/master.m3u8",
    format: "hls",
    color: "#c62828",
  },
  {
    id: "lrt-klasika",
    name: "LRT Klasika",
    genres: ["classical"],
    city: "Vilnius",
    stream: "https://stream-live.lrt.lt/klasika/master.m3u8",
    format: "hls",
    color: "#6d4c41",
  },
  {
    id: "lrt-opus",
    name: "LRT Opus",
    genres: ["alternative", "culture"],
    city: "Vilnius",
    stream: "https://stream-live.lrt.lt/opus/master.m3u8",
    format: "hls",
    color: "#4527a0",
  },
  {
    id: "zipfm",
    name: "ZIP FM",
    genres: ["dance", "pop", "electronic"],
    city: "Vilnius",
    stream: "https://stream1.zipfm.lt/zipfm128.mp3",
    format: "mp3",
    color: "#ff6b00",
  },
  {
    id: "zipfm-kasete",
    name: "ZIP FM Iš kasetės",
    genres: ["dance", "90s", "retro"],
    stream: "https://klausyk.radijas.lt/listen/is-kasetes/live",
    format: "mp3",
    color: "#ff8c42",
  },
  {
    id: "m1",
    name: "M-1",
    genres: ["pop", "top40"],
    stream: "https://radio.m-1.fm/m1/mp3",
    format: "mp3",
    color: "#0066ff",
  },
  {
    id: "m1-plius",
    name: "M-1 Plius",
    genres: ["adult contemporary", "pop", "rock"],
    stream: "https://radio.m-1.fm/m1plius/mp3",
    format: "mp3",
    color: "#3388ff",
  },
  {
    id: "m1-dance",
    name: "M-1 Dance",
    genres: ["dance", "house", "electronic"],
    stream: "https://radio.m-1.fm/m-1dance/mp3",
    format: "mp3",
    color: "#00aaff",
  },
  {
    id: "m1-laluna",
    name: "Laluna",
    genres: ["pop", "top40"],
    city: "Klaipėda",
    stream: "https://radio.m-1.fm/laluna/mp3",
    format: "mp3",
    color: "#ff69b4",
  },
  {
    id: "m1-lietus",
    name: "Lietus",
    genres: ["lithuanian", "pop", "classic hits"],
    stream: "https://radio.m-1.fm/lietus/mp3",
    format: "mp3",
    color: "#2e7d32",
  },
  {
    id: "powerhitradio",
    name: "Power Hit Radio",
    genres: ["pop", "top40", "dance"],
    stream: "https://ice.leviracloud.eu/phr192-mp3",
    format: "mp3",
    color: "#e91e63",
  },
  {
    id: "power-gold",
    name: "Power Gold",
    genres: ["classic hits", "80s", "90s"],
    stream: "https://stream.rcs.revma.com/asdpz3qfbhuvv",
    format: "aac",
    color: "#ffd700",
  },
  {
    id: "radio3",
    name: "Radio 3",
    genres: ["pop", "rock"],
    stream: "https://stream.rcs.revma.com/8cwskd80zxcwv",
    format: "mp3",
    color: "#9c27b0",
  },
  {
    id: "radiocentras",
    name: "Radiocentras",
    genres: ["pop", "adult contemporary"],
    stream: "https://stream2.rc.lt/rc128.mp3",
    format: "mp3",
    color: "#ff9800",
  },
  {
    id: "relaxfm",
    name: "Relax FM",
    genres: ["easy listening", "pop"],
    stream: "https://stream1.relaxfm.lt/relaxfm128.mp3",
    format: "mp3",
    color: "#4caf50",
  },
  {
    id: "relaxfm-sentimentai",
    name: "Relax FM Sentimentai",
    genres: ["oldies", "easy listening"],
    stream: "https://klausyk.radijas.lt/listen/sentimentai/live",
    format: "mp3",
    color: "#66bb6a",
  },
  {
    id: "relaxfm-100-hitu",
    name: "Relax FM 100 hitų",
    genres: ["pop", "hits"],
    stream: "https://klausyk.radijas.lt/listen/100hitu/live",
    format: "mp3",
    color: "#81c784",
  },
  {
    id: "radiofiesta",
    name: "Radio Fiesta",
    genres: ["lithuanian", "pop", "dance"],
    stream: "https://stream2.radiofiesta.lt/rfs128.mp3",
    format: "mp3",
    color: "#f44336",
  },
  {
    id: "rockfm",
    name: "Rock FM",
    genres: ["rock"],
    stream: "https://stream2.rockfm.lt/rockfm.mp3",
    format: "mp3",
    color: "#212121",
  },
  {
    id: "rockfm-web",
    name: "Rock FM Web",
    genres: ["rock"],
    stream: "https://klausyk.radijas.lt/listen/rockfm/radio.mp3",
    format: "mp3",
    color: "#d32f2f",
  },
  {
    id: "radior",
    name: "Radio R",
    genres: ["pop", "russian"],
    stream: "https://stream1.relaxfm.lt/rrb128.mp3",
    format: "mp3",
    color: "#ff5722",
  },
  {
    id: "radior-energy",
    name: "Radio R Energy",
    genres: ["dance", "russian"],
    stream: "https://klausyk.radijas.lt/listen/energy/live",
    format: "mp3",
    color: "#1976d2",
  },
  {
    id: "ziniuradijas",
    name: "Žinių radijas",
    genres: ["news", "talk"],
    city: "Vilnius",
    stream: "http://netradio.ziniur.lt:8000/ziniur.mp3",
    format: "mp3",
    color: "#0d47a1",
  },
  {
    id: "xfm",
    name: "XFM",
    genres: ["pop", "dance"],
    city: "Klaipėda",
    stream: "http://88.119.151.74:8001/xfm",
    format: "mp3",
    color: "#3e2723",
  },
  {
    id: "manofm",
    name: "Mano FM",
    genres: ["pop", "lithuanian"],
    city: "Kaunas",
    stream: "http://klausyk.manofm.lt:8000/Icecast2",
    format: "mp3",
    color: "#1b5e20",
  },
  {
    id: "pukas",
    name: "Pūkas",
    genres: ["lithuanian", "pop"],
    city: "Vilnius",
    stream: "http://212.95.45.82:8000/stream",
    format: "mp3",
    color: "#33691e",
  },
  {
    id: "kapsai",
    name: "Kapsai",
    genres: ["pop", "regional"],
    city: "Marijampolė",
    stream: "http://91.211.246.42:8000/Kapsai-HD",
    format: "mp3",
    color: "#827717",
  },
  {
    id: "tau",
    name: "Radijas Tau",
    genres: ["pop", "regional"],
    stream: "http://radijas.tau.lt:8000/stream",
    format: "mp3",
    color: "#f57f17",
  },
];

export function stationMark(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .split(/[\s-]+/)
    .filter((w) => w && !/^(fm|radio|radijas)$/i.test(w));
  if (words.length >= 2) return (words[0][0] + words[1][0]).toLocaleUpperCase("lt");
  const word = words[0] ?? name;
  return word.slice(0, 2).toLocaleUpperCase("lt");
}

export function playbackUrl(stream: string): string {
  if (stream.startsWith("http://")) {
    return `/api/stream?url=${encodeURIComponent(stream)}`;
  }
  return stream;
}

export function isHls(station: Station): boolean {
  return station.format === "hls" || station.stream.includes(".m3u8");
}
